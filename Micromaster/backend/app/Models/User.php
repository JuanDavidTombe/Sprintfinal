<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, SoftDeletes;

    const ROLE_ADMINISTRADOR = 'ADMINISTRADOR';
    const ROLE_SUPERVISOR_LOGISTICO = 'SUPERVISOR_LOGISTICO';
    const ROLE_SUPERVISOR_PRODUCCION = 'SUPERVISOR_PRODUCCION';
    const ROLE_CONTADOR = 'CONTADOR';
    const ROLE_OPERARIO_BODEGA = 'OPERARIO_BODEGA';
    const ROLE_TRANSPORTISTA = 'TRANSPORTISTA';

    public const WEB_ROLES = [
        self::ROLE_ADMINISTRADOR,
        self::ROLE_SUPERVISOR_LOGISTICO,
        self::ROLE_SUPERVISOR_PRODUCCION,
        self::ROLE_CONTADOR,
    ];

    public const MOBILE_ONLY_ROLES = [
        self::ROLE_OPERARIO_BODEGA,
        self::ROLE_TRANSPORTISTA,
    ];

    const STATUS_PENDING = 'PENDING';
    const STATUS_ACTIVE = 'ACTIVE';
    const STATUS_REJECTED = 'REJECTED';

    public const REGISTRABLE_ROLES = [
        self::ROLE_SUPERVISOR_LOGISTICO,
        self::ROLE_SUPERVISOR_PRODUCCION,
        self::ROLE_CONTADOR,
        self::ROLE_OPERARIO_BODEGA,
        self::ROLE_TRANSPORTISTA,
    ];

    public const STATUS_LABELS = [
        self::STATUS_PENDING => 'Pendiente de aprobación',
        self::STATUS_ACTIVE => 'Activo',
        self::STATUS_REJECTED => 'Rechazado',
    ];

    public const ROLE_PERMISSIONS = [
        self::ROLE_ADMINISTRADOR => [
            'channel' => 'web',
            'description' => 'Gobierno total de planta, maestros, aprobaciones, switch de emergencia, auditoría, liberación de cuarentena y retiro sanitario (Recall).',
            'modules' => [
                'dashboard',
                'inventory_stock',
                'recipes_production',
                'orders_delivery',
                'reports_simulations',
                'administration',
            ],
            'read_modules' => [],
            'can' => ['create', 'read', 'update', 'delete', 'download'],
            'abilities' => [
                '*',
                'quality.release',
                'quality.recall',
                'admin.users',
                'admin.approvals',
                'admin.company',
                'admin.emergency_revoke',
                'admin.audit_logs',
                'inventory.quarantine',
                'inventory.snapshot',
                'bank.reconcile',
                'cash.close',
                'cash.read',
                'payments.record',
                'driver.deliveries',
            ],
        ],
        self::ROLE_SUPERVISOR_LOGISTICO => [
            'channel' => 'web',
            'description' => 'Compras a proveedores, recepción, cuarentena preventiva, pedidos B2B, consolidación de rutas por zona, picking y devoluciones (sin borrado destructivo ni administración).',
            'modules' => ['inventory_stock', 'orders_delivery'],
            'read_modules' => [],
            'can' => ['create', 'read', 'update'],
            'abilities' => [
                'suppliers.*',
                'purchase_orders.*',
                'inventory.read',
                'inventory.receive',
                'inventory.quarantine',
                'inventory.adjust',
                'clients.create',
                'clients.read',
                'clients.update',
                'orders.create',
                'orders.read',
                'orders.update',
                'orders.consolidate',
                'routes.*',
                'picking.execute',
                'warehouse.picking',
                'warehouse.audit',
                'returns.record',
                'driver.incidents',
                'payments.record',
                'cash.close',
                'cash.read',
                'traceability.read',
            ],
        ],
        self::ROLE_SUPERVISOR_PRODUCCION => [
            'channel' => 'web',
            'description' => 'Catálogo BOM de recetas, inicio de tandas WIP con descuento FEFO, balance de masas al cierre y lectura de inventario y trazabilidad.',
            'modules' => ['recipes_production'],
            'read_modules' => ['inventory_stock'],
            'can' => ['create', 'read', 'update'],
            'abilities' => [
                'recipes.create',
                'recipes.read',
                'recipes.update',
                'recipes.deactivate',
                'production.create',
                'production.read',
                'production.close',
                'inventory.read',
                'traceability.read',
            ],
        ],
        self::ROLE_CONTADOR => [
            'channel' => 'web',
            'description' => 'Reportes financieros, COGS real, cierres contables de inventario, conciliación bancaria, arqueo/cierre de caja por conductor, cartera de clientes y trazabilidad.',
            'modules' => ['reports_simulations'],
            'read_modules' => [],
            'can' => ['read', 'download'],
            'abilities' => [
                'reports.*',
                'inventory.read',
                'inventory.snapshot',
                'bank.reconcile',
                'cash.close',
                'cash.read',
                'clients.read',
                'clients.credit',
                'traceability.read',
            ],
        ],
        self::ROLE_OPERARIO_BODEGA => [
            'channel' => 'mobile',
            'description' => 'Rol exclusivo de aplicación móvil de bodega para alistamiento FEFO y auditoría física de inventario en piso.',
            'modules' => [],
            'read_modules' => [],
            'can' => ['create', 'read', 'update'],
            'abilities' => [
                'warehouse.picking',
                'warehouse.audit',
                'picking.execute',
                'inventory.read',
                'inventory.receive',
            ],
        ],
        self::ROLE_TRANSPORTISTA => [
            'channel' => 'mobile',
            'description' => 'Rol exclusivo de aplicación móvil de ruta para entregas en punto, cobros POD, novedades e incidencias S.O.S.',
            'modules' => ['orders_delivery'],
            'read_modules' => [],
            'can' => ['create', 'read', 'update'],
            'abilities' => [
                'driver.routes',
                'driver.deliveries',
                'driver.incidents',
                'payments.record',
                'returns.record',
            ],
        ],
    ];

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
        'vehicle',
        'photo_url',
        'is_active',
        'identity_document',
        'employee_code',
        'warehouse_site',
        'shift_schedule',
        'supervisor_name',
        'two_factor_enabled',
        'two_factor_method',
        'locale',
        'theme',
        'notify_email',
        'notify_push',
        'notify_sound',
        'status',
        'requested_role',
        'approved_at',
        'approved_by',
        'rejection_reason',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'last_login_at' => 'datetime',
        'approved_at' => 'datetime',
        'two_factor_enabled' => 'boolean',
        'notify_email' => 'boolean',
        'notify_push' => 'boolean',
        'notify_sound' => 'boolean',
    ];

    protected $appends = ['role_label', 'role_permissions', 'status_label'];

    public function getStatusLabelAttribute(): string
    {
        return self::STATUS_LABELS[$this->status] ?? ucfirst((string) $this->status);
    }

    public function isApproved(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function canAccessSystem(): bool
    {
        return $this->isApproved() && (bool) $this->is_active;
    }

    public function isMobileOnly(): bool
    {
        return in_array($this->role, self::MOBILE_ONLY_ROLES, true);
    }

    public function profileArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'identity_document' => $this->identity_document,
            'employee_code' => $this->employee_code,
            'email' => $this->email,
            'phone' => $this->phone,
            'photo_url' => $this->photo_url,
            'role' => $this->role,
            'role_label' => $this->role_label,
            'channel' => $this->role_permissions['channel'] ?? 'web',
            'role_permissions' => $this->role_permissions,
            'abilities' => $this->role_abilities,
            'warehouse_site' => $this->warehouse_site,
            'shift_schedule' => $this->shift_schedule,
            'supervisor_name' => $this->supervisor_name,
            'locale' => $this->locale ?: 'es',
            'theme' => $this->theme ?: 'light',
            'notify_email' => (bool) $this->notify_email,
            'notify_sound' => (bool) $this->notify_sound,
            'is_active' => (bool) $this->is_active,
            'status' => $this->status ?: self::STATUS_ACTIVE,
            'status_label' => $this->status_label,
            'last_login_at' => optional($this->last_login_at)->toIso8601String(),
        ];
    }

    public static function describeDevice(?string $userAgent): string
    {
        $ua = (string) $userAgent;

        $browser = 'Navegador';
        foreach ([
            'Edg' => 'Edge', 'OPR' => 'Opera', 'Chrome' => 'Chrome',
            'Firefox' => 'Firefox', 'Safari' => 'Safari',
        ] as $needle => $name) {
            if (stripos($ua, $needle) !== false) {
                $browser = $name;
                break;
            }
        }

        $platform = 'Otro dispositivo';
        foreach ([
            'Windows' => 'Windows', 'Android' => 'Android', 'iPhone' => 'iPhone',
            'iPad' => 'iPad', 'Mac OS' => 'macOS', 'Linux' => 'Linux',
        ] as $needle => $name) {
            if (stripos($ua, $needle) !== false) {
                $platform = $name;
                break;
            }
        }

        if (stripos($ua, 'Mobile') !== false || stripos($ua, 'Android') !== false) {
            return "{$browser} · {$platform} (App Móvil)";
        }

        return "{$browser} · {$platform} (Navegador Web)";
    }

    public function getRoleLabelAttribute(): string
    {
        return match ($this->role) {
            self::ROLE_ADMINISTRADOR => 'Administrador',
            self::ROLE_SUPERVISOR_LOGISTICO => 'Supervisor Logístico',
            self::ROLE_SUPERVISOR_PRODUCCION => 'Supervisor de Producción',
            self::ROLE_CONTADOR => 'Contador',
            self::ROLE_OPERARIO_BODEGA => 'Operario de Bodega (Móvil)',
            self::ROLE_TRANSPORTISTA => 'Transportista (Móvil)',
            default => ucfirst((string) $this->role),
        };
    }

    public function getRolePermissionsAttribute(): array
    {
        return self::ROLE_PERMISSIONS[$this->role] ?? [
            'channel' => 'web',
            'description' => '',
            'modules' => [],
            'read_modules' => [],
            'can' => [],
            'abilities' => [],
        ];
    }

    public function getRoleAbilitiesAttribute(): array
    {
        return $this->role_permissions['abilities'] ?? [];
    }

    public function hasAbility(string $ability): bool
    {
        $abilities = $this->role_abilities;

        if (in_array('*', $abilities, true) || in_array($ability, $abilities, true)) {
            return true;
        }

        if (str_contains($ability, '.')) {
            [$resource] = explode('.', $ability, 2);
            if (in_array($resource . '.*', $abilities, true)) {
                return true;
            }
        }

        return false;
    }

    public function hasModuleAccess(string $module): bool
    {
        return in_array($module, $this->role_permissions['modules'] ?? [], true);
    }

    public function hasReadModuleAccess(string $module): bool
    {
        $perms = $this->role_permissions;

        return in_array($module, $perms['modules'] ?? [], true)
            || in_array($module, $perms['read_modules'] ?? [], true);
    }

    public function canWriteOn(string $module, string $action): bool
    {
        return $this->hasModuleAccess($module) && $this->hasPermission($action);
    }

    public function hasPermission(string $permission): bool
    {
        return in_array($permission, $this->role_permissions['can'] ?? [], true);
    }

    public function canCreate(): bool { return $this->hasPermission('create'); }
    public function canRead(): bool { return $this->hasPermission('read'); }
    public function canUpdate(): bool { return $this->hasPermission('update'); }
    public function canDelete(): bool { return $this->hasPermission('delete'); }
    public function canDownload(): bool { return $this->hasPermission('download'); }

    public function isAdmin(): bool { return $this->role === self::ROLE_ADMINISTRADOR; }
    public function isLogisticSupervisor(): bool { return $this->role === self::ROLE_SUPERVISOR_LOGISTICO; }
    public function isProductionSupervisor(): bool { return $this->role === self::ROLE_SUPERVISOR_PRODUCCION; }
    public function isAccountant(): bool { return $this->role === self::ROLE_CONTADOR; }
    public function isWarehouseOperator(): bool { return $this->role === self::ROLE_OPERARIO_BODEGA; }
    public function isTransportista(): bool { return $this->role === self::ROLE_TRANSPORTISTA; }

    public function toDriverArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'phone' => $this->phone,
            'vehicle' => $this->vehicle,
            'photo_url' => $this->photo_url,
        ];
    }

    public function orders()
    {
        return $this->hasMany(Order::class, 'driver_id');
    }

    public function routes()
    {
        return $this->hasMany(Route::class, 'driver_id');
    }

    public function driverLocation()
    {
        return $this->hasOne(DriverLocation::class, 'driver_id');
    }

    public function incidents()
    {
        return $this->hasMany(DeliveryIncident::class, 'driver_id');
    }
}
