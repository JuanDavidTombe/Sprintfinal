<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Client;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Route;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $mine = $user && $user->role === User::ROLE_TRANSPORTISTA;
        $base = fn () => $mine ? Order::where('driver_id', $user->id) : Order::query();

        $orders = $base()
            ->with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch', 'returns'])
            ->when($request->status, fn ($q) => $q->where('status', $request->status))
            ->when($request->payment_status, fn ($q) => $q->where('payment_status', $request->payment_status))
            ->when($request->route_id, fn ($q) => $q->where('route_id', $request->route_id))
            ->when($request->delivery_zone, fn ($q) => $q->where('delivery_zone', $request->delivery_zone))
            ->when($request->source_channel, fn ($q) => $q->where('source_channel', $request->source_channel))
            ->when($request->search, function ($q) use ($request) {
                $s = $request->search;
                $q->where(fn ($qq) => $qq->where('client_name', 'like', "%{$s}%")
                    ->orWhere('destination', 'like', "%{$s}%")
                    ->orWhere('delivery_zone', 'like', "%{$s}%")
                    ->orWhere('external_order_id', 'like', "%{$s}%"));
            })
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json([
            'orders' => $orders->items(),
            'meta' => [
                'total' => $orders->total(),
                'pages' => $orders->lastPage(),
                'current_page' => $orders->currentPage(),
            ],
            'summary' => [
                'total' => $base()->count(),
                'pending' => $base()->where('status', 'pending')->count(),
                'assigned' => $base()->where('status', 'assigned')->count(),
                'in_transit' => $base()->where('status', 'in_transit')->count(),
                'delivered' => $base()->where('status', 'delivered')->count(),
                'cancelled' => $base()->where('status', 'cancelled')->count(),
                'total_amount' => round((float) $base()->where('status', '!=', 'cancelled')->sum('amount'), 2),
            ],
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $idempotencyKey = $request->filled('idempotency_key')
            ? trim((string) $request->input('idempotency_key'))
            : null;

        if ($idempotencyKey !== null) {
            $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                return response()->json([
                    'order' => $existing,
                    'idempotent_hit' => true,
                    'message' => 'Pedido recuperado por idempotencia sin generar duplicados.',
                ], 200);
            }
        }

        $data = $request->validate([
            'client_id' => 'required|integer|exists:clients,id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'source_channel' => 'nullable|in:web_admin,b2b_portal,whatsapp',
            'idempotency_key' => 'nullable|string|max:120',
            'external_order_id' => 'nullable|string|max:100',
            'destination' => 'nullable|string|max:220',
            'delivery_zone' => 'nullable|string|max:60',
            'route_id' => 'nullable|integer|exists:routes,id',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'items' => 'required|array|min:1',
            'items.*.ingredient_id' => 'required|integer|exists:ingredients,id',
            'items.*.quantity' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        return $this->createOrderWithItemsTransaction([
            'client_id' => (int) $data['client_id'],
            'payment_method' => $data['payment_method'],
            'source_channel' => $data['source_channel'] ?? 'web_admin',
            'idempotency_key' => $idempotencyKey,
            'external_order_id' => ! empty($data['external_order_id']) ? trim((string) $data['external_order_id']) : null,
            'destination' => $data['destination'] ?? null,
            'delivery_zone' => $data['delivery_zone'] ?? null,
            'route_id' => ! empty($data['route_id']) ? (int) $data['route_id'] : null,
            'credit_days' => $data['credit_days'] ?? null,
        ], $data['items']);
    }

    /**
     * Endpoint de ingesta externa idempotente para plataformas B2B o adaptador WhatsApp.
     */
    public function ingestExternalOrder(Request $request)
    {
        if (! $this->isAuthorizedExternalIngestion($request)) {
            return response()->json([
                'error' => 'UNAUTHORIZED_INTEGRATION',
                'message' => 'Se requiere header X-Integration-Key válido o token Sanctum autorizado.',
            ], 401);
        }

        $data = $request->validate([
            'external_order_id' => 'required|string|max:100',
            'source_channel' => 'required|in:b2b_portal,whatsapp',
            'client_tax_id' => 'nullable|string|max:40|required_without:client_phone',
            'client_phone' => 'nullable|string|max:40|required_without:client_tax_id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'destination' => 'nullable|string|max:220',
            'delivery_zone' => 'nullable|string|max:60',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'items' => 'required|array|min:1',
            'items.*.sku' => 'required|string|max:60',
            'items.*.quantity' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $externalOrderId = trim($data['external_order_id']);
        $idempotencyKey = 'ext:' . $externalOrderId;

        $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
            ->where(function ($q) use ($externalOrderId, $idempotencyKey) {
                $q->where('external_order_id', $externalOrderId)
                    ->orWhere('idempotency_key', $idempotencyKey);
            })
            ->first();

        if ($existing) {
            return response()->json([
                'order' => $existing,
                'idempotent_hit' => true,
                'message' => "Orden externa {$externalOrderId} ya registrada previamente (idempotencia garantizada).",
            ], 200);
        }

        $client = $this->resolveClientForExternalOrder(
            $data['client_tax_id'] ?? null,
            $data['client_phone'] ?? null
        );

        if (! $client) {
            return response()->json([
                'error' => 'CLIENT_NOT_FOUND',
                'message' => 'No existe ningún cliente B2B activo con el NIT o teléfono WhatsApp suministrado.',
            ], 422);
        }

        $skus = collect($data['items'])->pluck('sku')->map(fn ($s) => trim((string) $s))->unique()->values();
        $ingredientsBySku = Ingredient::whereIn('sku', $skus)->get()->keyBy('sku');

        $missingSkus = $skus->filter(fn ($sku) => ! $ingredientsBySku->has($sku))->values()->all();
        if (! empty($missingSkus)) {
            return response()->json([
                'error' => 'SKU_NOT_FOUND',
                'missing_skus' => $missingSkus,
                'message' => 'SKU no encontrado en el catálogo maestro: ' . implode(', ', $missingSkus),
            ], 422);
        }

        $itemsPayload = array_map(function ($item) use ($ingredientsBySku) {
            $sku = trim((string) $item['sku']);
            return [
                'ingredient_id' => $ingredientsBySku->get($sku)->id,
                'quantity' => (float) $item['quantity'],
                'unit_price' => (float) $item['unit_price'],
            ];
        }, $data['items']);

        return $this->createOrderWithItemsTransaction([
            'client_id' => $client->id,
            'payment_method' => $data['payment_method'],
            'source_channel' => $data['source_channel'],
            'idempotency_key' => $idempotencyKey,
            'external_order_id' => $externalOrderId,
            'destination' => $data['destination'] ?? null,
            'delivery_zone' => $data['delivery_zone'] ?? null,
            'route_id' => null,
            'credit_days' => $data['credit_days'] ?? null,
        ], $itemsPayload);
    }

    public function show($id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $order = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch', 'returns'])
            ->findOrFail($id);

        $user = Auth::guard('sanctum')->user();

        if ($user->role === User::ROLE_TRANSPORTISTA && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        return response()->json(['order' => $order]);
    }

    public function update(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $order = Order::findOrFail($id);

        $data = $request->validate([
            'client_name' => 'sometimes|string|max:255',
            'destination' => 'sometimes|string|max:255',
            'delivery_zone' => 'sometimes|nullable|string|max:60',
            'amount' => 'sometimes|numeric|min:0',
            'payment_method' => 'sometimes|in:cash,qr,transfer,credit',
            'status' => 'sometimes|in:pending,assigned,in_transit,delivered,cancelled',
            'route_id' => 'nullable|exists:routes,id',
        ]);

        if (array_key_exists('route_id', $data)) {
            if ($data['route_id']) {
                $route = Route::find($data['route_id']);
                if ($route->status === Route::STATUS_COMPLETED) {
                    return response()->json(['message' => 'No se puede asignar a una ruta ya cerrada/completada.'], 422);
                }
                $order->route_id = $route->id;
                $order->driver_id = $route->driver_id;
                if ($order->status === 'pending') {
                    $order->status = 'assigned';
                }
            } else {
                $order->route_id = null;
                $order->driver_id = null;
                if ($order->status === 'assigned') {
                    $order->status = 'pending';
                }
            }
            unset($data['route_id']);
        }

        if (isset($data['status']) && $data['status'] === 'delivered' && ! $order->route_id) {
            return response()->json(['message' => 'Asigna una ruta antes de marcar como entregado'], 422);
        }

        $order->fill($data);
        $order->save();
        $order->load(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch']);

        return response()->json(['order' => $order, 'message' => 'Pedido actualizado exitosamente']);
    }

    public function destroy($id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canDelete()) {
            return $this->forbidden();
        }

        $order = Order::findOrFail($id);

        if (in_array($order->status, ['delivered', 'in_transit'], true)) {
            return response()->json(['message' => 'No se puede eliminar un pedido en tránsito o entregado'], 422);
        }

        $order->delete();

        return response()->json(['message' => 'Pedido eliminado exitosamente']);
    }

    public function bulkRelease(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_ids' => 'required|array|min:1',
            'order_ids.*' => 'integer|exists:orders,id',
            'route_id' => 'required|integer|exists:routes,id',
        ]);

        return DB::transaction(function () use ($data) {
            $route = Route::with('driver')->lockForUpdate()->findOrFail($data['route_id']);

            if (! in_array($route->status, [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS], true)) {
                return response()->json([
                    'error' => 'ROUTE_NOT_ACTIVE',
                    'message' => "La ruta {$route->route_code} ya fue cerrada ({$route->status_label}) y no admite nuevas liberaciones.",
                ], 422);
            }

            $pendingOrders = Order::whereIn('id', $data['order_ids'])
                ->where('status', 'pending')
                ->lockForUpdate()
                ->get();

            $skippedCount = count(array_unique($data['order_ids'])) - $pendingOrders->count();

            if ($pendingOrders->isEmpty()) {
                return response()->json([
                    'error' => 'NO_PENDING_ORDERS',
                    'message' => 'Ninguno de los pedidos seleccionados está en estado pendiente para liberar a picking.',
                ], 422);
            }

            $releasedIds = [];
            foreach ($pendingOrders as $order) {
                $order->route_id = $route->id;
                $order->driver_id = $route->driver_id;
                $order->status = 'assigned';
                $order->save();
                $releasedIds[] = $order->id;
            }

            $count = count($releasedIds);
            $extra = $skippedCount > 0
                ? " ({$skippedCount} pedido(s) omitidos por no estar en estado pendiente)."
                : '';

            return response()->json([
                'success' => true,
                'message' => "{$count} pedido(s) asignados a la ruta {$route->route_code} y liberados para picking en bodega.{$extra}",
                'count' => $count,
                'skipped_count' => max(0, $skippedCount),
                'released_ids' => $releasedIds,
                'route' => $route,
            ]);
        });
    }

    private function createOrderWithItemsTransaction(array $meta, array $itemsPayload)
    {
        return DB::transaction(function () use ($meta, $itemsPayload) {
            if (! empty($meta['idempotency_key'])) {
                $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
                    ->where('idempotency_key', $meta['idempotency_key'])
                    ->lockForUpdate()
                    ->first();

                if ($existing) {
                    return response()->json([
                        'order' => $existing,
                        'idempotent_hit' => true,
                        'message' => 'Pedido recuperado por idempotencia sin generar duplicados.',
                    ], 200);
                }
            }

            $client = Client::findOrFail($meta['client_id']);
            if (! $client->is_active) {
                return response()->json([
                    'error' => 'CLIENT_INACTIVE',
                    'message' => "El cliente «{$client->business_name}» está inactivo y no admite nuevos pedidos.",
                ], 422);
            }

            $route = null;
            if (! empty($meta['route_id'])) {
                $route = Route::lockForUpdate()->find($meta['route_id']);
                if (! $route || ! in_array($route->status, [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS], true)) {
                    return response()->json([
                        'message' => 'La ruta seleccionada no existe o ya fue completada.',
                    ], 422);
                }
            }

            // Consolidar cantidades requeridas por producto para validar stock apto real bajo lockForUpdate
            $requiredByIngredient = [];
            foreach ($itemsPayload as $item) {
                $ingId = (int) $item['ingredient_id'];
                $qty = (float) $item['quantity'];
                $requiredByIngredient[$ingId] = round(($requiredByIngredient[$ingId] ?? 0.0) + $qty, 4);
            }

            ksort($requiredByIngredient);
            $ingredientIds = array_keys($requiredByIngredient);
            $ingredients = Ingredient::whereIn('id', $ingredientIds)->get()->keyBy('id');

            $today = now()->toDateString();
            $shortages = [];

            foreach ($requiredByIngredient as $ingId => $requiredQty) {
                $ing = $ingredients->get($ingId);
                $availableQty = (float) Batch::where('ingredient_id', $ingId)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->lockForUpdate()
                    ->sum('quantity');

                if (round($availableQty, 4) + 0.00001 < round($requiredQty, 4)) {
                    $shortages[] = [
                        'ingredient_id' => $ingId,
                        'sku' => $ing?->sku,
                        'name' => $ing?->name ?? "Producto #{$ingId}",
                        'unit' => $ing?->unit ?? 'unid',
                        'required' => round($requiredQty, 4),
                        'available' => round($availableQty, 4),
                        'shortage' => round(max(0, $requiredQty - $availableQty), 4),
                    ];
                }
            }

            if (! empty($shortages)) {
                $details = implode('; ', array_map(
                    fn ($s) => "{$s['name']}: requerido {$s['required']} {$s['unit']}, disponible apto {$s['available']} {$s['unit']}",
                    $shortages
                ));

                return response()->json([
                    'error' => 'INSUFFICIENT_APT_STOCK',
                    'message' => "Stock apto insuficiente (FEFO/cuarentena): {$details}.",
                    'shortages' => $shortages,
                ], 422);
            }

            $totalAmount = 0.0;
            $preparedLines = [];
            foreach ($itemsPayload as $item) {
                $ingId = (int) $item['ingredient_id'];
                $ing = $ingredients->get($ingId);
                $qty = round((float) $item['quantity'], 4);
                $unitPrice = round((float) $item['unit_price'], 2);
                $subtotal = round($qty * $unitPrice, 2);
                $totalAmount += $subtotal;

                $preparedLines[] = [
                    'ingredient_id' => $ingId,
                    'quantity_ordered' => $qty,
                    'quantity_dispatched' => 0,
                    'quantity_delivered' => 0,
                    'unit_price' => $unitPrice,
                    'unit_cost_snapshot' => round((float) ($ing?->cost_per_unit ?? 0), 2),
                    'subtotal' => $subtotal,
                ];
            }

            $destination = ! empty($meta['destination'])
                ? trim((string) $meta['destination'])
                : $client->address;

            $deliveryZone = ! empty($meta['delivery_zone'])
                ? trim((string) $meta['delivery_zone'])
                : ($client->delivery_zone ?: 'Centro');

            $creditDays = $meta['credit_days'] !== null
                ? (int) $meta['credit_days']
                : ($meta['payment_method'] === 'credit' ? (int) ($client->credit_days ?: 30) : 0);

            $order = Order::create([
                'client_id' => $client->id,
                'client_name' => $client->business_name,
                'destination' => $destination,
                'delivery_zone' => $deliveryZone,
                'source_channel' => $meta['source_channel'] ?? 'web_admin',
                'external_order_id' => $meta['external_order_id'] ?? null,
                'idempotency_key' => $meta['idempotency_key'] ?? null,
                'amount' => round($totalAmount, 2),
                'payment_method' => $meta['payment_method'],
                'credit_days' => $creditDays,
                'route_id' => $route?->id,
                'driver_id' => $route?->driver_id,
                'status' => $route ? 'assigned' : 'pending',
                'payment_status' => 'pending',
                'otp_code' => $this->generateOtp(),
            ]);

            foreach ($preparedLines as $line) {
                OrderItem::create(array_merge($line, ['order_id' => $order->id]));
            }

            $order->load(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch']);

            return response()->json([
                'order' => $order,
                'message' => "Pedido #PED-{$order->id} creado para «{$client->business_name}» (Zona {$deliveryZone}).",
            ], 201);
        });
    }

    private function isAuthorizedExternalIngestion(Request $request): bool
    {
        $providedKey = trim((string) $request->header('X-Integration-Key', ''));
        $expectedKey = trim((string) (config('services.integration_api_key') ?: env('INTEGRATION_API_KEY', '')));

        if ($expectedKey !== '' && $providedKey !== '' && hash_equals($expectedKey, $providedKey)) {
            return true;
        }

        $user = Auth::guard('sanctum')->user();
        if ($user && $user->hasModuleAccess('orders_delivery') && $user->hasPermission('create')) {
            return true;
        }

        return false;
    }

    private function resolveClientForExternalOrder(?string $taxId, ?string $phone): ?Client
    {
        if (! empty($taxId)) {
            $cleanTax = trim($taxId);
            $byTax = Client::where('tax_id', $cleanTax)->where('is_active', true)->first();
            if ($byTax) {
                return $byTax;
            }
        }

        if (! empty($phone)) {
            $cleanPhone = trim($phone);
            $byExact = Client::where('phone_whatsapp', $cleanPhone)->where('is_active', true)->first();
            if ($byExact) {
                return $byExact;
            }

            $digits = preg_replace('/\D+/', '', $cleanPhone);
            if ($digits !== '') {
                $candidates = Client::where('is_active', true)->whereNotNull('phone_whatsapp')->get();
                foreach ($candidates as $c) {
                    $cDigits = preg_replace('/\D+/', '', (string) $c->phone_whatsapp);
                    if ($cDigits !== '' && ($cDigits === $digits || str_ends_with($cDigits, $digits) || str_ends_with($digits, $cDigits))) {
                        return $c;
                    }
                }
            }
        }

        return null;
    }

    protected function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('create', $user->role_permissions['can'] ?? []);
    }

    protected function canUpdate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('update', $user->role_permissions['can'] ?? []);
    }

    protected function canDelete(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('delete', $user->role_permissions['can'] ?? []);
    }

    protected function generateOtp(): string
    {
        return str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
    }
}
