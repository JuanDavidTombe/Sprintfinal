<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductionLotConsumption extends Model
{
    use HasFactory;

    protected $table = 'production_lot_consumptions';

    protected $fillable = [
        'production_order_id',
        'raw_batch_id',
        'ingredient_id',
        'quantity_used',
        'unit_cost',
    ];

    protected $casts = [
        'quantity_used' => 'decimal:4',
        'unit_cost' => 'decimal:2',
    ];

    public function productionOrder()
    {
        return $this->belongsTo(ProductionOrder::class);
    }

    public function rawBatch()
    {
        return $this->belongsTo(Batch::class, 'raw_batch_id');
    }

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }
}
