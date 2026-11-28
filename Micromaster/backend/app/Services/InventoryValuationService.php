<?php

namespace App\Services;

use App\Models\Batch;
use Illuminate\Support\Facades\DB;

class InventoryValuationService
{
    /**
     * Calcula la valorización oficial del inventario separando apto/disponible y bloqueado/cuarentena.
     */
    public static function getValuation(): array
    {
        $today = now()->toDateString();

        // Stock disponible: No en cuarentena, no vencido, cantidad > 0
        $availableQuery = Batch::query()
            ->join('ingredients', 'batches.ingredient_id', '=', 'ingredients.id')
            ->where('batches.is_quarantined', false)
            ->whereDate('batches.expiration_date', '>=', $today)
            ->where('batches.quantity', '>', 0);

        $availableKg = (float) (clone $availableQuery)->sum('batches.quantity');
        $availableVal = (float) (clone $availableQuery)
            ->sum(DB::raw('batches.quantity * COALESCE(batches.unit_cost, ingredients.cost_per_unit)'));

        // Stock bloqueado/cuarentena/vencido con cantidad > 0
        $quarantinedQuery = Batch::query()
            ->join('ingredients', 'batches.ingredient_id', '=', 'ingredients.id')
            ->where('batches.quantity', '>', 0)
            ->where(function ($q) use ($today) {
                $q->where('batches.is_quarantined', true)
                  ->orWhereDate('batches.expiration_date', '<', $today);
            });

        $quarantinedKg = (float) (clone $quarantinedQuery)->sum('batches.quantity');
        $quarantinedVal = (float) (clone $quarantinedQuery)
            ->sum(DB::raw('batches.quantity * COALESCE(batches.unit_cost, ingredients.cost_per_unit)'));

        $unitBreakdown = (clone $availableQuery)
            ->selectRaw("LOWER(TRIM(COALESCE(ingredients.unit, 'unid'))) as unit_key, SUM(batches.quantity) as total_qty, COUNT(batches.id) as batches_count")
            ->groupBy('unit_key')
            ->orderBy('unit_key')
            ->get()
            ->map(fn ($row) => [
                'unit' => $row->unit_key,
                'quantity' => round((float) $row->total_qty, 2),
                'batches' => (int) $row->batches_count,
            ])
            ->values()
            ->all();

        return [
            'available_kg' => round($availableKg, 4),
            'available_value' => round($availableVal, 2),
            'quarantined_kg' => round($quarantinedKg, 4),
            'quarantined_value' => round($quarantinedVal, 2),
            'total_kg' => round($availableKg + $quarantinedKg, 4),
            'total_value' => round($availableVal + $quarantinedVal, 2),
            'unit_breakdown' => $unitBreakdown,
        ];
    }
}
