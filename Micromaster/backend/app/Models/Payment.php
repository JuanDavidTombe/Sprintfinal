<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    public const STATUS_RECORDED = 'recorded';
    public const STATUS_VERIFIED = 'verified';
    public const STATUS_VOIDED = 'voided';

    protected $fillable = [
        'order_id',
        'route_id',
        'driver_id',
        'cash_closure_id',
        'method',
        'amount',
        'received_amount',
        'change_due',
        'reference',
        'proof_url',
        'signature_url',
        'client_event_id',
        'status',
        'recorded_by',
        'paid_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'received_amount' => 'decimal:2',
        'change_due' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function route()
    {
        return $this->belongsTo(Route::class);
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function recordedBy()
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    public function cashClosure()
    {
        return $this->belongsTo(CashClosure::class);
    }
}
