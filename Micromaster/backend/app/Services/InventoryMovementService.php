<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\InventoryMovement;

class InventoryMovementService
{
    /**
     * Registra un movimiento inmutable en el Kardex real de inventario.
     */
    public static function record(
        Batch $batch,
        string $type,
        float $quantity,
        ?string $refType = null,
        ?int $refId = null,
        ?string $notes = null,
        ?int $userId = null
    ): InventoryMovement {
        $qty = round(abs($quantity), 4);
        $unitCost = (float) $batch->unit_cost;
        $totalCost = round($qty * $unitCost, 2);

        return InventoryMovement::create([
            'batch_id' => $batch->id,
            'ingredient_id' => $batch->ingredient_id,
            'type' => $type,
            'quantity' => $qty,
            'unit_cost' => $unitCost,
            'total_cost' => $totalCost,
            'reference_type' => $refType,
            'reference_id' => $refId,
            'user_id' => $userId ?? auth()->id(),
            'notes' => $notes,
            'occurred_at' => now(),
        ]);
    }
}
