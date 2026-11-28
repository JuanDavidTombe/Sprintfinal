<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Client extends Model
{
    use HasFactory, SoftDeletes;

    public const ZONES = ['Norte', 'Sur', 'Oriente', 'Occidente', 'Centro'];

    public const TYPES = ['restaurant', 'cooperative', 'wholesaler', 'supermarket', 'other'];

    protected $fillable = [
        'business_name',
        'tax_id',
        'client_type',
        'delivery_zone',
        'address',
        'phone_whatsapp',
        'email',
        'credit_limit',
        'credit_days',
        'is_active',
    ];

    protected $casts = [
        'credit_limit' => 'decimal:2',
        'credit_days' => 'integer',
        'is_active' => 'boolean',
    ];

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
