<?php

namespace App\Http\Controllers;

use App\Models\DeliveryIncident;
use App\Models\DeliveryReturn;
use App\Models\DriverLocation;
use App\Models\Order;
use App\Models\Route as DeliveryRoute;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\OrderReturnService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class LogisticsController extends Controller
{
    private const DEFAULT_DEPOT = [
        'label' => 'Planta Principal - Medellín',
        'lat' => 6.24420000,
        'lng' => -75.58120000,
    ];

    private const AVG_SPEED_KMH = 55;

    private const ROAD_FACTOR = 1.35;

    public function routes(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $query = DeliveryRoute::with([
            'driver',
            'incidents' => fn ($q) => $q->where('status', DeliveryIncident::STATUS_OPEN),
            'orders.items.ingredient',
            'orders.returns',
        ])
            ->withCount('orders')
            ->withCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')])
            ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
            ->orderBy('delivery_zone')
            ->orderBy('scheduled_date');

        if ($user->isTransportista()) {
            $query->where('driver_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('delivery_zone')) {
            $query->where('delivery_zone', $request->delivery_zone);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn ($qq) => $qq
                ->where('route_code', 'like', "%{$s}%")
                ->orWhere('destination', 'like', "%{$s}%")
                ->orWhere('delivery_zone', 'like', "%{$s}%"));
        }

        $routes = $query->get()->map(fn ($r) => $this->routePayload($r));

        $zonesSummary = $routes->groupBy('delivery_zone')->map(function ($group, $zone) {
            return [
                'delivery_zone' => $zone,
                'routes_count' => $group->count(),
                'stops_count' => $group->sum('stops_count'),
                'delivered_count' => $group->sum('delivered_count'),
                'active_sos_count' => $group->filter(fn ($r) => $r['active_sos'] !== null)->count(),
            ];
        })->values();

        return response()->json([
            'routes' => $routes,
            'zones_summary' => $zonesSummary,
            'summary' => [
                'total' => $routes->count(),
                'active' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_IN_PROGRESS)->count(),
                'pending' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_PENDING)->count(),
                'completed' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_COMPLETED)->count(),
                'open_incidents' => $routes->sum(fn ($r) => (int) $r['open_incidents']),
                'active_sos' => $routes->filter(fn ($r) => $r['active_sos'] !== null)->count(),
            ],
        ]);
    }

    public function routeDetail($id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $route = DeliveryRoute::with([
            'driver',
            'incidents' => fn ($q) => $q->where('status', DeliveryIncident::STATUS_OPEN),
            'orders.items.ingredient',
            'orders.returns',
        ])
            ->withCount('orders')
            ->withCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')])
            ->findOrFail($id);

        $user = Auth::guard('sanctum')->user();

        if ($user->isTransportista() && (int) $route->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        return response()->json(['route' => $this->routePayload($route)]);
    }

    public function storeRoute(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_ids' => 'required|array|min:1',
            'order_ids.*' => 'integer|exists:orders,id',
            'driver_id' => 'required|integer|exists:users,id',
            'delivery_zone' => 'nullable|string|max:60',
            'scheduled_date' => 'required|date',
            'origin_label' => 'nullable|string|max:255',
            'origin_lat' => 'nullable|numeric|between:-90,90',
            'origin_lng' => 'nullable|numeric|between:-180,180',
        ]);

        $driver = User::findOrFail($data['driver_id']);

        if ($driver->role !== User::ROLE_TRANSPORTISTA) {
            return response()->json([
                'error' => 'DRIVER_NOT_TRANSPORTISTA',
                'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
            ], 422);
        }

        $orders = Order::whereIn('id', $data['order_ids'])->get();

        $blocked = $orders->filter(fn ($o) => $o->route_id !== null || ! in_array($o->status, ['pending', 'assigned'], true));

        if ($blocked->isNotEmpty()) {
            return response()->json([
                'error' => 'ORDERS_NOT_AVAILABLE',
                'message' => 'Algunos pedidos ya tienen ruta o no están en estado pendiente.',
                'orders' => $blocked->map(fn ($o) => [
                    'id' => $o->id,
                    'client_name' => $o->client_name,
                    'status' => $o->status,
                    'route_id' => $o->route_id,
                ])->values(),
            ], 422);
        }

        return DB::transaction(function () use ($data, $orders, $driver) {
            $origin = [
                'label' => $data['origin_label'] ?? self::DEFAULT_DEPOT['label'],
                'lat' => $data['origin_lat'] ?? self::DEFAULT_DEPOT['lat'],
                'lng' => $data['origin_lng'] ?? self::DEFAULT_DEPOT['lng'],
            ];

            $destinations = $orders->pluck('destination')->unique()->values();
            $deliveryZone = ! empty($data['delivery_zone'])
                ? trim((string) $data['delivery_zone'])
                : ($orders->pluck('delivery_zone')->filter()->first() ?: 'Centro');

            $route = DeliveryRoute::create([
                'driver_id' => $driver->id,
                'route_code' => $this->nextRouteCode(),
                'destination' => $this->composeDestination($destinations),
                'delivery_zone' => $deliveryZone,
                'origin_label' => $origin['label'],
                'origin_lat' => $origin['lat'],
                'origin_lng' => $origin['lng'],
                'status' => DeliveryRoute::STATUS_IN_PROGRESS,
                'scheduled_date' => $data['scheduled_date'],
            ]);

            $orders->each(function ($order) use ($route, $driver) {
                $order->update([
                    'route_id' => $route->id,
                    'driver_id' => $driver->id,
                    'status' => 'assigned',
                ]);
            });

            $path = array_merge(
                [['latitude' => (float) $origin['lat'], 'longitude' => (float) $origin['lng']]],
                $orders->map(fn ($o) => [
                    'latitude' => $o->latitude !== null ? (float) $o->latitude : (float) $origin['lat'],
                    'longitude' => $o->longitude !== null ? (float) $o->longitude : (float) $origin['lng'],
                ])->all()
            );

            $distance = 0.0;
            for ($i = 0; $i < count($path) - 1; $i++) {
                $distance += $this->haversineKm($path[$i], $path[$i + 1]);
            }
            $distance *= self::ROAD_FACTOR;

            $route->update([
                'distance_km' => round($distance, 2),
                'duration_min' => $distance > 0 ? round(($distance / self::AVG_SPEED_KMH) * 60, 1) : 0,
            ]);

            $route->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])
                ->loadCount('orders')
                ->loadCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')]);

            return response()->json([
                'message' => "Ruta {$route->route_code} (Zona {$deliveryZone}) creada y conductor asignado",
                'route' => $this->routePayload($route),
            ], 201);
        });
    }

    public function updateRoute(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $request->validate([
            'status' => 'sometimes|nullable|in:pending,in_progress,completed',
            'delivery_zone' => 'sometimes|nullable|string|max:60',
            'scheduled_date' => 'sometimes|nullable|date',
            'driver_id' => 'sometimes|nullable|integer|exists:users,id',
        ]);

        $route = DeliveryRoute::with(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])->findOrFail($id);

        if ($request->filled('status')) {
            $route->status = $request->status;
            if ($request->status === DeliveryRoute::STATUS_COMPLETED && ! $route->closed_at) {
                $route->closed_at = now();
            }
        }

        if ($request->filled('delivery_zone')) {
            $route->delivery_zone = trim((string) $request->delivery_zone);
        }

        if ($request->filled('scheduled_date')) {
            $route->scheduled_date = $request->scheduled_date;
        }

        if ($request->filled('driver_id')) {
            $driver = User::findOrFail($request->driver_id);

            if ($driver->role !== User::ROLE_TRANSPORTISTA) {
                return response()->json([
                    'error' => 'DRIVER_NOT_TRANSPORTISTA',
                    'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
                ], 422);
            }

            $route->driver_id = $driver->id;
            Order::where('route_id', $route->id)->update(['driver_id' => $driver->id]);
        }

        $route->save();
        $route->refresh()->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns']);

        return response()->json([
            'message' => 'Ruta actualizada',
            'route' => $this->routePayload($route),
        ]);
    }

    public function recordReturn(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'return_type' => 'nullable|in:partial,full_reject',
            'reason' => 'required|string|max:200',
            'disposition' => 'nullable|in:quarantine,restock,waste',
            'items' => 'nullable|array',
            'items.*.order_item_id' => 'required_with:items|integer|exists:order_items,id',
            'items.*.quantity_returned' => 'required_with:items|numeric|min:0.0001',
            'items.*.disposition' => 'nullable|in:quarantine,restock,waste',
            'items.*.batch_id' => 'nullable|integer|exists:batches,id',
            'items.*.reason' => 'nullable|string|max:200',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($id, $data, $userId) {
            $order = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($id);

            if ($order->status === 'cancelled') {
                return response()->json([
                    'message' => "El pedido #PED-{$order->id} ya se encuentra cancelado.",
                ], 422);
            }

            $result = OrderReturnService::apply($order, $data, $userId);
            if ($result instanceof \Illuminate\Http\JsonResponse) {
                return $result;
            }

            $order->refresh()->load(['items.ingredient', 'items.lots.batch', 'returns', 'client', 'route']);

            AuditLogService::log('delivery.return_recorded', 'Order', $order->id, null, [
                'return_type' => $data['return_type'] ?? 'partial',
                'reason' => $data['reason'],
                'new_amount' => (float) $order->amount,
                'status' => $order->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => $result['message'],
                'order' => $order,
                'returns' => $result['returns'],
            ]);
        });
    }

    public function closeRoute(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'outcomes' => 'nullable|array',
            'outcomes.*.order_id' => 'required_with:outcomes|integer|exists:orders,id',
            'outcomes.*.outcome' => 'required_with:outcomes|in:delivered_full,partial_return,full_reject',
            'outcomes.*.reason' => 'nullable|string|max:200',
            'outcomes.*.disposition' => 'nullable|in:quarantine,restock,waste',
            'outcomes.*.items' => 'nullable|array',
            'notes' => 'nullable|string|max:500',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($id, $data, $userId) {
            $route = DeliveryRoute::with(['driver', 'orders.items.ingredient', 'orders.items.lots.batch', 'orders.returns'])
                ->lockForUpdate()
                ->findOrFail($id);

            $outcomesByOrder = collect($data['outcomes'] ?? [])->keyBy('order_id');
            $processedReturns = [];

            foreach ($route->orders as $order) {
                $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                    ->lockForUpdate()
                    ->find($order->id);

                if (! $lockedOrder) {
                    continue;
                }

                $outcomeSpec = $outcomesByOrder->get($lockedOrder->id);

                if ($outcomeSpec && in_array($outcomeSpec['outcome'], ['partial_return', 'full_reject'], true)) {
                    $retResult = OrderReturnService::apply($lockedOrder, [
                        'return_type' => $outcomeSpec['outcome'] === 'full_reject' ? 'full_reject' : 'partial',
                        'reason' => $outcomeSpec['reason'] ?? 'Devolución registrada al cierre de ruta',
                        'disposition' => $outcomeSpec['disposition'] ?? 'quarantine',
                        'items' => $outcomeSpec['items'] ?? [],
                    ], $userId);

                    if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                        return $retResult;
                    }

                    $processedReturns = array_merge($processedReturns, $retResult['returns']);
                } elseif (in_array($lockedOrder->status, ['assigned', 'in_transit', 'pending'], true) || ($outcomeSpec && $outcomeSpec['outcome'] === 'delivered_full')) {
                    foreach ($lockedOrder->items as $item) {
                        $baseQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                        $returnedSum = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
                        $delivered = round(max(0, $baseQty - $returnedSum), 4);
                        $item->quantity_delivered = $delivered;
                        $item->subtotal = round($delivered * (float) $item->unit_price, 2);
                        $item->save();
                    }

                    if ($lockedOrder->items->isNotEmpty()) {
                        $lockedOrder->amount = round((float) $lockedOrder->items()->sum('subtotal'), 2);
                    }
                    $lockedOrder->status = 'delivered';
                    if ($lockedOrder->payment_status === 'pending' && $lockedOrder->payment_method !== 'credit') {
                        $lockedOrder->payment_status = 'completed';
                    }
                    $lockedOrder->save();
                }
            }

            $route->status = DeliveryRoute::STATUS_COMPLETED;
            $route->closed_at = now();
            $route->save();

            $route->refresh()->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])
                ->loadCount('orders')
                ->loadCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')]);

            AuditLogService::log('route.closed', 'Route', $route->id, null, [
                'route_code' => $route->route_code,
                'delivery_zone' => $route->delivery_zone,
                'returns_recorded' => count($processedReturns),
                'closed_at' => $route->closed_at?->toIso8601String(),
            ]);

            return response()->json([
                'success' => true,
                'message' => "Ruta {$route->route_code} cerrada exitosamente.",
                'route' => $this->routePayload($route),
                'returns_recorded' => count($processedReturns),
            ]);
        });
    }

    public function drivers()
    {
        if (! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $drivers = User::where('role', User::ROLE_TRANSPORTISTA)
            ->withCount(['routes as active_routes_count' => fn ($q) => $q->where('status', '!=', DeliveryRoute::STATUS_COMPLETED)])
            ->orderBy('name')
            ->get()
            ->map(fn ($d) => [
                'id' => $d->id,
                'name' => $d->name,
                'email' => $d->email,
                'role' => $d->role,
                'phone' => $d->phone,
                'vehicle' => $d->vehicle,
                'photo_url' => $d->photo_url,
                'active_routes' => (int) $d->active_routes_count,
            ]);

        return response()->json(['drivers' => $drivers]);
    }

    public function sendLocation(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'speed_kmh' => 'nullable|numeric|min:0|max:400',
            'heading' => 'nullable|numeric|min:0|max:360',
            'driver_id' => 'nullable|integer|exists:users,id',
        ]);

        $auth = Auth::guard('sanctum')->user();
        $driverId = (int) ($data['driver_id'] ?? $auth->id);

        if ($driverId !== (int) $auth->id && ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $location = DriverLocation::updateOrCreate(
            ['driver_id' => $driverId],
            [
                'latitude' => $data['latitude'],
                'longitude' => $data['longitude'],
                'speed_kmh' => $data['speed_kmh'] ?? null,
                'heading' => $data['heading'] ?? null,
                'recorded_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Ubicación registrada',
            'location' => [
                'latitude' => (float) $location->latitude,
                'longitude' => (float) $location->longitude,
                'recorded_at' => $location->recorded_at->toIso8601String(),
            ],
        ], 201);
    }

    public function incidents(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $query = DeliveryIncident::with(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,amount,payment_method,status,latitude,longitude', 'driver'])
            ->orderByRaw("FIELD(status,'OPEN','RESOLVED')")
            ->orderByDesc('reported_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('route_id')) {
            $query->where('route_id', $request->route_id);
        }

        if ($user->isTransportista()) {
            $query->where('driver_id', $user->id);
        }

        $incidents = $query->get();

        return response()->json([
            'incidents' => $incidents->map(fn ($i) => $i->toPanelArray()),
            'summary' => [
                'total' => $incidents->count(),
                'open' => $incidents->filter(fn ($i) => $i->status === DeliveryIncident::STATUS_OPEN)->count(),
                'resolved' => $incidents->filter(fn ($i) => $i->status === DeliveryIncident::STATUS_RESOLVED)->count(),
            ],
        ]);
    }

    public function storeIncident(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_id' => 'required_unless:type,' . DeliveryIncident::TYPE_SOS_ALERT . '|nullable|integer|exists:orders,id',
            'type' => 'required|in:' . implode(',', DeliveryIncident::TYPES),
            'description' => 'nullable|string|max:1000',
            'route_id' => 'nullable|integer|exists:routes,id',
            'driver_id' => 'nullable|integer|exists:users,id',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'evidence_photo_url' => 'nullable|string|max:255',
        ]);

        $auth = Auth::guard('sanctum')->user();
        $order = ! empty($data['order_id']) ? Order::findOrFail((int) $data['order_id']) : null;

        if ($order && $auth->isTransportista() && (int) $order->driver_id !== (int) $auth->id) {
            return $this->forbidden();
        }

        $driverId = (int) ($data['driver_id'] ?? $order?->driver_id ?? $auth->id);
        $routeId = ! empty($data['route_id']) ? (int) $data['route_id'] : $order?->route_id;

        if ($data['type'] === DeliveryIncident::TYPE_SOS_ALERT && ! $routeId) {
            $routeId = DeliveryRoute::where('driver_id', $driverId)
                ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
                ->orderByDesc('id')
                ->value('id');
        }

        if ($data['type'] !== DeliveryIncident::TYPE_SOS_ALERT && ! $routeId) {
            return response()->json([
                'error' => 'ORDER_WITHOUT_ROUTE',
                'message' => 'El pedido no tiene ruta asignada: no es posible reportar una novedad de campo.',
            ], 422);
        }

        $incident = DB::transaction(function () use ($data, $order, $routeId, $driverId) {
            $created = DeliveryIncident::create([
                'order_id' => $order?->id,
                'route_id' => $routeId,
                'driver_id' => $driverId,
                'type' => $data['type'],
                'description' => $data['description'] ?? null,
                'latitude' => $data['latitude'] ?? null,
                'longitude' => $data['longitude'] ?? null,
                'evidence_photo_url' => $data['evidence_photo_url'] ?? null,
                'status' => DeliveryIncident::STATUS_OPEN,
                'reported_at' => now(),
            ]);

            if (
                $data['type'] === DeliveryIncident::TYPE_SOS_ALERT
                && isset($data['latitude'], $data['longitude'])
                && $data['latitude'] !== null
                && $data['longitude'] !== null
            ) {
                DriverLocation::updateOrCreate(
                    ['driver_id' => $driverId],
                    [
                        'latitude' => $data['latitude'],
                        'longitude' => $data['longitude'],
                        'recorded_at' => now(),
                    ]
                );
            }

            if ($data['type'] === DeliveryIncident::TYPE_SOS_ALERT) {
                AuditLogService::log('driver.sos_alert', 'DeliveryIncident', $created->id, null, [
                    'route_id' => $routeId,
                    'order_id' => $order?->id,
                    'latitude' => $data['latitude'] ?? null,
                    'longitude' => $data['longitude'] ?? null,
                ]);
            }

            return $created;
        });

        $incident->load(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,latitude,longitude', 'driver']);

        return response()->json([
            'message' => $data['type'] === DeliveryIncident::TYPE_SOS_ALERT ? 'Alerta S.O.S. enviada al Centro de Control' : 'Novedad registrada',
            'incident' => $incident->toPanelArray(),
        ], 201);
    }

    public function updateIncident(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $request->validate([
            'status' => 'sometimes|nullable|in:OPEN,RESOLVED',
            'resolution' => 'nullable|string|max:500',
            'driver_id' => 'sometimes|nullable|integer|exists:users,id',
            'route_id' => 'sometimes|nullable|integer|exists:routes,id',
            'adjusted_amount' => 'sometimes|nullable|numeric|min:0',
        ]);

        $incident = DeliveryIncident::with(['route', 'order', 'driver'])->findOrFail($id);
        $actions = [];

        if ($request->filled('adjusted_amount') && $incident->order) {
            $newAmount = round((float) $request->adjusted_amount, 2);
            $incident->order->amount = $newAmount;
            $incident->order->contingency = true;
            $incident->order->contingency_reason = $request->resolution ?? 'Ajuste financiero autorizado por incidencia en ruta';
            $incident->order->save();
            $actions[] = 'Ajuste financiero aplicado al pedido #' . $incident->order->id . ' ($' . number_format($newAmount, 0, ',', '.') . ' COP)';
        }

        if ($request->filled('driver_id')) {
            $driver = User::findOrFail($request->driver_id);

            if ($driver->role !== User::ROLE_TRANSPORTISTA) {
                return response()->json([
                    'error' => 'DRIVER_NOT_TRANSPORTISTA',
                    'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
                ], 422);
            }

            $incident->driver_id = $driver->id;

            if ($incident->route) {
                $incident->route->driver_id = $driver->id;
                $incident->route->save();
                Order::where('route_id', $incident->route_id)->update(['driver_id' => $driver->id]);
            }

            $actions[] = "Conductor reasignado a {$driver->name}";
        }

        if ($request->filled('route_id')) {
            $newRoute = DeliveryRoute::findOrFail($request->route_id);

            if ($incident->order) {
                $incident->order->route_id = $newRoute->id;
                $incident->order->driver_id = $newRoute->driver_id;
                $incident->order->save();
            }

            $incident->route_id = $newRoute->id;
            $incident->driver_id = $newRoute->driver_id;
            $actions[] = "Pedido movido a la ruta {$newRoute->route_code}";
        }

        if ($request->filled('status')) {
            $incident->status = $request->status;

            if ($request->status === DeliveryIncident::STATUS_RESOLVED) {
                $incident->resolved_at = now();
                $incident->resolution = $request->resolution ?? 'Resuelta desde el panel de Logística';
                $actions[] = 'Novedad marcada como resuelta';
            } else {
                $incident->resolved_at = null;
                $incident->resolution = null;
                $actions[] = 'Novedad reabierta';
            }
        }

        $incident->save();
        $incident->refresh()->load(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,amount,payment_method,status,latitude,longitude', 'driver']);

        return response()->json([
            'message' => implode(' · ', $actions) ?: 'Novedad actualizada',
            'incident' => $incident->toPanelArray(),
        ]);
    }

    private function routePayload(DeliveryRoute $route): array
    {
        $stops = $route->stops();
        $total = $route->orders_count ?? $route->orders->count();
        $delivered = $route->delivered_count ?? $route->orders->where('status', 'delivered')->count();

        $openIncidents = $route->relationLoaded('incidents')
            ? $route->incidents->where('status', DeliveryIncident::STATUS_OPEN)
            : $route->incidents()->where('status', DeliveryIncident::STATUS_OPEN)->get();

        // Exponer coordenadas ÚNICAMENTE si existe una incidencia SOS_ALERT abierta con lat/lng reales
        $sosWithCoords = $openIncidents->first(
            fn (DeliveryIncident $inc) => $inc->type === DeliveryIncident::TYPE_SOS_ALERT
                && $inc->latitude !== null
                && $inc->longitude !== null
        );

        $activeSos = $sosWithCoords ? [
            'incident_id' => $sosWithCoords->id,
            'latitude' => (float) $sosWithCoords->latitude,
            'longitude' => (float) $sosWithCoords->longitude,
            'maps_url' => "https://maps.google.com/?q={$sosWithCoords->latitude},{$sosWithCoords->longitude}",
            'description' => $sosWithCoords->description,
            'reported_at' => $sosWithCoords->reported_at?->toIso8601String(),
        ] : null;

        return [
            'id' => $route->id,
            'route_code' => $route->route_code,
            'destination' => $route->destination,
            'delivery_zone' => $route->delivery_zone ?: 'Centro',
            'origin_label' => $route->origin_label,
            'status' => $route->status,
            'status_label' => $route->status_label,
            'scheduled_date' => $route->scheduled_date?->toDateString(),
            'closed_at' => $route->closed_at?->toIso8601String(),
            'distance_km' => $route->distance_km !== null ? (float) $route->distance_km : null,
            'duration_min' => $route->duration_min !== null ? (float) $route->duration_min : null,
            'progress' => $total > 0 ? round(($delivered / $total) * 100, 1) : 0.0,
            'stops_count' => $total,
            'delivered_count' => $delivered,
            'stops' => $stops,
            'driver' => $route->driver ? [
                'id' => $route->driver->id,
                'name' => $route->driver->name,
                'email' => $route->driver->email,
                'phone' => $route->driver->phone,
                'vehicle' => $route->driver->vehicle,
                'photo_url' => $route->driver->photo_url,
            ] : null,
            'active_sos' => $activeSos,
            'open_incidents' => $openIncidents->count(),
            'created_at' => $route->created_at?->toIso8601String(),
        ];
    }

    private function haversineKm(array $a, array $b): float
    {
        $earthRadiusKm = 6371.0;
        $dLat = deg2rad((float) $b['latitude'] - (float) $a['latitude']);
        $dLng = deg2rad((float) $b['longitude'] - (float) $a['longitude']);
        $lat1 = deg2rad((float) $a['latitude']);
        $lat2 = deg2rad((float) $b['latitude']);

        $h = sin($dLat / 2) ** 2 + cos($lat1) * cos($lat2) * sin($dLng / 2) ** 2;

        return 2 * $earthRadiusKm * asin(min(1.0, sqrt($h)));
    }

    private function nextRouteCode(): string
    {
        $last = 0;

        foreach (DeliveryRoute::pluck('route_code') as $code) {
            if (preg_match('/(\d+)$/', (string) $code, $m)) {
                $last = max($last, (int) $m[1]);
            }
        }

        return 'RTE-' . str_pad((string) ($last + 1), 3, '0', STR_PAD_LEFT);
    }

    private function composeDestination($destinations): string
    {
        $destinations = collect($destinations)->filter()->unique()->values();

        if ($destinations->isEmpty()) {
            return 'Ruta de entrega';
        }

        if ($destinations->count() <= 2) {
            return $destinations->implode(' → ');
        }

        return $destinations->first() . ' → +' . ($destinations->count() - 1) . ' paradas';
    }
}
