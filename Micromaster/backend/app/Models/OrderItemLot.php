<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderItemLot extends Model
{
    use HasFactory;

    protected $table = 'order_item_lots';

    protected $fillable = [
        'order_item_id',
        'batch_id',
        'quantity_dispatched',
        'unit_cost',
    ];

    protected $casts = [
        'quantity_dispatched' => 'decimal:4',
        'unit_cost' => 'decimal:2',
    ];

    public function orderItem()
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function batch()
    {
        return $this->belongsTo(Batch::class);
    }
}
