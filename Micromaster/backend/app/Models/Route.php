<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Route extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_COMPLETED = 'completed';

    // Llenado de CRUDs: campos permitidos para crear y actualizar rutas de despacho en la tabla routes
    protected $fillable = [
        'driver_id',
        'destination',
        'delivery_zone',
        'origin_label',
        'origin_lat',
        'origin_lng',
        'route_code',
        'status',
        'scheduled_date',
        'closed_at',
        'distance_km',
        'duration_min',
    ];

    // Relaciones del modelo: una ruta pertenece a un conductor (User) y agrupa muchos pedidos (Order)
    public function driver()
    {
        return $this->belongsTo(User::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function incidents()
    {
        return $this->hasMany(DeliveryIncident::class);
    }

    protected $casts = [
        'scheduled_date' => 'date',
        'closed_at' => 'datetime',
        'origin_lat' => 'decimal:8',
        'origin_lng' => 'decimal:8',
        'distance_km' => 'decimal:2',
        'duration_min' => 'decimal:2',
    ];

    public function stops(): array
    {
        $orders = $this->relationLoaded('orders') ? $this->orders : $this->orders()->get();

        return $orders
            ->sortBy('id')
            ->values()
            ->map(function ($o) {
                $stop = [
                    'order_id' => $o->id,
                    'client_id' => $o->client_id,
                    'client_name' => $o->client_name,
                    'destination' => $o->destination,
                    'delivery_zone' => $o->delivery_zone ?: ($this->delivery_zone ?: 'Centro'),
                    'latitude' => $o->latitude !== null ? (float) $o->latitude : null,
                    'longitude' => $o->longitude !== null ? (float) $o->longitude : null,
                    'status' => $o->status,
                    'payment_method' => $o->payment_method,
                    'payment_status' => $o->payment_status,
                    'amount' => (float) $o->amount,
                ];

                if ($o->relationLoaded('items')) {
                    $stop['items'] = $o->items->map(fn ($item) => [
                        'id' => $item->id,
                        'ingredient_id' => $item->ingredient_id,
                        'ingredient_name' => $item->ingredient?->name,
                        'sku' => $item->ingredient?->sku,
                        'unit' => $item->ingredient?->unit,
                        'quantity_ordered' => (float) $item->quantity_ordered,
                        'quantity_dispatched' => (float) $item->quantity_dispatched,
                        'quantity_delivered' => (float) $item->quantity_delivered,
                        'unit_price' => (float) $item->unit_price,
                        'unit_cost_snapshot' => (float) $item->unit_cost_snapshot,
                        'subtotal' => (float) $item->subtotal,
                    ])->values()->all();
                }

                if ($o->relationLoaded('returns')) {
                    $stop['returns'] = $o->returns->map(fn ($ret) => [
                        'id' => $ret->id,
                        'order_item_id' => $ret->order_item_id,
                        'batch_id' => $ret->batch_id,
                        'quantity_returned' => (float) $ret->quantity_returned,
                        'reason' => $ret->reason,
                        'disposition' => $ret->disposition,
                        'refund_amount' => (float) $ret->refund_amount,
                        'created_at' => $ret->created_at?->toIso8601String(),
                    ])->values()->all();
                }

                return $stop;
            })
            ->values()
            ->all();
    }

    public function getProgressAttribute(): float
    {
        $total = $this->orders_count ?? $this->orders()->count();

        if ($total === 0) {
            return 0.0;
        }

        $done = $this->orders()->where('status', 'delivered')->count();

        return round(($done / $total) * 100, 1);
    }

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_PENDING => 'Pendiente',
            self::STATUS_IN_PROGRESS => 'En Curso',
            self::STATUS_COMPLETED => 'Completada',
            default => ucfirst((string) $this->status),
        };
    }
}
