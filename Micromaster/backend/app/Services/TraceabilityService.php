<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\OrderItemLot;
use App\Models\ProductionLotConsumption;
use App\Models\ProductionOrder;
use App\Models\PurchaseOrder;
use App\Models\SystemAlert;
use Illuminate\Support\Facades\DB;

class TraceabilityService
{
    /**
     * Consulta trazabilidad completa (hacia atrás, interna y hacia adelante) por batch_code o qr_code_hash.
     */
    public function traceBatchByCode(string $code): ?array
    {
        $clean = trim($code);
        if ($clean === '') {
            return null;
        }

        $batch = Batch::with([
            'ingredient',
            'supplier',
            'productionOrder.recipe',
            'productionOrder.supervisor',
            'productionOrder.lotConsumptions.rawBatch.supplier',
            'productionOrder.lotConsumptions.ingredient',
        ])
            ->where('batch_code', $clean)
            ->orWhere('qr_code_hash', $clean)
            ->first();

        if (! $batch) {
            return null;
        }

        // 1. Hacia atrás: Proveedor / OC / Factura / Lotes MP (si es PT)
        $purchaseOrder = null;
        if (! empty($batch->purchase_order_code)) {
            $purchaseOrder = PurchaseOrder::with('supplier')
                ->where('code', $batch->purchase_order_code)
                ->first();
        }

        $originProductionOrder = $batch->productionOrder;
        $rawMaterialsConsumed = [];
        if ($originProductionOrder) {
            foreach ($originProductionOrder->lotConsumptions as $cons) {
                $rawBatch = $cons->rawBatch;
                $rawMaterialsConsumed[] = [
                    'raw_batch_id' => $cons->raw_batch_id,
                    'batch_code' => $rawBatch?->batch_code,
                    'qr_code_hash' => $rawBatch?->qr_code_hash,
                    'supplier_batch_code' => $rawBatch?->supplier_batch_code,
                    'supplier_name' => $rawBatch?->supplier?->name ?? $rawBatch?->supplier_name,
                    'purchase_order_code' => $rawBatch?->purchase_order_code,
                    'ingredient_id' => $cons->ingredient_id,
                    'sku' => $cons->ingredient?->sku,
                    'ingredient_name' => $cons->ingredient?->name,
                    'unit' => $cons->ingredient?->unit ?? 'kg',
                    'quantity_used' => (float) $cons->quantity_used,
                    'unit_cost' => (float) $cons->unit_cost,
                    'current_stock' => $rawBatch ? (float) $rawBatch->quantity : 0.0,
                    'is_quarantined' => (bool) ($rawBatch?->is_quarantined ?? false),
                ];
            }
        }

        $backward = [
            'supplier' => $batch->supplier ? [
                'id' => $batch->supplier->id,
                'name' => $batch->supplier->name,
                'tax_id' => $batch->supplier->tax_id,
                'sanitary_registry' => $batch->supplier->sanitary_registry,
                'phone' => $batch->supplier->phone,
            ] : [
                'id' => null,
                'name' => $batch->supplier_name,
                'tax_id' => null,
                'sanitary_registry' => null,
                'phone' => null,
            ],
            'supplier_name' => $batch->supplier?->name ?? $batch->supplier_name,
            'supplier_batch_code' => $batch->supplier_batch_code,
            'purchase_order_code' => $batch->purchase_order_code,
            'purchase_order' => $purchaseOrder ? [
                'id' => $purchaseOrder->id,
                'code' => $purchaseOrder->code,
                'invoice_number' => $purchaseOrder->invoice_number,
                'has_invoice_file' => ! empty($purchaseOrder->invoice_file_path),
                'expected_date' => $purchaseOrder->expected_date?->toDateString(),
                'status' => $purchaseOrder->status,
            ] : null,
            'origin_production_order' => $originProductionOrder ? [
                'id' => $originProductionOrder->id,
                'order_code' => $originProductionOrder->order_code,
                'recipe_id' => $originProductionOrder->recipe_id,
                'recipe_name' => $originProductionOrder->recipe?->name,
                'target_quantity' => (float) $originProductionOrder->target_quantity,
                'actual_quantity' => (float) ($originProductionOrder->actual_quantity ?? 0),
                'target_unit' => $originProductionOrder->target_unit,
                'real_unit_cost' => (float) ($originProductionOrder->real_unit_cost ?? 0),
                'supervisor_name' => $originProductionOrder->supervisor?->name,
                'started_at' => $originProductionOrder->started_at?->toIso8601String(),
                'completed_at' => $originProductionOrder->completed_at?->toIso8601String(),
            ] : null,
            'raw_materials_consumed' => $rawMaterialsConsumed,
        ];

        // 2. Transformación Interna: OPs donde se consumió este lote (y derivados multinivel)
        $descendantData = $this->collectDerivedProductionGraph($batch->id);
        $internal = [
            'production_orders' => $descendantData['production_orders'],
            'derived_batches' => $descendantData['derived_batches'],
        ];

        // 3. Hacia adelante: OrderItemLot -> Order -> Client (sobre este lote y derivados)
        $allBatchIds = array_values(array_unique(array_merge([$batch->id], $descendantData['derived_batch_ids'])));
        $forwardData = $this->collectForwardDispatches($allBatchIds);

        return [
            'batch' => [
                'id' => $batch->id,
                'batch_code' => $batch->batch_code,
                'qr_code_hash' => $batch->qr_code_hash,
                'ingredient_id' => $batch->ingredient_id,
                'sku' => $batch->ingredient?->sku,
                'ingredient_name' => $batch->ingredient?->name,
                'item_type' => $batch->ingredient?->item_type,
                'unit' => $batch->ingredient?->unit ?? 'kg',
                'storage_zone' => $batch->storage_zone,
                'quantity' => (float) $batch->quantity,
                'initial_quantity' => (float) $batch->initial_quantity,
                'unit_cost' => (float) $batch->unit_cost,
                'expiration_date' => $batch->expiration_date?->toDateString(),
                'received_at' => $batch->received_at?->toIso8601String(),
                'status' => Batch::fefoStatusFor($batch->expiration_date),
                'is_quarantined' => (bool) $batch->is_quarantined,
                'quarantine_reason' => $batch->quarantine_reason,
                'quality_status' => $batch->quality_status,
            ],
            'backward' => $backward,
            'internal' => $internal,
            'forward' => [
                'dispatches' => $forwardData['dispatches'],
                'affected_clients' => $forwardData['affected_clients'],
            ],
            'summary' => [
                'derived_batches_count' => count($descendantData['derived_batches']),
                'derived_stock_in_warehouse' => round(collect($descendantData['derived_batches'])->sum('quantity'), 4),
                'dispatches_count' => count($forwardData['dispatches']),
                'affected_clients_count' => count($forwardData['affected_clients']),
            ],
        ];
    }

    /**
     * Ejecuta retiro sanitario (Recall) transaccional bloqueando en cuarentena el lote y derivados PT con stock.
     */
    public function executeRecall(int $batchId, string $reason, ?int $userId = null): array
    {
        return DB::transaction(function () use ($batchId, $reason, $userId) {
            $rootBatch = Batch::with('ingredient')->lockForUpdate()->findOrFail($batchId);

            $descendantData = $this->collectDerivedProductionGraph($rootBatch->id);
            $derivedBatchIds = $descendantData['derived_batch_ids'];
            $allBatchIds = array_values(array_unique(array_merge([$rootBatch->id], $derivedBatchIds)));

            $lockedBatches = Batch::with('ingredient')
                ->whereIn('id', $allBatchIds)
                ->lockForUpdate()
                ->get();

            $quarantineTag = "RECALL SANITARIO ({$rootBatch->batch_code}): {$reason}";
            $quarantinedBatches = [];

            foreach ($lockedBatches as $b) {
                $isRoot = $b->id === $rootBatch->id;
                $hasStock = (float) $b->quantity > 0;

                if ($isRoot || $hasStock) {
                    $b->is_quarantined = true;
                    $b->quarantine_reason = $quarantineTag;
                    $b->quality_status = 'rejected';
                    $b->save();

                    $quarantinedBatches[] = [
                        'id' => $b->id,
                        'batch_code' => $b->batch_code,
                        'ingredient_name' => $b->ingredient?->name,
                        'sku' => $b->ingredient?->sku,
                        'unit' => $b->ingredient?->unit ?? 'kg',
                        'quantity_blocked' => (float) $b->quantity,
                        'storage_zone' => $b->storage_zone,
                        'is_root' => $isRoot,
                    ];
                }
            }

            $forwardData = $this->collectForwardDispatches($allBatchIds);
            $affectedClients = $forwardData['affected_clients'];

            $alert = SystemAlert::create([
                'type' => 'SANITARY_RECALL',
                'category' => 'CALIDAD & SANITARIA',
                'severity' => 'EMERGENCY',
                'title' => "Retiro Sanitario (Recall): Lote {$rootBatch->batch_code}",
                'message' => sprintf(
                    'Motivo: %s. Se bloquearon %d lote(s) en cuarentena y se identificaron %d cliente(s) B2B con despachos vinculados.',
                    $reason,
                    count($quarantinedBatches),
                    count($affectedClients)
                ),
                'affected_entity' => trim($rootBatch->batch_code . ' · ' . ($rootBatch->ingredient?->name ?? '')),
                'is_dismissed' => false,
            ]);

            return [
                'success' => true,
                'message' => "Retiro sanitario ejecutado sobre {$rootBatch->batch_code}: "
                    . count($quarantinedBatches) . ' lote(s) puestos en cuarentena y '
                    . count($affectedClients) . ' cliente(s) identificados para retiro.',
                'recalled_batch' => [
                    'id' => $rootBatch->id,
                    'batch_code' => $rootBatch->batch_code,
                    'ingredient_name' => $rootBatch->ingredient?->name,
                    'is_quarantined' => true,
                    'quarantine_reason' => $quarantineTag,
                ],
                'quarantined_batches' => $quarantinedBatches,
                'affected_clients' => $affectedClients,
                'dispatches' => $forwardData['dispatches'],
                'alert' => $alert,
                'executed_by' => $userId,
            ];
        });
    }

    private function collectDerivedProductionGraph(int $rootBatchId): array
    {
        $visitedBatches = [$rootBatchId => true];
        $frontier = [$rootBatchId];
        $productionOrders = [];
        $derivedBatches = [];
        $derivedBatchIds = [];
        $seenOrderIds = [];

        while (! empty($frontier)) {
            $consumptions = ProductionLotConsumption::with([
                'productionOrder.recipe',
                'productionOrder.supervisor',
                'productionOrder.outputBatch.ingredient',
                'rawBatch',
            ])
                ->whereIn('raw_batch_id', $frontier)
                ->get();

            $nextFrontier = [];

            foreach ($consumptions as $cons) {
                $po = $cons->productionOrder;
                if (! $po) {
                    continue;
                }

                $outBatch = $po->outputBatch;

                if (! isset($seenOrderIds[$po->id])) {
                    $seenOrderIds[$po->id] = true;
                    $productionOrders[] = [
                        'id' => $po->id,
                        'order_code' => $po->order_code,
                        'recipe_id' => $po->recipe_id,
                        'recipe_name' => $po->recipe?->name,
                        'status' => $po->status,
                        'target_quantity' => (float) $po->target_quantity,
                        'actual_quantity' => (float) ($po->actual_quantity ?? 0),
                        'target_unit' => $po->target_unit,
                        'quantity_used' => (float) $cons->quantity_used,
                        'source_batch_code' => $cons->rawBatch?->batch_code,
                        'supervisor_name' => $po->supervisor?->name,
                        'started_at' => $po->started_at?->toIso8601String(),
                        'completed_at' => $po->completed_at?->toIso8601String(),
                        'output_batch' => $outBatch ? [
                            'id' => $outBatch->id,
                            'batch_code' => $outBatch->batch_code,
                            'qr_code_hash' => $outBatch->qr_code_hash,
                            'ingredient_name' => $outBatch->ingredient?->name,
                            'sku' => $outBatch->ingredient?->sku,
                            'unit' => $outBatch->ingredient?->unit ?? 'kg',
                            'quantity' => (float) $outBatch->quantity,
                            'initial_quantity' => (float) $outBatch->initial_quantity,
                            'storage_zone' => $outBatch->storage_zone,
                            'expiration_date' => $outBatch->expiration_date?->toDateString(),
                            'is_quarantined' => (bool) $outBatch->is_quarantined,
                            'quarantine_reason' => $outBatch->quarantine_reason,
                        ] : null,
                    ];
                }

                if ($outBatch && ! isset($visitedBatches[$outBatch->id])) {
                    $visitedBatches[$outBatch->id] = true;
                    $nextFrontier[] = $outBatch->id;
                    $derivedBatchIds[] = $outBatch->id;
                    $derivedBatches[$outBatch->id] = [
                        'id' => $outBatch->id,
                        'batch_code' => $outBatch->batch_code,
                        'qr_code_hash' => $outBatch->qr_code_hash,
                        'ingredient_id' => $outBatch->ingredient_id,
                        'ingredient_name' => $outBatch->ingredient?->name,
                        'sku' => $outBatch->ingredient?->sku,
                        'unit' => $outBatch->ingredient?->unit ?? 'kg',
                        'quantity' => (float) $outBatch->quantity,
                        'initial_quantity' => (float) $outBatch->initial_quantity,
                        'storage_zone' => $outBatch->storage_zone,
                        'expiration_date' => $outBatch->expiration_date?->toDateString(),
                        'is_quarantined' => (bool) $outBatch->is_quarantined,
                        'quarantine_reason' => $outBatch->quarantine_reason,
                        'production_order_code' => $po->order_code,
                    ];
                }
            }

            $frontier = $nextFrontier;
        }

        return [
            'production_orders' => $productionOrders,
            'derived_batches' => array_values($derivedBatches),
            'derived_batch_ids' => $derivedBatchIds,
        ];
    }

    private function collectForwardDispatches(array $batchIds): array
    {
        if (empty($batchIds)) {
            return ['dispatches' => [], 'affected_clients' => []];
        }

        $lots = OrderItemLot::with([
            'batch.ingredient',
            'orderItem.ingredient',
            'orderItem.order.client',
            'orderItem.order.route',
        ])
            ->whereIn('batch_id', $batchIds)
            ->orderByDesc('id')
            ->get();

        $dispatches = [];
        $clientsMap = [];

        foreach ($lots as $lot) {
            $item = $lot->orderItem;
            $order = $item?->order;
            if (! $item || ! $order) {
                continue;
            }

            $client = $order->client;
            $batch = $lot->batch;
            $ingredient = $batch?->ingredient ?? $item->ingredient;

            $dispatches[] = [
                'id' => $lot->id,
                'order_id' => $order->id,
                'order_code' => 'PED-' . $order->id,
                'order_status' => $order->status,
                'delivery_zone' => $order->delivery_zone,
                'destination' => $order->destination,
                'route_code' => $order->route?->route_code,
                'dispatched_at' => $lot->created_at?->toIso8601String(),
                'batch_id' => $lot->batch_id,
                'batch_code' => $batch?->batch_code,
                'ingredient_id' => $ingredient?->id,
                'product_name' => $ingredient?->name,
                'sku' => $ingredient?->sku,
                'unit' => $ingredient?->unit ?? 'unid',
                'quantity_dispatched' => (float) $lot->quantity_dispatched,
                'unit_cost' => (float) $lot->unit_cost,
                'client_id' => $client?->id,
                'client_name' => $client?->business_name ?? $order->client_name,
                'client_tax_id' => $client?->tax_id,
                'client_phone_whatsapp' => $client?->phone_whatsapp,
                'client_email' => $client?->email,
            ];

            $clientKey = $client ? 'c-' . $client->id : 'n-' . mb_strtolower((string) $order->client_name, 'UTF-8');
            if (! isset($clientsMap[$clientKey])) {
                $clientsMap[$clientKey] = [
                    'client_id' => $client?->id,
                    'business_name' => $client?->business_name ?? ($order->client_name ?: 'Cliente B2B'),
                    'tax_id' => $client?->tax_id,
                    'delivery_zone' => $client?->delivery_zone ?? $order->delivery_zone,
                    'address' => $client?->address ?? $order->destination,
                    'phone_whatsapp' => $client?->phone_whatsapp,
                    'email' => $client?->email,
                    'total_quantity_received' => 0.0,
                    'orders' => [],
                ];
            }

            $qty = (float) $lot->quantity_dispatched;
            $clientsMap[$clientKey]['total_quantity_received'] = round(
                $clientsMap[$clientKey]['total_quantity_received'] + $qty,
                4
            );

            $orderId = $order->id;
            if (! isset($clientsMap[$clientKey]['orders'][$orderId])) {
                $clientsMap[$clientKey]['orders'][$orderId] = [
                    'order_id' => $order->id,
                    'order_code' => 'PED-' . $order->id,
                    'status' => $order->status,
                    'created_at' => $order->created_at?->toIso8601String(),
                    'route_code' => $order->route?->route_code,
                    'quantity_dispatched' => 0.0,
                    'batches' => [],
                ];
            }

            $clientsMap[$clientKey]['orders'][$orderId]['quantity_dispatched'] = round(
                $clientsMap[$clientKey]['orders'][$orderId]['quantity_dispatched'] + $qty,
                4
            );
            $clientsMap[$clientKey]['orders'][$orderId]['batches'][] = [
                'batch_id' => $lot->batch_id,
                'batch_code' => $batch?->batch_code,
                'product_name' => $ingredient?->name,
                'quantity' => $qty,
                'unit' => $ingredient?->unit ?? 'unid',
            ];
        }

        $affectedClients = array_values(array_map(function ($c) {
            $c['orders'] = array_values($c['orders']);
            return $c;
        }, $clientsMap));

        return [
            'dispatches' => $dispatches,
            'affected_clients' => $affectedClients,
        ];
    }
}
