<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Ingredient extends Model
{
    use HasFactory, SoftDeletes;

    // Llenado de CRUDs: campos permitidos para crear y actualizar insumos en la tabla ingredients
    protected $fillable = [
        'sku',
        'name',
        'item_type',
        'unit',
        'measurement_mode',
        'cost_per_unit',
        'min_stock',
        'is_variable_weight',
        'allergens',
        'storage_conditions',
        'technical_specs',
    ];

    // Relaciones del modelo (hasMany): un insumo tiene muchos lotes en bodega y participa en varias recetas
    public function batches()
    {
        return $this->hasMany(Batch::class);
    }

    public function recipeIngredients()
    {
        return $this->hasMany(RecipeIngredient::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    protected $casts = [
        'cost_per_unit' => 'decimal:2',
        'min_stock' => 'decimal:4',
        'is_variable_weight' => 'boolean',
    ];
}
