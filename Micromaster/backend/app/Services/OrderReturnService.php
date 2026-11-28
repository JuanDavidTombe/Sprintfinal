<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\DeliveryReturn;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;

class OrderReturnService
{
    /**
     * Aplica devolución parcial o rechazo total sobre un pedido ya bloqueado dentro de DB::transaction().
     *
     * @return array{returns: array<int, DeliveryReturn>, message: string}|JsonResponse
     */
    public static function apply(Order $order, array $data, ?int $userId): array|JsonResponse
    {
        $order->loadMissing(['items.ingredient', 'items.lots.batch', 'returns']);

        $returnType = $data['return_type'] ?? 'partial';
        $globalReason = trim((string) ($data['reason'] ?? 'Devolución en ruta'));
        $globalDisposition = $data['disposition'] ?? DeliveryReturn::DISPOSITION_QUARANTINE;
        $requestedItems = $data['items'] ?? [];

        if ($returnType === 'full_reject' && empty($requestedItems)) {
            $requestedItems = $order->items->map(function (OrderItem $item) {
                $base = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                $prevReturned = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
                $remaining = round(max(0, $base - $prevReturned), 4);

                return [
                    'order_item_id' => $item->id,
                    'quantity_returned' => $remaining,
                ];
            })->filter(fn ($i) => $i['quantity_returned'] > 0)->values()->all();
        }

        if ($order->items->isNotEmpty() && empty($requestedItems)) {
            return response()->json([
                'message' => 'Especifica los ítems y cantidades a devolver, o indica rechazo total (full_reject).',
            ], 422);
        }

        $createdReturns = [];

        if ($order->items->isEmpty() && $returnType === 'full_reject') {
            $ret = DeliveryReturn::create([
                'order_id' => $order->id,
                'order_item_id' => null,
                'batch_id' => null,
                'quantity_returned' => 1,
                'reason' => $globalReason,
                'disposition' => $globalDisposition,
                'refund_amount' => (float) $order->amount,
                'recorded_by' => $userId,
            ]);
            $createdReturns[] = $ret;

            $order->amount = 0.00;
            $order->status = 'cancelled';
            if (in_array($order->payment_status, ['confirmed', 'completed'], true)) {
                $order->payment_status = 'refunded';
            }
            $order->save();

            return [
                'returns' => $createdReturns,
                'message' => "Rechazo total registrado para el pedido #PED-{$order->id}.",
            ];
        }

        $itemsById = $order->items->keyBy('id');

        foreach ($requestedItems as $reqItem) {
            $orderItem = $itemsById->get((int) $reqItem['order_item_id']);
            if (! $orderItem) {
                return response()->json([
                    'message' => "El ítem #{$reqItem['order_item_id']} no pertenece al pedido #PED-{$order->id}.",
                ], 422);
            }

            $qtyReturned = round((float) $reqItem['quantity_returned'], 4);
            $baseQty = (float) ($orderItem->quantity_dispatched > 0 ? $orderItem->quantity_dispatched : $orderItem->quantity_ordered);
            $prevReturned = (float) DeliveryReturn::where('order_item_id', $orderItem->id)->sum('quantity_returned');
            $maxReturnable = round(max(0, $baseQty - $prevReturned), 4);

            if ($qtyReturned > $maxReturnable + 0.00001) {
                $name = $orderItem->ingredient?->name ?? "Ítem #{$orderItem->id}";
                return response()->json([
                    'message' => "Cantidad devuelta ({$qtyReturned}) excede lo pendiente retornable ({$maxReturnable}) para «{$name}».",
                ], 422);
            }

            $disposition = $reqItem['disposition'] ?? $globalDisposition;
            $itemReason = trim((string) ($reqItem['reason'] ?? $globalReason));

            $sourceBatch = null;
            if (! empty($reqItem['batch_id'])) {
                $sourceBatch = Batch::find((int) $reqItem['batch_id']);
            }
            if (! $sourceBatch) {
                $sourceBatch = $orderItem->lots->first()?->batch;
            }

            $refundAmount = round($qtyReturned * (float) $orderItem->unit_price, 2);
            $recordedBatchId = $sourceBatch?->id;

            if (in_array($disposition, [DeliveryReturn::DISPOSITION_QUARANTINE, DeliveryReturn::DISPOSITION_RESTOCK], true)) {
                $expDate = $sourceBatch?->expiration_date ?? now()->addDays(7);
                $isQuarantined = $disposition === DeliveryReturn::DISPOSITION_QUARANTINE;

                $reentryBatch = Batch::create([
                    'ingredient_id' => $orderItem->ingredient_id,
                    'supplier_id' => $sourceBatch?->supplier_id,
                    'batch_code' => 'DEV-' . ($sourceBatch?->batch_code ?? ('SKU-' . $orderItem->ingredient_id)) . '-O' . $order->id . '-' . strtoupper(substr(uniqid(), -4)),
                    'supplier_name' => $sourceBatch?->supplier_name ?? ('Devolución ' . ($order->client_name ?: 'B2B')),
                    'storage_zone' => $isQuarantined ? 'Cuarentena Devoluciones' : ($sourceBatch?->storage_zone ?? 'A-01'),
                    'qr_code_hash' => 'QR-RET-' . strtoupper(substr(md5(uniqid((string) $order->id, true)), 0, 8)),
                    'quantity' => $qtyReturned,
                    'initial_quantity' => $qtyReturned,
                    'unit_cost' => (float) ($sourceBatch?->unit_cost ?? ($orderItem->unit_cost_snapshot ?: $orderItem->ingredient?->cost_per_unit ?? 0)),
                    'expiration_date' => $expDate,
                    'status' => Batch::fefoStatusFor($expDate),
                    'is_quarantined' => $isQuarantined,
                    'quarantine_reason' => $isQuarantined ? "Devolución Pedido #PED-{$order->id}: {$itemReason}" : null,
                    'quality_status' => $isQuarantined ? 'quarantined' : 'approved',
                    'received_at' => now(),
                ]);

                InventoryMovementService::record(
                    $reentryBatch,
                    'return',
                    $qtyReturned,
                    'OrderReturn',
                    $order->id,
                    "Devolución ({$disposition}) pedido #PED-{$order->id}: {$itemReason}",
                    $userId
                );

                $recordedBatchId = $reentryBatch->id;
            } else {
                // Disposición waste: registrar merma en Kardex sobre lote origen (si existe)
                $wasteBatch = $sourceBatch ?: Batch::where('ingredient_id', $orderItem->ingredient_id)->orderByDesc('id')->first();
                if ($wasteBatch) {
                    InventoryMovementService::record(
                        $wasteBatch,
                        'waste',
                        $qtyReturned,
                        'OrderReturn',
                        $order->id,
                        "Merma por devolución en ruta pedido #PED-{$order->id}: {$itemReason}",
                        $userId
                    );
                }
            }

            $ret = DeliveryReturn::create([
                'order_id' => $order->id,
                'order_item_id' => $orderItem->id,
                'batch_id' => $recordedBatchId,
                'quantity_returned' => $qtyReturned,
                'reason' => $itemReason,
                'disposition' => $disposition,
                'refund_amount' => $refundAmount,
                'recorded_by' => $userId,
            ]);
            $createdReturns[] = $ret;
        }

        // Recalcular quantity_delivered y subtotal de todos los ítems del pedido
        foreach ($order->items as $item) {
            $baseQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
            $returnedForThisItem = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
            $deliveredQty = round(max(0, $baseQty - $returnedForThisItem), 4);
            $item->quantity_delivered = $deliveredQty;
            $item->subtotal = round($deliveredQty * (float) $item->unit_price, 2);
            $item->save();
        }

        $newOrderAmount = round((float) $order->items()->sum('subtotal'), 2);
        $totalDeliveredUnits = (float) $order->items()->sum('quantity_delivered');

        $order->amount = $newOrderAmount;

        if ($returnType === 'full_reject' || $totalDeliveredUnits <= 0.00001) {
            $order->status = 'cancelled';
            if (in_array($order->payment_status, ['confirmed', 'completed'], true)) {
                $order->payment_status = 'refunded';
            }
        } else {
            $order->status = 'delivered';
            if ($order->payment_status === 'pending' && $order->payment_method !== 'credit') {
                $order->payment_status = 'completed';
            }
        }
        $order->save();

        return [
            'returns' => $createdReturns,
            'message' => $order->status === 'cancelled'
                ? "Rechazo total procesado para #PED-{$order->id}. Inventario reingresado y monto ajustado a $0."
                : "Devolución parcial registrada en #PED-{$order->id}. Nuevo total facturable: $" . number_format($newOrderAmount, 0, ',', '.') . ' COP.',
        ];
    }
}
