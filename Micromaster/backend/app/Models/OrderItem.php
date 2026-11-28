<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'ingredient_id',
        'quantity_ordered',
        'quantity_dispatched',
        'quantity_delivered',
        'unit_price',
        'unit_cost_snapshot',
        'subtotal',
    ];

    protected $casts = [
        'quantity_ordered' => 'decimal:4',
        'quantity_dispatched' => 'decimal:4',
        'quantity_delivered' => 'decimal:4',
        'unit_price' => 'decimal:2',
        'unit_cost_snapshot' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }

    public function lots()
    {
        return $this->hasMany(OrderItemLot::class);
    }

    public function returns()
    {
        return $this->hasMany(DeliveryReturn::class);
    }
}
