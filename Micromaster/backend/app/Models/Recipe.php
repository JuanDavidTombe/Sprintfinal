<?php

namespace App\Models;

use App\Services\UnitConversionService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Validation\ValidationException;

class Recipe extends Model
{
    use HasFactory, SoftDeletes;

    // Llenado de CRUDs: campos permitidos para crear y actualizar recetas en la tabla recipes
    protected $fillable = [
        'name',
        'waste_percentage',
        'base_yield_kg',
        'shelf_life_days',
        'waste_tolerance_pct',
        'output_ingredient_id',
    ];

    // Relaciones del modelo (belongsToMany): una receta tiene varios insumos asociados en la tabla pivote recipe_ingredient
    public function ingredients()
    {
        return $this->belongsToMany(Ingredient::class, 'recipe_ingredient')
            ->withPivot('quantity', 'unit', 'unit_cost')
            ->withTimestamps();
    }

    public function outputIngredient()
    {
        return $this->belongsTo(Ingredient::class, 'output_ingredient_id');
    }

    protected $casts = [
        'waste_percentage' => 'decimal:2',
        'base_yield_kg' => 'decimal:4',
        'shelf_life_days' => 'integer',
        'waste_tolerance_pct' => 'decimal:2',
    ];

    protected $appends = ['total_cost'];

    public function getTotalCostAttribute(): float
    {
        $total = $this->ingredients->sum(function ($ingredient) {
            $qty = (float) $ingredient->pivot->quantity;
            $fromUnit = $ingredient->pivot->unit ?: $ingredient->unit;
            try {
                $qtyInBase = UnitConversionService::convert($qty, (string) $fromUnit, (string) $ingredient->unit);
            } catch (ValidationException $e) {
                $qtyInBase = $qty;
            }

            return $qtyInBase * (float) $ingredient->pivot->unit_cost;
        });

        return round($total * (1 + ((float) $this->waste_percentage / 100)), 2);
    }

    public function getCostPerKgAttribute(float $quantityKg): float
    {
        if ($quantityKg <= 0) {
            return 0;
        }

        return $this->totalCost / $quantityKg;
    }

    public function getStockCheckAttribute(): array
    {
        $today = now()->toDateString();

        $items = $this->ingredients->map(function ($ingredient) use ($today) {
            $pivotQty = (float) $ingredient->pivot->quantity;
            $fromUnit = $ingredient->pivot->unit ?: $ingredient->unit;

            try {
                $required = UnitConversionService::convert($pivotQty, (string) $fromUnit, (string) $ingredient->unit);
            } catch (ValidationException $e) {
                $required = $pivotQty;
            }

            $available = (float) Batch::where('ingredient_id', $ingredient->id)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->sum('quantity');

            $diff = round($available - $required, 4);

            return [
                'ingredient_id' => $ingredient->id,
                'name' => $ingredient->name,
                'unit' => $ingredient->unit,
                'required' => $required,
                'available' => round($available, 4),
                'difference' => $diff,
                'enough' => $diff >= 0,
                'missing_quantity' => $diff < 0 ? round(abs($diff), 4) : 0.0,
            ];
        })->values();

        $missing = $items->filter(fn ($i) => ! $i['enough'])->values();
        $sufficient = $missing->isEmpty();

        return [
            'sufficient' => $sufficient,
            'status' => $sufficient ? 'sufficient' : 'insufficient',
            'label' => $sufficient ? 'Insumos Suficientes' : 'Insumos Insuficientes',
            'items' => $items->all(),
            'missing' => $missing->all(),
        ];
    }
}
