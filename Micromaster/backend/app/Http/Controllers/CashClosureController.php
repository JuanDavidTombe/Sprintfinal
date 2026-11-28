<?php

namespace App\Http\Controllers;

use App\Models\CashClosure;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class CashClosureController extends Controller
{
    public function index(Request $request)
    {
        if (! Gate::allows('cash.read')) {
            return $this->forbidden();
        }

        $query = CashClosure::with([
            'driver:id,name,phone,vehicle',
            'route:id,route_code,delivery_zone,destination,scheduled_date',
            'closedBy:id,name,role',
        ])->orderByDesc('closed_at');

        if ($request->filled('driver_id')) {
            $query->where('driver_id', (int) $request->driver_id);
        }

        if ($request->filled('from')) {
            $query->whereDate('closure_date', '>=', $request->from);
        }

        if ($request->filled('to')) {
            $query->whereDate('closure_date', '<=', $request->to);
        }

        $closures = $query->paginate(20);

        return response()->json([
            'closures' => $closures->items(),
            'meta' => [
                'total' => $closures->total(),
                'current_page' => $closures->currentPage(),
                'pages' => $closures->lastPage(),
            ],
        ]);
    }

    public function pending(Request $request)
    {
        if (! Gate::allows('cash.read')) {
            return $this->forbidden();
        }

        $closedRouteIds = CashClosure::whereNotNull('route_id')->pluck('route_id')->all();

        $orders = Order::with(['driver:id,name,phone,vehicle', 'route:id,route_code,delivery_zone,destination,scheduled_date', 'client:id,business_name'])
            ->whereNotNull('driver_id')
            ->where('status', '!=', 'cancelled')
            ->whereNull('cash_closure_id')
            ->where(function ($q) {
                $q->where('status', 'delivered')
                    ->orWhereIn('payment_status', ['confirmed', 'completed']);
            })
            ->when(! empty($closedRouteIds), function ($q) use ($closedRouteIds) {
                $q->where(function ($sub) use ($closedRouteIds) {
                    $sub->whereNull('route_id')
                        ->orWhereNotIn('route_id', $closedRouteIds);
                });
            })
            ->orderBy('driver_id')
            ->orderBy('route_id')
            ->get();

        $groups = $orders->groupBy(fn (Order $o) => $o->driver_id . ':' . ($o->route_id ?? 'direct'))
            ->map(function ($group) {
                $first = $group->first();
                $cashOrders = $group->where('payment_method', 'cash');
                $digitalOrders = $group->whereIn('payment_method', ['qr', 'transfer']);
                $creditOrders = $group->where('payment_method', 'credit');

                $expectedCash = round((float) $cashOrders->sum('amount'), 2);
                $digitalTotal = round((float) $digitalOrders->sum('amount'), 2);
                $creditTotal = round((float) $creditOrders->sum('amount'), 2);

                return [
                    'key' => $first->driver_id . ':' . ($first->route_id ?? 'direct'),
                    'driver_id' => $first->driver_id,
                    'driver_name' => $first->driver?->name ?? "Conductor #{$first->driver_id}",
                    'vehicle' => $first->driver?->vehicle,
                    'route_id' => $first->route_id,
                    'route_code' => $first->route?->route_code ?? 'SIN RUTA',
                    'delivery_zone' => $first->route?->delivery_zone ?? ($first->delivery_zone ?? 'Centro'),
                    'scheduled_date' => $first->route?->scheduled_date?->toDateString(),
                    'expected_cash' => $expectedCash,
                    'digital_total' => $digitalTotal,
                    'credit_total' => $creditTotal,
                    'cash_orders_count' => $cashOrders->count(),
                    'total_orders_count' => $group->count(),
                    'orders' => $group->map(fn (Order $o) => [
                        'id' => $o->id,
                        'client_name' => $o->client?->business_name ?? $o->client_name,
                        'payment_method' => $o->payment_method,
                        'payment_status' => $o->payment_status,
                        'status' => $o->status,
                        'amount' => (float) $o->amount,
                    ])->values()->all(),
                ];
            })
            ->values();

        return response()->json([
            'pending_closures' => $groups,
            'totals' => [
                'expected_cash' => round((float) $groups->sum('expected_cash'), 2),
                'digital_total' => round((float) $groups->sum('digital_total'), 2),
                'credit_total' => round((float) $groups->sum('credit_total'), 2),
                'groups_count' => $groups->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        if (! Gate::allows('cash.close')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'driver_id' => 'required|integer|exists:users,id',
            'route_id' => 'nullable|integer|exists:routes,id',
            'closure_date' => 'nullable|date',
            'denominations' => 'required|array',
            'denominations.bill_100k' => 'nullable|integer|min:0',
            'denominations.bill_50k' => 'nullable|integer|min:0',
            'denominations.bill_20k' => 'nullable|integer|min:0',
            'denominations.bill_10k' => 'nullable|integer|min:0',
            'denominations.bill_5k' => 'nullable|integer|min:0',
            'denominations.bill_2k' => 'nullable|integer|min:0',
            'denominations.coins' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $den = [
            'bill_100k' => (int) ($data['denominations']['bill_100k'] ?? 0),
            'bill_50k' => (int) ($data['denominations']['bill_50k'] ?? 0),
            'bill_20k' => (int) ($data['denominations']['bill_20k'] ?? 0),
            'bill_10k' => (int) ($data['denominations']['bill_10k'] ?? 0),
            'bill_5k' => (int) ($data['denominations']['bill_5k'] ?? 0),
            'bill_2k' => (int) ($data['denominations']['bill_2k'] ?? 0),
            'coins' => round((float) ($data['denominations']['coins'] ?? 0), 2),
        ];

        $countedCash = round(
            ($den['bill_100k'] * 100000)
            + ($den['bill_50k'] * 50000)
            + ($den['bill_20k'] * 20000)
            + ($den['bill_10k'] * 10000)
            + ($den['bill_5k'] * 5000)
            + ($den['bill_2k'] * 2000)
            + $den['coins'],
            2
        );

        $driver = User::findOrFail((int) $data['driver_id']);
        $routeId = ! empty($data['route_id']) ? (int) $data['route_id'] : null;
        $userId = Auth::id();

        return DB::transaction(function () use ($driver, $routeId, $data, $den, $countedCash, $userId) {
            if ($routeId !== null && CashClosure::where('route_id', $routeId)->lockForUpdate()->exists()) {
                return response()->json([
                    'error' => 'ROUTE_ALREADY_CLOSED',
                    'message' => 'Esta ruta ya tiene un acta de cierre de caja registrada.',
                ], 422);
            }

            $ordersToClose = Order::where('driver_id', $driver->id)
                ->when(
                    $routeId !== null,
                    fn ($q) => $q->where('route_id', $routeId),
                    fn ($q) => $q->whereNull('route_id')
                )
                ->where('status', '!=', 'cancelled')
                ->whereNull('cash_closure_id')
                ->where(function ($q) {
                    $q->where('status', 'delivered')
                        ->orWhereIn('payment_status', ['confirmed', 'completed']);
                })
                ->lockForUpdate()
                ->get();

            if ($ordersToClose->isEmpty()) {
                return response()->json([
                    'error' => 'NO_PENDING_CASH_CLOSURE',
                    'message' => 'No hay pedidos entregados o cobrados pendientes de liquidación para este conductor/ruta.',
                ], 422);
            }

            $expectedCash = round((float) $ordersToClose->where('payment_method', 'cash')->sum('amount'), 2);
            $difference = round($countedCash - $expectedCash, 2);

            $closure = CashClosure::create([
                'route_id' => $routeId,
                'driver_id' => $driver->id,
                'closure_date' => $data['closure_date'] ?? now()->toDateString(),
                'expected_cash' => $expectedCash,
                'counted_cash' => $countedCash,
                'difference' => $difference,
                'denominations' => $den,
                'notes' => $data['notes'] ?? null,
                'closed_by' => $userId,
                'closed_at' => now(),
            ]);

            $orderIds = $ordersToClose->pluck('id')->all();

            foreach ($ordersToClose as $order) {
                $order->cash_closure_id = $closure->id;
                if ($order->payment_method === 'cash' && $order->payment_status === 'confirmed') {
                    $order->payment_status = 'completed';
                }
                $order->save();
            }

            Payment::whereIn('order_id', $orderIds)
                ->whereNull('cash_closure_id')
                ->update([
                    'cash_closure_id' => $closure->id,
                    'status' => Payment::STATUS_VERIFIED,
                ]);

            AuditLogService::log('cash_closure.created', 'CashClosure', $closure->id, null, [
                'driver_id' => $driver->id,
                'route_id' => $routeId,
                'expected_cash' => $expectedCash,
                'counted_cash' => $countedCash,
                'difference' => $difference,
                'orders_count' => count($orderIds),
            ]);

            $closure->load([
                'driver:id,name,phone,vehicle',
                'route:id,route_code,delivery_zone,destination',
                'closedBy:id,name,role',
            ]);

            return response()->json([
                'message' => "Acta de cierre de caja #{$closure->id} registrada ({$driver->name}). Diferencia: $" . number_format($difference, 0, ',', '.') . ' COP.',
                'closure' => $closure,
            ], 201);
        });
    }
}
