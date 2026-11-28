<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DeliveryReturn extends Model
{
    use HasFactory;

    public const DISPOSITION_QUARANTINE = 'quarantine';
    public const DISPOSITION_RESTOCK = 'restock';
    public const DISPOSITION_WASTE = 'waste';

    protected $fillable = [
        'order_id',
        'order_item_id',
        'batch_id',
        'quantity_returned',
        'reason',
        'disposition',
        'refund_amount',
        'recorded_by',
    ];

    protected $casts = [
        'quantity_returned' => 'decimal:4',
        'refund_amount' => 'decimal:2',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function orderItem()
    {
        return $this->belongsTo(OrderItem::class);
    }

    public function batch()
    {
        return $this->belongsTo(Batch::class);
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
