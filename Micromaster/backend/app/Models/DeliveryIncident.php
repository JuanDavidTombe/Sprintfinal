<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DeliveryIncident extends Model
{
    public const TYPE_CLIENT_NOT_FOUND = 'CLIENT_NOT_FOUND';
    public const TYPE_VEHICLE_BREAKDOWN = 'VEHICLE_BREAKDOWN';
    public const TYPE_WRONG_ADDRESS = 'WRONG_ADDRESS';
    public const TYPE_SOS_ALERT = 'SOS_ALERT';
    public const TYPE_DAMAGED_GOODS = 'DAMAGED_GOODS';
    public const TYPE_CLIENT_REJECTED = 'CLIENT_REJECTED';
    public const TYPE_OTHER = 'OTHER';

    public const TYPES = [
        self::TYPE_CLIENT_NOT_FOUND,
        self::TYPE_VEHICLE_BREAKDOWN,
        self::TYPE_WRONG_ADDRESS,
        self::TYPE_SOS_ALERT,
        self::TYPE_DAMAGED_GOODS,
        self::TYPE_CLIENT_REJECTED,
        self::TYPE_OTHER,
    ];

    public const STATUS_OPEN = 'OPEN';
    public const STATUS_RESOLVED = 'RESOLVED';

    protected $fillable = [
        'order_id',
        'route_id',
        'driver_id',
        'type',
        'description',
        'status',
        'resolution',
        'latitude',
        'longitude',
        'evidence_photo_url',
        'reported_at',
        'resolved_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'reported_at' => 'datetime',
        'resolved_at' => 'datetime',
    ];

    protected $appends = ['type_label', 'status_label'];

    public function getTypeLabelAttribute(): string
    {
        return match ($this->type) {
            self::TYPE_CLIENT_NOT_FOUND => 'Cliente ausente',
            self::TYPE_VEHICLE_BREAKDOWN => 'Vehículo varado',
            self::TYPE_WRONG_ADDRESS => 'Dirección incorrecta',
            self::TYPE_SOS_ALERT => 'Alerta S.O.S. Emergencia',
            self::TYPE_DAMAGED_GOODS => 'Mercancía averiada',
            self::TYPE_CLIENT_REJECTED => 'Rechazo del cliente',
            self::TYPE_OTHER => 'Otra novedad',
            default => ucfirst(str_replace('_', ' ', (string) $this->type)),
        };
    }

    public function getStatusLabelAttribute(): string
    {
        return $this->status === self::STATUS_RESOLVED ? 'Resuelta' : 'Abierta';
    }

    public function getSeverityAttribute(): string
    {
        return match ($this->type) {
            self::TYPE_SOS_ALERT => 'critical',
            self::TYPE_CLIENT_NOT_FOUND, self::TYPE_CLIENT_REJECTED => 'critical',
            self::TYPE_VEHICLE_BREAKDOWN, self::TYPE_DAMAGED_GOODS => 'warning',
            self::TYPE_WRONG_ADDRESS => 'attention',
            default => 'info',
        };
    }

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

    public function toPanelArray(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'type_label' => $this->type_label,
            'severity' => $this->severity,
            'description' => $this->description,
            'status' => $this->status,
            'status_label' => $this->status_label,
            'resolution' => $this->resolution,
            'latitude' => $this->latitude !== null ? (float) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (float) $this->longitude : null,
            'evidence_photo_url' => $this->evidence_photo_url,
            'reported_at' => $this->reported_at->toIso8601String(),
            'resolved_at' => $this->resolved_at?->toIso8601String(),
            'route_id' => $this->route_id,
            'order_id' => $this->order_id,
            'driver_id' => $this->driver_id,
            'route' => $this->route ? [
                'id' => $this->route->id,
                'route_code' => $this->route->route_code,
                'delivery_zone' => $this->route->delivery_zone,
                'status' => $this->route->status,
            ] : null,
            'order' => $this->order ? [
                'id' => $this->order->id,
                'client_name' => $this->order->client_name,
                'destination' => $this->order->destination,
                'delivery_zone' => $this->order->delivery_zone,
                'amount' => (float) ($this->order->amount ?? 0),
                'payment_method' => $this->order->payment_method,
                'status' => $this->order->status,
                'latitude' => $this->order->latitude !== null ? (float) $this->order->latitude : null,
                'longitude' => $this->order->longitude !== null ? (float) $this->order->longitude : null,
            ] : null,
            'driver' => $this->driver ? $this->driver->toDriverArray() : null,
        ];
    }
}
