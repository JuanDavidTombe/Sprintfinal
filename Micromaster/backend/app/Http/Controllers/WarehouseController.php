<?php

namespace App\Http\Controllers;

use App\Models\ApprovalRequest;
use App\Models\Batch;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItemLot;
use App\Models\PurchaseOrder;
use App\Models\Route as DeliveryRoute;
use App\Models\TareStandard;
use App\Services\InventoryMovementService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class WarehouseController extends Controller
{
    public function hub(Request $request)
    {
        $pendingReceptions = PurchaseOrder::whereIn('status', ['pending', 'partial'])->count();
        $pendingPickings = Order::where('status', 'assigned')->count();
        $pendingAudits = Batch::where('quantity', '>', 0)
            ->where('is_quarantined', false)
            ->distinct('storage_zone')
            ->count('storage_zone');

        return response()->json([
            'success' => true,
            'operator' => [
                'name' => Auth::user()?->name ?? 'Auxiliar de Bodega',
                'dock' => 'Muelle 1 - Principal',
                'shift' => 'Jornada Continua',
            ],
            'counts' => [
                'receptions' => $pendingReceptions,
                'pickings' => $pendingPickings,
                'audits' => $pendingAudits,
            ],
        ]);
    }

    public function approvedOrders(Request $request)
    {
        $orders = Order::with(['items.ingredient', 'client', 'route.driver'])
            ->where('status', 'assigned')
            ->orderBy('id')
            ->get();

        $ingredientIds = $orders->flatMap(fn ($o) => $o->items->pluck('ingredient_id'))
            ->filter()
            ->unique()
            ->values();

        $today = now()->toDateString();
        $aptBatchesByIngredient = Batch::whereIn('ingredient_id', $ingredientIds)
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->get()
            ->groupBy('ingredient_id');

        $payload = $orders->map(function (Order $order) use ($aptBatchesByIngredient) {
            $driver = $order->route?->driver ?? $order->driver;

            $items = $order->items->map(function ($item) use ($aptBatchesByIngredient) {
                $batches = $aptBatchesByIngredient->get($item->ingredient_id, collect());
                $fefoBatch = $batches->first();

                return [
                    'id' => $item->id,
                    'order_item_id' => $item->id,
                    'ingredient_id' => $item->ingredient_id,
                    'product_name' => $item->ingredient?->name ?? "Producto #{$item->ingredient_id}",
                    'sku' => $item->ingredient?->sku,
                    'quantity' => (float) $item->quantity_ordered,
                    'quantity_ordered' => (float) $item->quantity_ordered,
                    'quantity_dispatched' => (float) $item->quantity_dispatched,
                    'unit' => $item->ingredient?->unit ?? 'unid',
                    'location' => $fefoBatch?->storage_zone ?? 'Sin ubicación apta',
                    'storage_zone' => $fefoBatch?->storage_zone,
                    'fefo_suggested_batch' => $fefoBatch ? [
                        'id' => $fefoBatch->id,
                        'batch_code' => $fefoBatch->batch_code,
                        'qr_code_hash' => $fefoBatch->qr_code_hash,
                        'storage_zone' => $fefoBatch->storage_zone,
                        'expiration_date' => $fefoBatch->expiration_date?->toDateString(),
                        'available_quantity' => (float) $fefoBatch->quantity,
                        'unit_cost' => (float) $fefoBatch->unit_cost,
                    ] : null,
                    'available_batches' => $batches->map(fn (Batch $b) => [
                        'id' => $b->id,
                        'batch_code' => $b->batch_code,
                        'storage_zone' => $b->storage_zone,
                        'expiration_date' => $b->expiration_date?->toDateString(),
                        'available_quantity' => (float) $b->quantity,
                        'unit_cost' => (float) $b->unit_cost,
                    ])->values()->all(),
                    'ready' => (float) $item->quantity_dispatched >= (float) $item->quantity_ordered,
                ];
            })->values()->all();

            return [
                'id' => $order->id,
                'order_number' => 'PED-' . $order->id,
                'client_id' => $order->client_id,
                'customer_name' => $order->client?->business_name ?? $order->client_name,
                'destination' => $order->destination,
                'delivery_zone' => $order->delivery_zone ?: ($order->route?->delivery_zone ?: 'Centro'),
                'route_id' => $order->route_id,
                'route_code' => $order->route?->route_code,
                'driver_name' => $driver?->name ?? 'Sin conductor asignado',
                'vehicle' => $driver?->vehicle ?? 'Vehículo por asignar',
                'status' => $order->status,
                'amount' => (float) $order->amount,
                'pallet_ready' => false,
                'items' => $items,
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'orders' => $payload,
        ]);
    }

    public function completeOrderPicking(Request $request)
    {
        $data = $request->validate([
            'order_id' => 'required|integer|exists:orders,id',
            'batch_overrides' => 'nullable|array',
        ]);

        $overrides = $this->normalizeBatchOverrides($data['batch_overrides'] ?? []);
        $userId = Auth::id();
        $today = now()->toDateString();

        return DB::transaction(function () use ($data, $overrides, $userId, $today) {
            $order = Order::with(['items.ingredient', 'route', 'client'])
                ->lockForUpdate()
                ->findOrFail((int) $data['order_id']);

            if ($order->status !== 'assigned') {
                return response()->json([
                    'success' => false,
                    'error' => 'INVALID_ORDER_STATUS',
                    'message' => "El pedido #PED-{$order->id} está en estado «{$order->status}»; solo se pueden alistar pedidos en estado 'assigned'.",
                ], 422);
            }

            $deductions = [];

            foreach ($order->items as $item) {
                $needed = round((float) $item->quantity_ordered, 4);
                if ($needed <= 0) {
                    continue;
                }

                $candidates = Batch::where('ingredient_id', $item->ingredient_id)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiration_date', 'asc')
                    ->orderBy('id', 'asc')
                    ->lockForUpdate()
                    ->get();

                if (isset($overrides[$item->id])) {
                    $overrideBatchId = (int) $overrides[$item->id];
                    $preferred = $candidates->firstWhere('id', $overrideBatchId);

                    if (! $preferred) {
                        return response()->json([
                            'success' => false,
                            'error' => 'INVALID_OVERRIDE_BATCH',
                            'message' => "El lote seleccionado manualmente (#{$overrideBatchId}) para «" . ($item->ingredient?->name ?? 'Producto') . "» no es apto (vencido, en cuarentena, sin stock o de otro SKU).",
                        ], 422);
                    }

                    $candidates = collect([$preferred])->merge(
                        $candidates->reject(fn (Batch $b) => $b->id === $overrideBatchId)
                    )->values();
                }

                $availableTotal = round((float) $candidates->sum('quantity'), 4);
                if ($availableTotal + 0.00001 < $needed) {
                    $ingName = $item->ingredient?->name ?? "Producto #{$item->ingredient_id}";
                    $unit = $item->ingredient?->unit ?? 'unid';

                    return response()->json([
                        'success' => false,
                        'error' => 'INSUFFICIENT_APT_STOCK',
                        'message' => "Stock apto insuficiente en picking para «{$ingName}»: requerido {$needed} {$unit}, disponible {$availableTotal} {$unit}.",
                    ], 422);
                }

                $remaining = $needed;
                $totalCostForItem = 0.0;
                $totalDispatchedForItem = 0.0;

                foreach ($candidates as $batch) {
                    if ($remaining <= 0.00001) {
                        break;
                    }

                    $batchAvail = (float) $batch->quantity;
                    if ($batchAvail <= 0) {
                        continue;
                    }

                    $take = round(min($remaining, $batchAvail), 4);
                    $batch->quantity = round($batchAvail - $take, 4);
                    $batch->save();

                    $unitCost = round((float) $batch->unit_cost, 2);

                    OrderItemLot::create([
                        'order_item_id' => $item->id,
                        'batch_id' => $batch->id,
                        'quantity_dispatched' => $take,
                        'unit_cost' => $unitCost,
                    ]);

                    InventoryMovementService::record(
                        $batch,
                        'out_sale',
                        $take,
                        'Order',
                        $order->id,
                        "Alistamiento FEFO pedido #PED-{$order->id} ({$batch->batch_code})",
                        $userId
                    );

                    $deductions[] = [
                        'order_item_id' => $item->id,
                        'product' => $item->ingredient?->name ?? 'Producto',
                        'sku' => $item->ingredient?->sku,
                        'batch_id' => $batch->id,
                        'batch_code' => $batch->batch_code,
                        'storage_zone' => $batch->storage_zone,
                        'deducted_quantity' => $take,
                        'unit' => $item->ingredient?->unit ?? 'unid',
                        'unit_cost' => $unitCost,
                        'manual_override' => isset($overrides[$item->id]) && (int) $overrides[$item->id] === $batch->id,
                    ];

                    $totalCostForItem += $take * $unitCost;
                    $totalDispatchedForItem = round($totalDispatchedForItem + $take, 4);
                    $remaining = round($remaining - $take, 4);
                }

                $item->quantity_dispatched = $totalDispatchedForItem;
                $item->unit_cost_snapshot = $totalDispatchedForItem > 0
                    ? round($totalCostForItem / $totalDispatchedForItem, 2)
                    : round((float) ($item->ingredient?->cost_per_unit ?? 0), 2);
                $item->save();
            }

            $order->status = 'in_transit';
            $order->save();

            if ($order->route && $order->route->status === DeliveryRoute::STATUS_PENDING) {
                $order->route->status = DeliveryRoute::STATUS_IN_PROGRESS;
                $order->route->save();
            }

            $order->refresh()->load(['items.ingredient', 'items.lots.batch', 'client', 'route.driver']);

            return response()->json([
                'success' => true,
                'message' => "Pedido #PED-{$order->id} alistado en bodega con descuento FEFO real y despachado a ruta.",
                'order' => $order,
                'stock_deductions' => $deductions,
                'ready_for_driver' => true,
            ]);
        });
    }

    public function pickingRoutes(Request $request)
    {
        $routes = DeliveryRoute::with([
            'driver',
            'orders' => fn ($q) => $q->whereIn('status', ['assigned', 'in_transit'])->with(['items.ingredient', 'client']),
        ])
            ->whereIn('status', [DeliveryRoute::STATUS_PENDING, DeliveryRoute::STATUS_IN_PROGRESS])
            ->orderBy('scheduled_date')
            ->get();

        $today = now()->toDateString();

        $payload = $routes->map(function (DeliveryRoute $route) use ($today) {
            $routeItems = [];

            foreach ($route->orders as $order) {
                foreach ($order->items as $item) {
                    $fefoBatch = Batch::where('ingredient_id', $item->ingredient_id)
                        ->where('is_quarantined', false)
                        ->whereDate('expiration_date', '>=', $today)
                        ->where('quantity', '>', 0)
                        ->orderBy('expiration_date', 'asc')
                        ->orderBy('id', 'asc')
                        ->first();

                    $routeItems[] = [
                        'id' => (string) $item->id,
                        'order_id' => $order->id,
                        'order_number' => 'PED-' . $order->id,
                        'customer_name' => $order->client?->business_name ?? $order->client_name,
                        'product_name' => $item->ingredient?->name ?? 'Producto',
                        'sku' => $item->ingredient?->sku,
                        'target_quantity' => (float) $item->quantity_ordered,
                        'picked_quantity' => (float) $item->quantity_dispatched,
                        'unit' => $item->ingredient?->unit ?? 'unid',
                        'location' => [
                            'banner' => $fefoBatch?->storage_zone ?? 'Sin zona',
                        ],
                        'fefo_target_batch' => $fefoBatch?->batch_code,
                        'fefo_target_expiry' => $fefoBatch?->expiration_date?->format('d/m'),
                        'fefo_rule_hint' => $fefoBatch
                            ? "Sacar lote {$fefoBatch->batch_code} (vence {$fefoBatch->expiration_date?->format('d/m')})"
                            : 'Sin lote apto disponible',
                    ];
                }
            }

            return [
                'id' => $route->id,
                'route_code' => $route->route_code,
                'delivery_zone' => $route->delivery_zone ?: 'Centro',
                'driver_name' => $route->driver?->name ?? 'Sin asignar',
                'vehicle' => $route->driver?->vehicle ?? '-',
                'status' => strtoupper($route->status),
                'items' => $routeItems,
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'routes' => $payload,
        ]);
    }

    public function verifyPickingScan(Request $request)
    {
        $data = $request->validate([
            'item_id' => 'required|integer|exists:order_items,id',
            'scanned_code' => 'required|string|max:120',
        ]);

        $item = \App\Models\OrderItem::with('ingredient')->findOrFail((int) $data['item_id']);
        $code = trim($data['scanned_code']);
        $today = now()->toDateString();

        $scannedBatch = Batch::where('batch_code', $code)
            ->orWhere('qr_code_hash', $code)
            ->first();

        if (! $scannedBatch) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE NO ENCONTRADO',
                'message' => "El código «{$code}» no corresponde a ningún lote en el sistema.",
            ], 404);
        }

        if ((int) $scannedBatch->ingredient_id !== (int) $item->ingredient_id) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'SKU INCORRECTO',
                'message' => "El lote {$scannedBatch->batch_code} no pertenece a {$item->ingredient?->name}.",
            ], 422);
        }

        if ($scannedBatch->is_quarantined || $scannedBatch->expiration_date->lt(today()) || (float) $scannedBatch->quantity <= 0) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE NO APTO',
                'message' => "El lote {$scannedBatch->batch_code} está vencido, en cuarentena o agotado.",
            ], 422);
        }

        $earliestBatch = Batch::where('ingredient_id', $item->ingredient_id)
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->first();

        if ($earliestBatch && $scannedBatch->expiration_date->gt($earliestBatch->expiration_date)) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE INCORRECTO (FEFO)',
                'message' => "Debe salir primero el lote {$earliestBatch->batch_code} que vence {$earliestBatch->expiration_date->format('d/m/Y')}.",
                'correct_batch' => $earliestBatch->batch_code,
                'correct_expiry' => $earliestBatch->expiration_date->toDateString(),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'fefo_error' => false,
            'message' => "Lote FEFO {$scannedBatch->batch_code} verificado correctamente.",
            'batch_id' => $scannedBatch->id,
            'batch_code' => $scannedBatch->batch_code,
            'item_id' => $item->id,
            'target_quantity' => (float) $item->quantity_ordered,
        ]);
    }

    public function confirmPickingQuantity(Request $request)
    {
        $data = $request->validate([
            'item_id' => 'required|integer|exists:order_items,id',
            'quantity' => 'required|numeric|min:0.0001',
        ]);

        $item = \App\Models\OrderItem::findOrFail((int) $data['item_id']);
        $qty = round((float) $data['quantity'], 4);

        return response()->json([
            'success' => true,
            'item_id' => $item->id,
            'picked_quantity' => $qty,
            'target_quantity' => (float) $item->quantity_ordered,
            'completed' => $qty >= (float) $item->quantity_ordered,
        ]);
    }

    public function receptionOrders(Request $request)
    {
        $orders = PurchaseOrder::with(['supplier', 'items.ingredient'])
            ->whereIn('status', ['pending', 'partial'])
            ->orderBy('expected_date')
            ->get()
            ->map(fn (PurchaseOrder $po) => [
                'id' => $po->id,
                'order_code' => $po->code,
                'title' => "Orden {$po->code} - " . ($po->supplier?->name ?? $po->supplier_name),
                'supplier_id' => $po->supplier_id,
                'supplier_name' => $po->supplier?->name ?? $po->supplier_name,
                'invoice_number' => $po->invoice_number,
                'expected_date' => $po->expected_date?->toDateString(),
                'status' => strtoupper($po->status),
                'items' => $po->items->map(fn ($i) => [
                    'id' => $i->id,
                    'ingredient_id' => $i->ingredient_id,
                    'name' => $i->ingredient?->name,
                    'sku' => $i->ingredient?->sku,
                    'unit' => $i->ingredient?->unit ?? 'kg',
                    'expected_quantity' => (float) $i->expected_quantity,
                    'received_quantity' => (float) ($i->received_quantity ?? 0),
                ])->values()->all(),
            ])
            ->values()
            ->all();

        $tares = TareStandard::where('is_active', true)->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'orders' => $orders,
            'tare_standards' => $tares,
        ]);
    }

    public function recordReceptionWeigh(Request $request)
    {
        $data = $request->validate([
            'order_code' => 'required|string|exists:purchase_orders,code',
            'gross_weight' => 'required|numeric|min:0.1',
            'crates_count' => 'required|numeric|min:0',
            'tare_per_crate' => 'nullable|numeric|min:0',
        ]);

        $gross = (float) $data['gross_weight'];
        $crates = (int) $data['crates_count'];
        $tarePerCrate = (float) ($data['tare_per_crate'] ?? 1.8);
        $tareTotal = round($crates * $tarePerCrate, 3);
        $netWeight = round(max(0, $gross - $tareTotal), 3);

        return response()->json([
            'success' => true,
            'weigh_record' => [
                'order_code' => $data['order_code'],
                'gross_weight' => $gross,
                'crates_count' => $crates,
                'tare_per_crate' => $tarePerCrate,
                'tare_weight' => $tareTotal,
                'net_weight' => $netWeight,
                'timestamp' => now()->toIso8601String(),
            ],
            'message' => "Pesaje calculado: {$netWeight} kg neto ({$crates} canastillas). Confirma el ingreso mediante cruce de OC.",
        ]);
    }

    public function finishReception(Request $request)
    {
        $data = $request->validate([
            'order_code' => 'required|string|exists:purchase_orders,code',
        ]);

        $po = PurchaseOrder::where('code', $data['order_code'])->firstOrFail();

        return response()->json([
            'success' => true,
            'purchase_order' => $po,
            'message' => "Orden {$po->code} verificada en muelle (estado actual: {$po->status}).",
        ]);
    }

    public function auditLookup(Request $request)
    {
        $code = trim((string) $request->get('code', ''));

        $batch = Batch::with('ingredient')
            ->where('batch_code', $code)
            ->orWhere('qr_code_hash', $code)
            ->first();

        if ($batch) {
            return response()->json([
                'success' => true,
                'product' => [
                    'id' => $batch->ingredient_id,
                    'batch_id' => $batch->id,
                    'batch_code' => $batch->batch_code,
                    'name' => $batch->ingredient?->name ?? 'Producto',
                    'sku' => $batch->ingredient?->sku,
                    'system_stock' => (float) $batch->quantity,
                    'unit' => $batch->ingredient?->unit ?? 'kg',
                    'zone' => $batch->storage_zone,
                    'cost_per_unit' => (float) $batch->unit_cost,
                ],
            ]);
        }

        $ingredient = Ingredient::where('sku', $code)
            ->orWhere('name', 'like', "%{$code}%")
            ->first();

        if (! $ingredient) {
            return response()->json([
                'success' => false,
                'message' => "No se encontró ningún lote o producto para «{$code}».",
            ], 404);
        }

        $stock = (float) Batch::where('ingredient_id', $ingredient->id)
            ->where('is_quarantined', false)
            ->sum('quantity');

        $firstBatch = Batch::where('ingredient_id', $ingredient->id)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date')
            ->first();

        return response()->json([
            'success' => true,
            'product' => [
                'id' => $ingredient->id,
                'batch_id' => $firstBatch?->id,
                'batch_code' => $firstBatch?->batch_code,
                'name' => $ingredient->name,
                'sku' => $ingredient->sku,
                'system_stock' => round($stock, 4),
                'unit' => $ingredient->unit,
                'zone' => $firstBatch?->storage_zone ?? 'A-01',
                'cost_per_unit' => (float) $ingredient->cost_per_unit,
            ],
        ]);
    }

    public function auditAdjust(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'nullable|integer|exists:batches,id',
            'product_id' => 'nullable|integer|exists:ingredients,id',
            'physical_stock' => 'required|numeric|min:0',
            'reason' => 'required|in:AVERIA,VENCIDO,FALTANTE',
            'notes' => 'nullable|string|max:500',
        ]);

        if (empty($data['batch_id']) && empty($data['product_id'])) {
            return response()->json(['success' => false, 'message' => 'Se requiere batch_id o product_id.'], 422);
        }

        $batchQuery = Batch::with('ingredient');
        $batch = ! empty($data['batch_id'])
            ? $batchQuery->findOrFail((int) $data['batch_id'])
            : $batchQuery->where('ingredient_id', (int) $data['product_id'])->orderBy('expiration_date')->first();

        if (! $batch) {
            return response()->json(['success' => false, 'message' => 'No existe lote activo para ajustar.'], 404);
        }

        return $this->performRealBatchAdjustment(
            $batch->id,
            (float) $data['physical_stock'],
            $data['reason'],
            $data['notes'] ?? null
        );
    }

    public function auditZones(Request $request)
    {
        $nature = $request->get('nature');

        $rows = Batch::with('ingredient')
            ->where('quantity', '>', 0)
            ->get()
            ->filter(function (Batch $b) use ($nature) {
                $isPt = $b->ingredient?->item_type === 'finished_good';
                if ($nature === 'INSUMO') {
                    return ! $isPt;
                }
                if ($nature === 'PRODUCTO_TERMINADO') {
                    return $isPt;
                }
                return true;
            })
            ->groupBy('storage_zone');

        $zones = $rows->map(function ($group, $zoneName) {
            $firstIsPt = $group->first()?->ingredient?->item_type === 'finished_good';
            return [
                'id' => $zoneName ?: 'A-01',
                'nature' => $firstIsPt ? 'PRODUCTO_TERMINADO' : 'INSUMO',
                'measurement_mode' => $firstIsPt ? 'UNIT' : 'WEIGHT',
                'name' => $zoneName ?: 'Zona General',
                'batches_count' => $group->count(),
                'products_count' => $group->pluck('ingredient_id')->unique()->count(),
                'status' => 'ACTIVE',
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'nature_filter' => $nature,
            'zones' => $zones,
        ]);
    }

    public function auditPlan(Request $request)
    {
        $nature = $request->get('nature', 'INSUMO');
        $zoneId = $request->get('zone_id');

        $batches = Batch::with('ingredient')
            ->when($zoneId, fn ($q) => $q->where('storage_zone', $zoneId))
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->get()
            ->filter(function (Batch $b) use ($nature) {
                $isPt = $b->ingredient?->item_type === 'finished_good';
                return $nature === 'PRODUCTO_TERMINADO' ? $isPt : ! $isPt;
            });

        $products = $batches->groupBy('ingredient_id')->map(function ($group) {
            $ing = $group->first()->ingredient;
            return [
                'id' => $ing?->id,
                'name' => $ing?->name ?? 'Producto',
                'sku' => $ing?->sku,
                'nature' => $ing?->item_type === 'finished_good' ? 'PRODUCTO_TERMINADO' : 'INSUMO',
                'measurement_mode' => strtoupper((string) ($ing?->measurement_mode ?? 'WEIGHT')),
                'unit' => $ing?->unit ?? 'kg',
                'cost_per_unit' => (float) ($ing?->cost_per_unit ?? 0),
                'batches' => $group->map(fn (Batch $b) => [
                    'id' => $b->id,
                    'batch_code' => $b->batch_code,
                    'expiration_date' => $b->expiration_date?->toDateString(),
                    'expected_quantity' => (float) $b->quantity,
                    'physical_quantity' => (float) $b->quantity,
                    'is_quarantined' => (bool) $b->is_quarantined,
                    'storage_zone' => $b->storage_zone,
                    'status' => 'PENDING',
                ])->values()->all(),
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'nature' => $nature,
            'plan' => [
                'zone_id' => $zoneId ?? 'all',
                'zone_name' => $zoneId ? "Zona {$zoneId}" : 'Todas las Zonas',
                'nature' => $nature,
                'status' => 'IN_PROGRESS',
                'products' => $products,
            ],
        ]);
    }

    public function confirmBatch(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'required|integer|exists:batches,id',
        ]);

        $batch = Batch::findOrFail((int) $data['batch_id']);

        return response()->json([
            'success' => true,
            'batch_id' => $batch->id,
            'batch_code' => $batch->batch_code,
            'confirmed_quantity' => (float) $batch->quantity,
            'message' => "Lote {$batch->batch_code} confirmado en piso sin descuadre.",
            'status' => 'CONFIRMED',
        ]);
    }

    public function adjustBatch(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'required|integer|exists:batches,id',
            'physical_quantity' => 'required|numeric|min:0',
            'reason' => 'required|in:FALTANTE,AVERIA,VENCIDO',
            'notes' => 'nullable|string|max:500',
        ]);

        return $this->performRealBatchAdjustment(
            (int) $data['batch_id'],
            (float) $data['physical_quantity'],
            $data['reason'],
            $data['notes'] ?? null
        );
    }

    public function registerUnlisted(Request $request)
    {
        $data = $request->validate([
            'ingredient_id' => 'required|integer|exists:ingredients,id',
            'batch_code' => 'required|string|max:120|unique:batches,batch_code',
            'physical_quantity' => 'required|numeric|min:0.0001',
            'storage_zone' => 'nullable|string|max:80',
            'expiration_date' => 'nullable|date',
            'supplier_name' => 'nullable|string|max:150',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($data, $userId) {
            $ing = Ingredient::findOrFail((int) $data['ingredient_id']);
            $qty = round((float) $data['physical_quantity'], 4);
            $exp = $data['expiration_date'] ?? now()->addDays(30)->toDateString();

            $batch = Batch::create([
                'ingredient_id' => $ing->id,
                'batch_code' => trim($data['batch_code']),
                'supplier_name' => $data['supplier_name'] ?? 'Conteo Físico Bodega',
                'storage_zone' => $data['storage_zone'] ?? 'A-01',
                'qr_code_hash' => 'QR-AUDIT-' . strtoupper(substr(md5(uniqid((string) $ing->id, true)), 0, 8)),
                'quantity' => $qty,
                'initial_quantity' => $qty,
                'unit_cost' => (float) $ing->cost_per_unit,
                'expiration_date' => $exp,
                'status' => Batch::fefoStatusFor($exp),
                'received_at' => now(),
            ]);

            InventoryMovementService::record(
                $batch,
                'in',
                $qty,
                'WarehouseAudit',
                $batch->id,
                'Alta de lote sobrante encontrado durante auditoría física de bodega',
                $userId
            );

            return response()->json([
                'success' => true,
                'message' => "Lote sobrante {$batch->batch_code} registrado en inventario real.",
                'batch' => $batch->load('ingredient'),
            ], 201);
        });
    }

    public function finalizeZone(Request $request)
    {
        $data = $request->validate([
            'zone_id' => 'required|string|max:80',
        ]);

        $batchesCount = Batch::where('storage_zone', $data['zone_id'])
            ->where('quantity', '>', 0)
            ->count();

        return response()->json([
            'success' => true,
            'zone_id' => $data['zone_id'],
            'audited_batches' => $batchesCount,
            'message' => "Auditoría física de la zona «{$data['zone_id']}» finalizada ({$batchesCount} lotes activos consolidados).",
        ]);
    }

    private function performRealBatchAdjustment(int $batchId, float $physicalQty, string $reason, ?string $notes)
    {
        $reasonLabels = [
            'FALTANTE' => 'Faltante Inexplicable',
            'AVERIA' => 'Avería Física / Roto',
            'VENCIDO' => 'Vencido / Mal Estado',
        ];

        $user = Auth::user();
        $physicalQty = round($physicalQty, 4);

        return DB::transaction(function () use ($batchId, $physicalQty, $reason, $notes, $reasonLabels, $user) {
            $batch = Batch::with('ingredient')->lockForUpdate()->findOrFail($batchId);
            $systemQty = round((float) $batch->quantity, 4);
            $diff = round($physicalQty - $systemQty, 4);

            if (abs($diff) < 0.00001) {
                return response()->json([
                    'success' => true,
                    'system_stock' => $systemQty,
                    'physical_stock' => $physicalQty,
                    'difference' => 0.0,
                    'approval_created' => false,
                    'message' => "Lote {$batch->batch_code} confirmado sin diferencia.",
                    'batch' => $batch,
                ]);
            }

            $batch->quantity = $physicalQty;
            if ($reason === 'VENCIDO') {
                $batch->is_quarantined = true;
                $batch->quarantine_reason = 'Auditoría: Vencido / Mal Estado';
            }
            $batch->save();

            $movementType = ($diff < 0 && in_array($reason, ['AVERIA', 'VENCIDO'], true))
                ? 'waste'
                : 'adjustment';

            $reasonLabel = $reasonLabels[$reason] ?? $reason;
            $noteText = "Ajuste auditoría ({$reasonLabel}): {$systemQty} → {$physicalQty}" . ($notes ? " | {$notes}" : '');

            InventoryMovementService::record(
                $batch,
                $movementType,
                abs($diff),
                'BatchAudit',
                $batch->id,
                $noteText,
                $user?->id
            );

            $approvalRequest = null;
            $lossCost = 0.0;

            if ($diff < 0) {
                $unitCost = (float) $batch->unit_cost;
                $lossCost = round(abs($diff) * $unitCost, 2);

                if ($lossCost > 50000) {
                    $ingName = $batch->ingredient?->name ?? 'Producto';
                    $unit = $batch->ingredient?->unit ?? 'unid';

                    $approvalRequest = ApprovalRequest::create([
                        'event_type' => 'HIGH_VALUE_WASTE',
                        'title' => "Baja/Descuadre Alto Valor: {$reasonLabel} ({$batch->batch_code})",
                        'description' => "Descuadre en {$ingName} ({$batch->batch_code}, zona {$batch->storage_zone}). Sistema: {$systemQty} {$unit} vs Físico: {$physicalQty} {$unit} (Diferencia: {$diff} {$unit}, Pérdida: $" . number_format($lossCost, 0, ',', '.') . " COP)." . ($notes ? " Notas: {$notes}" : ''),
                        'amount' => $lossCost,
                        'severity' => $lossCost >= 150000 ? 'CRITICAL' : 'HIGH',
                        'status' => ApprovalRequest::STATUS_PENDING,
                        'requester_id' => $user?->id,
                        'reference_type' => 'Batch',
                        'reference_id' => $batch->id,
                    ]);
                }
            }

            return response()->json([
                'success' => true,
                'batch' => $batch->fresh('ingredient'),
                'system_stock' => $systemQty,
                'physical_stock' => $physicalQty,
                'difference' => $diff,
                'loss_cost' => $lossCost,
                'reason' => $reason,
                'reason_label' => $reasonLabel,
                'approval_created' => $approvalRequest !== null,
                'approval_request' => $approvalRequest,
                'message' => "Lote {$batch->batch_code} ajustado a {$physicalQty}. Causa: {$reasonLabel}."
                    . ($approvalRequest ? ' Pérdida supera $50.000 COP: solicitud de aprobación creada en Centro de Mando.' : ''),
            ]);
        });
    }

    private function normalizeBatchOverrides(array $raw): array
    {
        $map = [];
        foreach ($raw as $key => $value) {
            if (is_array($value) && isset($value['order_item_id'], $value['batch_id'])) {
                $map[(int) $value['order_item_id']] = (int) $value['batch_id'];
            } elseif (is_numeric($key) && is_numeric($value)) {
                $map[(int) $key] = (int) $value;
            }
        }
        return $map;
    }
}
