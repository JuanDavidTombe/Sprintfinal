# MicroMaster — Auditoría 360° Backend & Base de Datos

Generado: 2026-11-23T13:21:50.147Z

## 1. Árbol de Directorios Completo (`backend/` y `frontend/`)

```text
backend/
├── app/
│   ├── Console/
│   │   ├── Commands/
│   │   │   └── LockExpiredBatches.php
│   │   └── Kernel.php
│   ├── Exceptions/
│   │   └── Handler.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── AdminController.php
│   │   │   ├── AuthController.php
│   │   │   ├── CashClosureController.php
│   │   │   ├── ClientController.php
│   │   │   ├── Controller.php
│   │   │   ├── DashboardController.php
│   │   │   ├── LogisticsController.php
│   │   │   ├── MicroCostController.php
│   │   │   ├── MicroDeliveryController.php
│   │   │   ├── MicroStockController.php
│   │   │   ├── OrderController.php
│   │   │   ├── ProfileController.php
│   │   │   ├── ReportController.php
│   │   │   ├── SupplierController.php
│   │   │   ├── TraceabilityController.php
│   │   │   └── WarehouseController.php
│   │   ├── Middleware/
│   │   │   ├── Authenticate.php
│   │   │   ├── ModulePermissionMiddleware.php
│   │   │   ├── RedirectIfAuthenticated.php
│   │   │   ├── RoleMiddleware.php
│   │   │   └── WriteGuardMiddleware.php
│   │   └── Kernel.php
│   ├── Models/
│   │   ├── ApprovalRequest.php
│   │   ├── AuditLog.php
│   │   ├── Batch.php
│   │   ├── CashClosure.php
│   │   ├── Client.php
│   │   ├── CompanySetting.php
│   │   ├── DeliveryIncident.php
│   │   ├── DeliveryReturn.php
│   │   ├── DriverLocation.php
│   │   ├── FloorWaste.php
│   │   ├── Ingredient.php
│   │   ├── InventoryMovement.php
│   │   ├── InventorySnapshot.php
│   │   ├── Order.php
│   │   ├── OrderItem.php
│   │   ├── OrderItemLot.php
│   │   ├── Payment.php
│   │   ├── ProductionLotConsumption.php
│   │   ├── ProductionOrder.php
│   │   ├── PurchaseOrder.php
│   │   ├── PurchaseOrderItem.php
│   │   ├── Recipe.php
│   │   ├── RecipeIngredient.php
│   │   ├── Route.php
│   │   ├── Supplier.php
│   │   ├── SystemAlert.php
│   │   ├── TareStandard.php
│   │   └── User.php
│   ├── Policies/
│   │   ├── BatchPolicy.php
│   │   ├── CashClosurePolicy.php
│   │   └── UserPolicy.php
│   ├── Providers/
│   │   ├── AppServiceProvider.php
│   │   ├── AuthServiceProvider.php
│   │   ├── EventServiceProvider.php
│   │   └── RouteServiceProvider.php
│   ├── Services/
│   │   ├── AuditLogService.php
│   │   ├── CloudinaryService.php
│   │   ├── InventoryMovementService.php
│   │   ├── InventoryValuationService.php
│   │   ├── OrderReturnService.php
│   │   ├── TraceabilityService.php
│   │   └── UnitConversionService.php
│   └── Support/
├── bootstrap/
│   ├── app.php
│   └── routes.php
├── config/
│   ├── app.php
│   ├── auth.php
│   ├── cache.php
│   ├── cors.php
│   ├── database.php
│   ├── filesystems.php
│   ├── logging.php
│   ├── queue.php
│   ├── services.php
│   ├── session.php
│   └── view.php
├── database/
│   ├── factories/
│   │   └── UserFactory.php
│   ├── migrations/
│   │   ├── 2024_01_01_000000_create_micromaster_tables.php
│   │   ├── 2024_01_01_000001_add_order_management_fields.php
│   │   ├── 2024_01_01_000002_add_traceability_to_batches.php
│   │   ├── 2024_01_01_000003_add_transportista_role_and_user_profile.php
│   │   ├── 2024_01_01_000004_add_logistics_coordinates.php
│   │   ├── 2024_01_01_000005_create_driver_locations_and_incidents.php
│   │   ├── 2024_01_01_000006_add_administration_module.php
│   │   ├── 2024_01_01_000007_add_profile_fields_to_users.php
│   │   ├── 2024_01_01_000008_add_registration_approval_to_users.php
│   │   ├── 2024_01_01_000009_add_contingency_to_orders.php
│   │   ├── 2024_01_01_000010_add_wms_warehouse_fields.php
│   │   ├── 2024_01_01_000011_create_purchase_orders.php
│   │   ├── 2024_01_01_000012_add_variable_weight_to_ingredients.php
│   │   ├── 2024_01_01_000013_create_production_orders_and_adjust_recipes.php
│   │   ├── 2024_01_01_000014_create_accounting_reconciliation_and_snapshots.php
│   │   ├── 2026_11_21_000015_phase1_inventory_integrity_and_movements.php
│   │   ├── 2026_11_22_000016_phase2a_suppliers_wip_and_genealogy.php
│   │   ├── 2026_11_22_000017_phase2b_commercial_traceability_and_real_tables.php
│   │   ├── 2026_11_22_000018_phase3_rbac_cash_closures_and_audit_logs.php
│   │   └── 2026_11_23_000019_phase4a_driver_sos_nullable_order.php
│   ├── seeders/
│   │   └── DatabaseSeeder.php
│   └── micromaster_dump.sql
├── public/
│   ├── .htaccess
│   └── index.php
├── resources/
│   └── views/
├── routes/
│   ├── api.php
│   ├── console.php
│   └── web.php
├── tests/
├── artisan
└── composer.json

frontend/
├── public/
│   └── .htaccess
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AppIcon.jsx
│   │   ├── CompanyProfile.jsx
│   │   ├── DriverAvatar.jsx
│   │   ├── DynamicTable.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── FreshCard.jsx
│   │   ├── IncidentsPanel.jsx
│   │   ├── InventoryMasterDetailGrid.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── Modal.jsx
│   │   ├── PendingUsersPanel.jsx
│   │   ├── RouteFormModal.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── TechBadge.jsx
│   │   ├── Topbar.jsx
│   │   ├── UserProfileModal.jsx
│   │   └── UsersManager.jsx
│   ├── constants/
│   │   ├── roles.js
│   │   └── sidebarMenu.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── DispatchRoutes.jsx
│   │   ├── Login.jsx
│   │   ├── MicroCost.jsx
│   │   ├── MicroDelivery.jsx
│   │   ├── MicroStock.jsx
│   │   ├── Orders.jsx
│   │   ├── PendingApproval.jsx
│   │   ├── Reports.jsx
│   │   ├── Settings.jsx
│   │   └── Traceability.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   ├── currencyFormatter.js
│   │   └── dateFormatter.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

## 2. Configuración Base y Variables de Entorno

### backend/composer.json

```json
{
    "name": "micromaster/backend",
    "description": "MICROMASTER B2B Platform Backend",
    "type": "project",
    "require": {
        "php": "^8.1",
        "laravel/framework": "^10.0",
        "laravel/sanctum": "^3.0",
        "laravel/tinker": "^2.8"
    },
    "require-dev": {
        "fakerphp/faker": "^1.23",
        "laravel/pint": "^1.13",
        "mockery/mockery": "^1.6",
        "nunomaduro/collision": "^7.10",
        "phpunit/phpunit": "^10.5"
    },
    "autoload": {
        "psr-4": {
            "App\\": "app/",
            "Database\\Factories\\": "database/factories/",
            "Database\\Seeders\\": "database/seeders/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "Tests\\": "tests/"
        }
    },
    "scripts": {
        "post-autoload-dump": [
            "Illuminate\\Foundation\\ComposerScripts::postAutoloadDump",
            "@php artisan package:discover --ansi"
        ],
        "post-root-package-install": [
            "@php -r \"file_exists('.env') || copy('.env.example', '.env');\""
        ],
        "post-create-project-cmd": [
            "@php artisan key:generate --ansi"
        ]
    },
    "extra": {
        "laravel": {
            "dont-discover": []
        }
    },
    "config": {
        "optimize-autoloader": true,
        "preferred-install": "dist",
        "sort-packages": true
    },
    "minimum-stability": "stable",
    "prefer-stable": true
}
```

## 3. Migraciones y Seeders

### backend/database/migrations/2024_01_01_000000_create_micromaster_tables.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['ADMINISTRADOR', 'OPERARIO_LOGISTICO', 'SUPERVISOR_PRODUCCION', 'CONTADOR'])->default('ADMINISTRADOR');
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('unit');
            $table->decimal('cost_per_unit', 10, 2);
            $table->timestamps();
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->decimal('waste_percentage', 5, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('recipe_ingredient', function (Blueprint $table) {
            $table->id();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->decimal('quantity', 10, 4);
            $table->decimal('unit_cost', 10, 2);
            $table->timestamps();
        });

        Schema::create('batches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->string('batch_code');
            $table->decimal('quantity', 10, 4);
            $table->date('expiration_date');
            $table->enum('status', ['optimal', 'warning', 'critical'])->default('optimal');
            $table->dateTime('received_at');
            $table->timestamps();
        });

        Schema::create('routes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('driver_id')->constrained('users')->cascadeOnDelete();
            $table->string('destination');
            $table->string('route_code');
            $table->enum('status', ['pending', 'in_progress', 'delivered'])->default('pending');
            $table->date('scheduled_date');
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('route_id')->constrained()->cascadeOnDelete();
            $table->foreignId('driver_id')->constrained('users')->cascadeOnDelete();
            $table->string('destination');
            $table->enum('payment_method', ['cash', 'qr'])->default('cash');
            $table->enum('payment_status', ['pending', 'confirmed', 'completed', 'refunded'])->default('pending');
            $table->string('otp_code')->nullable();
            $table->decimal('amount', 10, 2)->default(0);
            $table->decimal('received_amount', 10, 2)->default(0);
            $table->decimal('change_due', 10, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
        Schema::dropIfExists('routes');
        Schema::dropIfExists('batches');
        Schema::dropIfExists('recipe_ingredient');
        Schema::dropIfExists('recipes');
        Schema::dropIfExists('ingredients');
        Schema::dropIfExists('users');
    }
};
```

### backend/database/migrations/2024_01_01_000001_add_order_management_fields.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('client_name')->nullable()->after('destination');
            $table->enum('status', ['pending', 'assigned', 'in_transit', 'delivered', 'cancelled'])
                ->default('pending')
                ->after('client_name');
        });

        DB::statement('ALTER TABLE orders MODIFY route_id BIGINT UNSIGNED NULL');
        DB::statement('ALTER TABLE orders MODIFY driver_id BIGINT UNSIGNED NULL');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE orders MODIFY route_id BIGINT UNSIGNED NOT NULL');
        DB::statement('ALTER TABLE orders MODIFY driver_id BIGINT UNSIGNED NOT NULL');

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['client_name', 'status']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000002_add_traceability_to_batches.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('batches', function (Blueprint $table) {
            $table->string('supplier_name')->nullable()->after('batch_code');

            $table->string('qr_code_hash')->unique()->nullable()->after('supplier_name');

            $table->decimal('initial_quantity', 10, 4)->nullable()->after('quantity');
        });

        DB::table('batches')->whereNull('initial_quantity')
            ->update(['initial_quantity' => DB::raw('quantity')]);
    }

    public function down(): void
    {
        Schema::table('batches', function (Blueprint $table) {
            $table->dropUnique(['qr_code_hash']);
            $table->dropColumn(['supplier_name', 'qr_code_hash', 'initial_quantity']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000003_add_transportista_role_and_user_profile.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement(
            "ALTER TABLE users MODIFY role ENUM('ADMINISTRADOR','OPERARIO_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR','TRANSPORTISTA') NOT NULL DEFAULT 'ADMINISTRADOR'"
        );

        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable()->after('role');
            $table->string('vehicle')->nullable()->after('phone');
            $table->string('photo_url')->nullable()->after('vehicle');
        });
    }

    public function down(): void
    {
        DB::statement('UPDATE users SET role = \'OPERARIO_LOGISTICO\' WHERE role = \'TRANSPORTISTA\'');
        DB::statement(
            "ALTER TABLE users MODIFY role ENUM('ADMINISTRADOR','OPERARIO_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR') NOT NULL DEFAULT 'ADMINISTRADOR'"
        );

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone', 'vehicle', 'photo_url']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000004_add_logistics_coordinates.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('routes', function (Blueprint $table) {
            $table->string('origin_label')->nullable()->after('destination');
            $table->decimal('origin_lat', 10, 8)->nullable()->after('origin_label');
            $table->decimal('origin_lng', 11, 8)->nullable()->after('origin_lat');
            $table->decimal('distance_km', 10, 2)->nullable()->after('scheduled_date');
            $table->decimal('duration_min', 10, 2)->nullable()->after('distance_km');
        });

        DB::statement("UPDATE routes SET status = 'completed' WHERE status = 'delivered'");
        DB::statement("ALTER TABLE routes MODIFY status ENUM('pending','in_progress','completed') NOT NULL DEFAULT 'pending'");

        Schema::table('orders', function (Blueprint $table) {
            $table->decimal('latitude', 10, 8)->nullable()->after('destination');
            $table->decimal('longitude', 11, 8)->nullable()->after('latitude');
        });
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE routes MODIFY status ENUM('pending','in_progress','delivered') NOT NULL DEFAULT 'pending'");

        Schema::table('routes', function (Blueprint $table) {
            $table->dropColumn(['origin_label', 'origin_lat', 'origin_lng', 'distance_km', 'duration_min']);
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['latitude', 'longitude']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000005_create_driver_locations_and_incidents.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('driver_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('driver_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->decimal('speed_kmh', 6, 2)->nullable();
            $table->decimal('heading', 6, 2)->nullable();
            $table->dateTime('recorded_at');
            $table->timestamps();

            $table->unique('driver_id');
        });

        Schema::create('delivery_incidents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('route_id')->constrained('routes')->cascadeOnDelete();
            $table->foreignId('driver_id')->constrained('users')->cascadeOnDelete();
            $table->enum('type', ['CLIENT_NOT_FOUND', 'VEHICLE_BREAKDOWN', 'WRONG_ADDRESS', 'OTHER'])
                ->default('OTHER');
            $table->text('description')->nullable();
            $table->enum('status', ['OPEN', 'RESOLVED'])->default('OPEN');
            $table->string('resolution')->nullable();
            $table->dateTime('reported_at');
            $table->dateTime('resolved_at')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('route_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_incidents');
        Schema::dropIfExists('driver_locations');
    }
};
```

### backend/database/migrations/2024_01_01_000006_add_administration_module.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_active')->default(true)->after('photo_url');
            $table->timestamp('last_login_at')->nullable()->after('is_active');
        });

        Schema::create('company_settings', function (Blueprint $table) {
            $table->id();
            $table->string('company_name')->default('MICROMASTER B2B');
            $table->string('tax_id')->nullable();
            $table->string('warehouse_address')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('version')->default('2.4.1');
            $table->string('environment')->default('Produccion');
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->timestamps();
        });

        DB::table('company_settings')->insert([
            'company_name' => 'MICROMASTER B2B',
            'tax_id' => '901.456.789-1',
            'warehouse_address' => 'Cra. 45 # 12-40, Bodega Central, Medellin',
            'phone' => '+57 604 123 4567',
            'email' => 'contacto@micromaster.com',
            'latitude' => 6.2442,
            'longitude' => -75.5812,
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('company_settings');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['is_active', 'last_login_at']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000007_add_profile_fields_to_users.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('identity_document')->nullable()->after('name');
            $table->string('employee_code')->nullable()->unique()->after('identity_document');

            $table->string('warehouse_site')->nullable()->after('employee_code');
            $table->string('shift_schedule')->nullable()->after('warehouse_site');
            $table->string('supervisor_name')->nullable()->after('shift_schedule');

            $table->boolean('two_factor_enabled')->default(false)->after('supervisor_name');
            $table->string('two_factor_method')->nullable()->after('two_factor_enabled');

            $table->string('locale', 5)->default('es')->after('two_factor_method');
            $table->string('theme', 10)->default('light')->after('locale');
            $table->boolean('notify_email')->default(true)->after('theme');
            $table->boolean('notify_push')->default(true)->after('notify_email');
            $table->boolean('notify_sound')->default(true)->after('notify_push');
        });

        $defaults = [
            'ADMINISTRADOR' => ['Bodega Central - Popayán', 'Turno Mañana: 06:00 - 14:00', 'Directorio Ejecutivo'],
            'OPERARIO_LOGISTICO' => ['Bodega Central - Popayán', 'Turno Mañana: 06:00 - 14:00', 'Juan David Tombe'],
            'SUPERVISOR_PRODUCCION' => ['Planta de Producción - Popayán', 'Turno Mañana: 06:00 - 14:00', 'Juan David Tombe'],
            'CONTADOR' => ['Oficina Administrativa - Popayán', 'Turno Oficina: 08:00 - 17:00', 'Juan David Tombe'],
            'TRANSPORTISTA' => ['Bodega Central - Popayán', 'Turno Ruta: 06:00 - 16:00', 'María Camila Palechor'],
        ];

        foreach ($defaults as $role => [$site, $shift, $boss]) {
            DB::table('users')->where('role', $role)->update([
                'warehouse_site' => $site,
                'shift_schedule' => $shift,
                'supervisor_name' => $boss,
            ]);
        }

        DB::table('users')->whereNull('employee_code')->orWhere('employee_code', '')->update([
            'employee_code' => DB::raw("CONCAT('EMP-', LPAD(id, 3, '0'))"),
        ]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['employee_code']);
            $table->dropColumn([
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
            ]);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000008_add_registration_approval_to_users.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('status', ['PENDING', 'ACTIVE', 'REJECTED'])
                ->default('ACTIVE')
                ->after('role');

            $table->string('requested_role', 40)->nullable()->after('status');
            $table->timestamp('approved_at')->nullable()->after('requested_role');
            $table->unsignedBigInteger('approved_by')->nullable()->after('approved_at');
            $table->string('rejection_reason', 200)->nullable()->after('approved_by');

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropColumn(['status', 'requested_role', 'approved_at', 'approved_by', 'rejection_reason']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000009_add_contingency_to_orders.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('contingency')->default(false)->after('change_due');
            $table->text('contingency_reason')->nullable()->after('contingency');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['contingency', 'contingency_reason']);
        });
    }
};
```

### backend/database/migrations/2024_01_01_000010_add_wms_warehouse_fields.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('batches', function (Blueprint $table) {
            $table->string('storage_zone')->nullable()->after('supplier_name');
            $table->boolean('is_quarantined')->default(false)->after('status');
            $table->text('quarantine_reason')->nullable()->after('is_quarantined');
            $table->string('quality_status')->default('approved')->after('quarantine_reason');
            $table->string('purchase_order_code')->nullable()->after('quality_status');
        });

        Schema::table('ingredients', function (Blueprint $table) {
            $table->decimal('min_stock', 10, 4)->default(0)->after('cost_per_unit');
        });

        $minimums = [
            'Arroz Graneado' => 300,
            'Fríjoles Rojos' => 200,
            'Aceite Vegetal' => 100,
            'Sal Marina' => 40,
            'Soya Sauce' => 20,
            'Pimienta Negra' => 10,
            'Cebolla Junca' => 150,
            'Pollo Fresco' => 200,
        ];

        foreach ($minimums as $name => $value) {
            DB::table('ingredients')->where('name', $name)->update(['min_stock' => $value]);
        }

        $zones = [
            'Arroz Graneado' => 'A-01',
            'Fríjoles Rojos' => 'A-01',
            'Aceite Vegetal' => 'B-01',
            'Cebolla Junca' => 'C-01',
            'Pollo Fresco' => 'Refrigerado',
            'Sal Marina' => 'A-02',
            'Soya Sauce' => 'B-01',
            'Pimienta Negra' => 'A-02',
        ];

        foreach ($zones as $name => $zone) {
            DB::table('batches')
                ->join('ingredients', 'ingredients.id', '=', 'batches.ingredient_id')
                ->where('ingredients.name', $name)
                ->update(['batches.storage_zone' => $zone]);
        }
    }

    public function down(): void
    {
        Schema::table('batches', function (Blueprint $table) {
            $table->dropColumn(['storage_zone', 'is_quarantined', 'quarantine_reason', 'quality_status', 'purchase_order_code']);
        });

        Schema::table('ingredients', function (Blueprint $table) {
            $table->dropColumn('min_stock');
        });
    }
};
```

### backend/database/migrations/2024_01_01_000011_create_purchase_orders.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_orders', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('supplier_name');
            $table->date('expected_date')->nullable();
            $table->enum('status', ['pending', 'partial', 'received'])->default('pending');
            $table->timestamps();
        });

        Schema::create('purchase_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->decimal('expected_quantity', 10, 4);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_order_items');
        Schema::dropIfExists('purchase_orders');
    }
};
```

### backend/database/migrations/2024_01_01_000012_add_variable_weight_to_ingredients.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('ingredients', 'is_variable_weight')) {
            Schema::table('ingredients', function (Blueprint $table) {
                $table->boolean('is_variable_weight')->default(false)->after('min_stock');
            });
        }

        DB::table('ingredients')
            ->where(function ($query) {
                $query->where('name', 'like', '%pollo%')
                    ->orWhere('name', 'like', '%carne%')
                    ->orWhere('name', 'like', '%cerdo%')
                    ->orWhere('name', 'like', '%pescado%')
                    ->orWhere('name', 'like', '%filete%')
                    ->orWhere('name', 'like', '%res %')
                    ->orWhere('name', 'like', '% de res%');
            })
            ->update(['is_variable_weight' => true]);
    }

    public function down(): void
    {
        if (Schema::hasColumn('ingredients', 'is_variable_weight')) {
            Schema::table('ingredients', function (Blueprint $table) {
                $table->dropColumn('is_variable_weight');
            });
        }
    }
};
```

### backend/database/migrations/2024_01_01_000013_create_production_orders_and_adjust_recipes.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('recipe_ingredient', function (Blueprint $table) {
            if (!Schema::hasColumn('recipe_ingredient', 'unit')) {
                $table->string('unit', 30)->nullable()->after('quantity');
            }
        });

        Schema::create('production_orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_code')->unique();
            $table->foreignId('recipe_id')->constrained()->cascadeOnDelete();
            $table->foreignId('supervisor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('target_quantity', 10, 4);
            $table->string('target_unit', 20)->default('kg');
            $table->decimal('actual_quantity', 10, 4)->nullable();
            $table->decimal('theoretical_cost', 12, 2)->default(0);
            $table->decimal('real_cost', 12, 2)->nullable();
            $table->decimal('real_unit_cost', 10, 2)->nullable();
            $table->enum('status', ['in_progress', 'completed', 'cancelled'])->default('in_progress');
            $table->json('bom_snapshot');
            $table->json('consumed_items')->nullable();
            $table->foreignId('output_batch_id')->nullable()->constrained('batches')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('floor_wastes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('ingredient_id')->constrained()->cascadeOnDelete();
            $table->decimal('quantity', 10, 4);
            $table->string('unit', 20)->default('kg');
            $table->decimal('unit_cost', 10, 2)->default(0);
            $table->decimal('total_cost', 12, 2)->default(0);
            $table->string('reason');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('floor_wastes');
        Schema::dropIfExists('production_orders');
        Schema::table('recipe_ingredient', function (Blueprint $table) {
            if (Schema::hasColumn('recipe_ingredient', 'unit')) {
                $table->dropColumn('unit');
            }
        });
    }
};
```

### backend/database/migrations/2024_01_01_000014_create_accounting_reconciliation_and_snapshots.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->boolean('is_bank_reconciled')->default(false)->after('change_due');
            $table->string('bank_name', 100)->nullable()->after('is_bank_reconciled');
            $table->string('bank_reference', 100)->nullable()->after('bank_name');
            $table->decimal('bank_fee', 10, 2)->default(0)->after('bank_reference');
            $table->timestamp('reconciled_at')->nullable()->after('bank_fee');
            $table->foreignId('reconciled_by')->nullable()->constrained('users')->nullOnDelete()->after('reconciled_at');
            $table->integer('credit_days')->default(0)->after('reconciled_by');
        });

        Schema::create('inventory_snapshots', function (Blueprint $table) {
            $table->id();
            $table->string('period', 20);
            $table->decimal('total_valuation', 14, 2);
            $table->decimal('total_stock', 14, 4);
            $table->json('valuation_data');
            $table->foreignId('closed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status', 30)->default('frozen');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_snapshots');
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['reconciled_by']);
            $table->dropColumn([
                'is_bank_reconciled',
                'bank_name',
                'bank_reference',
                'bank_fee',
                'reconciled_at',
                'reconciled_by',
                'credit_days',
            ]);
        });
    }
};
```

### backend/database/migrations/2026_11_21_000015_phase1_inventory_integrity_and_movements.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // 1. En batches: agregar unit_cost, supplier_batch_code, gross_weight, tare_weight e índice compuesto
        Schema::table('batches', function (Blueprint $table) {
            if (!Schema::hasColumn('batches', 'unit_cost')) {
                $table->decimal('unit_cost', 10, 2)->nullable()->after('quantity');
            }
            if (!Schema::hasColumn('batches', 'supplier_batch_code')) {
                $table->string('supplier_batch_code', 100)->nullable()->after('purchase_order_code');
            }
            if (!Schema::hasColumn('batches', 'gross_weight')) {
                $table->decimal('gross_weight', 10, 4)->nullable()->after('supplier_batch_code');
            }
            if (!Schema::hasColumn('batches', 'tare_weight')) {
                $table->decimal('tare_weight', 10, 4)->nullable()->after('gross_weight');
            }
            $table->index(['ingredient_id', 'is_quarantined', 'expiration_date'], 'batches_fe_quar_idx');
        });

        // Backfill inmediato dentro de la migración: actualiza batches.unit_cost copiando ingredients.cost_per_unit
        DB::statement("
            UPDATE batches b
            JOIN ingredients i ON b.ingredient_id = i.id
            SET b.unit_cost = i.cost_per_unit
            WHERE b.unit_cost IS NULL
        ");

        // 2. Agregar softDeletes() (deleted_at) a ingredients, recipes y users
        Schema::table('ingredients', function (Blueprint $table) {
            if (!Schema::hasColumn('ingredients', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        Schema::table('recipes', function (Blueprint $table) {
            if (!Schema::hasColumn('recipes', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'deleted_at')) {
                $table->softDeletes();
            }
        });

        // 3. Crear tabla inventory_movements
        if (!Schema::hasTable('inventory_movements')) {
            Schema::create('inventory_movements', function (Blueprint $table) {
                $table->id();
                $table->foreignId('batch_id')->constrained('batches')->restrictOnDelete();
                $table->foreignId('ingredient_id')->constrained('ingredients')->restrictOnDelete();
                $table->enum('type', [
                    'in',
                    'out_wip',
                    'in_pt',
                    'out_sale',
                    'return',
                    'waste',
                    'adjustment'
                ]);
                $table->decimal('quantity', 10, 4);
                $table->decimal('unit_cost', 10, 2);
                $table->decimal('total_cost', 12, 2);
                $table->string('reference_type', 80)->nullable();
                $table->unsignedBigInteger('reference_id')->nullable();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->text('notes')->nullable();
                $table->timestamp('occurred_at');
                $table->timestamps();

                $table->index(['occurred_at', 'type'], 'inv_mov_occ_type_idx');
                $table->index(['batch_id'], 'inv_mov_batch_idx');
            });
        }

        // 4. Cambiar llaves foráneas destructivas de ON DELETE CASCADE a ON DELETE RESTRICT
        // batches.ingredient_id
        Schema::table('batches', function (Blueprint $table) {
            $table->dropForeign(['ingredient_id']);
            $table->foreign('ingredient_id')->references('id')->on('ingredients')->restrictOnDelete();
        });

        // production_orders.recipe_id
        Schema::table('production_orders', function (Blueprint $table) {
            $table->dropForeign(['recipe_id']);
            $table->foreign('recipe_id')->references('id')->on('recipes')->restrictOnDelete();
        });

        // orders.route_id y orders.driver_id
        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['route_id']);
            $table->dropForeign(['driver_id']);
            $table->foreign('route_id')->references('id')->on('routes')->restrictOnDelete();
            $table->foreign('driver_id')->references('id')->on('users')->restrictOnDelete();
        });

        // delivery_incidents.order_id y delivery_incidents.route_id
        Schema::table('delivery_incidents', function (Blueprint $table) {
            $table->dropForeign(['order_id']);
            $table->dropForeign(['route_id']);
            $table->foreign('order_id')->references('id')->on('orders')->restrictOnDelete();
            $table->foreign('route_id')->references('id')->on('routes')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        // Revertir llaves foráneas a cascade
        Schema::table('delivery_incidents', function (Blueprint $table) {
            $table->dropForeign(['order_id']);
            $table->dropForeign(['route_id']);
            $table->foreign('order_id')->references('id')->on('orders')->cascadeOnDelete();
            $table->foreign('route_id')->references('id')->on('routes')->cascadeOnDelete();
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropForeign(['route_id']);
            $table->dropForeign(['driver_id']);
            $table->foreign('route_id')->references('id')->on('routes')->cascadeOnDelete();
            $table->foreign('driver_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::table('production_orders', function (Blueprint $table) {
            $table->dropForeign(['recipe_id']);
            $table->foreign('recipe_id')->references('id')->on('recipes')->cascadeOnDelete();
        });

        Schema::table('batches', function (Blueprint $table) {
            $table->dropForeign(['ingredient_id']);
            $table->foreign('ingredient_id')->references('id')->on('ingredients')->cascadeOnDelete();
        });

        Schema::dropIfExists('inventory_movements');

        Schema::table('users', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('recipes', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('ingredients', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });

        Schema::table('batches', function (Blueprint $table) {
            $table->dropIndex('batches_fe_quar_idx');
            $table->dropColumn(['unit_cost', 'supplier_batch_code', 'gross_weight', 'tare_weight']);
        });
    }
};
```

### backend/database/migrations/2026_11_22_000016_phase2a_suppliers_wip_and_genealogy.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Tabla suppliers
        if (! Schema::hasTable('suppliers')) {
            Schema::create('suppliers', function (Blueprint $table) {
                $table->id();
                $table->string('name', 150);
                $table->string('tax_id', 40)->nullable()->unique();
                $table->string('sanitary_registry', 100)->nullable();
                $table->string('contact_name', 120)->nullable();
                $table->string('phone', 40)->nullable();
                $table->string('email', 150)->nullable();
                $table->string('address', 200)->nullable();
                $table->boolean('is_active')->default(true);
                $table->softDeletes();
                $table->timestamps();
            });
        }

        // Backfill de suppliers desde purchase_orders y batches
        $poSuppliers = DB::table('purchase_orders')
            ->whereNotNull('supplier_name')
            ->pluck('supplier_name');

        $batchSuppliers = DB::table('batches')
            ->whereNotNull('supplier_name')
            ->pluck('supplier_name');

        $uniqueNames = $poSuppliers->merge($batchSuppliers)
            ->map(fn ($n) => trim((string) $n))
            ->filter(fn ($n) => $n !== '' && ! str_starts_with($n, 'Planta de Producción Interna'))
            ->unique()
            ->values();

        $now = now();
        foreach ($uniqueNames as $name) {
            $exists = DB::table('suppliers')->where('name', $name)->exists();
            if (! $exists) {
                DB::table('suppliers')->insert([
                    'name' => $name,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // 2. Extender purchase_orders
        Schema::table('purchase_orders', function (Blueprint $table) {
            if (! Schema::hasColumn('purchase_orders', 'supplier_id')) {
                $table->foreignId('supplier_id')->nullable()->after('code')->constrained('suppliers')->restrictOnDelete();
            }
            if (! Schema::hasColumn('purchase_orders', 'invoice_number')) {
                $table->string('invoice_number', 80)->nullable()->after('supplier_name');
            }
            if (! Schema::hasColumn('purchase_orders', 'invoice_file_path')) {
                $table->string('invoice_file_path', 255)->nullable()->after('invoice_number');
            }
            if (! Schema::hasColumn('purchase_orders', 'notes')) {
                $table->text('notes')->nullable()->after('status');
            }
        });

        DB::statement("
            UPDATE purchase_orders po
            JOIN suppliers s ON TRIM(po.supplier_name) = s.name
            SET po.supplier_id = s.id
            WHERE po.supplier_id IS NULL
        ");

        // 3. Extender batches
        Schema::table('batches', function (Blueprint $table) {
            if (! Schema::hasColumn('batches', 'supplier_id')) {
                $table->foreignId('supplier_id')->nullable()->after('ingredient_id')->constrained('suppliers')->restrictOnDelete();
            }
        });

        DB::statement("
            UPDATE batches b
            JOIN suppliers s ON TRIM(b.supplier_name) = s.name
            SET b.supplier_id = s.id
            WHERE b.supplier_id IS NULL
        ");

        // 4. Extender ingredients (catálogo maestro de artículos)
        Schema::table('ingredients', function (Blueprint $table) {
            if (! Schema::hasColumn('ingredients', 'sku')) {
                $table->string('sku', 60)->nullable()->unique()->after('id');
            }
            if (! Schema::hasColumn('ingredients', 'item_type')) {
                $table->enum('item_type', ['raw_material', 'semi_finished', 'packaging', 'finished_good'])
                    ->default('raw_material')
                    ->after('name');
            }
            if (! Schema::hasColumn('ingredients', 'measurement_mode')) {
                $table->enum('measurement_mode', ['weight', 'unit'])
                    ->default('weight')
                    ->after('unit');
            }
            if (! Schema::hasColumn('ingredients', 'allergens')) {
                $table->string('allergens', 255)->nullable()->after('is_variable_weight');
            }
            if (! Schema::hasColumn('ingredients', 'storage_conditions')) {
                $table->string('storage_conditions', 255)->nullable()->after('allergens');
            }
            if (! Schema::hasColumn('ingredients', 'technical_specs')) {
                $table->text('technical_specs')->nullable()->after('storage_conditions');
            }
        });

        $existingIngredients = DB::table('ingredients')->orderBy('id')->get();
        foreach ($existingIngredients as $ing) {
            $updates = [];
            if (empty($ing->sku)) {
                $updates['sku'] = 'SKU-' . str_pad((string) $ing->id, 3, '0', STR_PAD_LEFT);
            }
            if (str_starts_with((string) $ing->name, 'PT - ')) {
                $updates['item_type'] = 'finished_good';
            }
            if (strtolower(trim((string) $ing->unit)) === 'unidad') {
                $updates['measurement_mode'] = 'unit';
            }
            if (! empty($updates)) {
                DB::table('ingredients')->where('id', $ing->id)->update($updates);
            }
        }

        // 5. Extender recipes
        Schema::table('recipes', function (Blueprint $table) {
            if (! Schema::hasColumn('recipes', 'base_yield_kg')) {
                $table->decimal('base_yield_kg', 10, 4)->default(1)->after('waste_percentage');
            }
            if (! Schema::hasColumn('recipes', 'shelf_life_days')) {
                $table->unsignedInteger('shelf_life_days')->default(15)->after('base_yield_kg');
            }
            if (! Schema::hasColumn('recipes', 'waste_tolerance_pct')) {
                $table->decimal('waste_tolerance_pct', 5, 2)->default(3.00)->after('shelf_life_days');
            }
            if (! Schema::hasColumn('recipes', 'output_ingredient_id')) {
                $table->foreignId('output_ingredient_id')->nullable()->after('waste_tolerance_pct')->constrained('ingredients')->restrictOnDelete();
            }
        });

        $existingRecipes = DB::table('recipes')->get();
        foreach ($existingRecipes as $rec) {
            $sumQty = (float) DB::table('recipe_ingredient')->where('recipe_id', $rec->id)->sum('quantity');
            $ptIng = DB::table('ingredients')->where('name', 'PT - ' . $rec->name)->first();
            $recUpdates = [];
            if ($sumQty > 0) {
                $recUpdates['base_yield_kg'] = $sumQty;
            }
            if ($ptIng) {
                $recUpdates['output_ingredient_id'] = $ptIng->id;
            }
            if (! empty($recUpdates)) {
                DB::table('recipes')->where('id', $rec->id)->update($recUpdates);
            }
        }

        // 6. Extender production_orders
        Schema::table('production_orders', function (Blueprint $table) {
            if (! Schema::hasColumn('production_orders', 'physical_waste_kg')) {
                $table->decimal('physical_waste_kg', 10, 4)->nullable()->after('actual_quantity');
            }
            if (! Schema::hasColumn('production_orders', 'invisible_waste_kg')) {
                $table->decimal('invisible_waste_kg', 10, 4)->nullable()->after('physical_waste_kg');
            }
            if (! Schema::hasColumn('production_orders', 'started_at')) {
                $table->timestamp('started_at')->nullable()->after('notes');
            }
        });

        DB::statement("
            UPDATE production_orders
            SET started_at = created_at
            WHERE started_at IS NULL
        ");

        // 7. Crear tabla production_lot_consumptions
        if (! Schema::hasTable('production_lot_consumptions')) {
            Schema::create('production_lot_consumptions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('production_order_id')->constrained('production_orders')->restrictOnDelete();
                $table->foreignId('raw_batch_id')->constrained('batches')->restrictOnDelete();
                $table->foreignId('ingredient_id')->constrained('ingredients')->restrictOnDelete();
                $table->decimal('quantity_used', 10, 4);
                $table->decimal('unit_cost', 10, 2);
                $table->timestamps();

                $table->index('production_order_id', 'plc_prod_order_idx');
                $table->index('raw_batch_id', 'plc_raw_batch_idx');
            });
        }

        // 8. Crear tabla tare_standards e insertar estándares base
        if (! Schema::hasTable('tare_standards')) {
            Schema::create('tare_standards', function (Blueprint $table) {
                $table->id();
                $table->string('name', 80);
                $table->decimal('weight_kg', 8, 3);
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });

            DB::table('tare_standards')->insert([
                [
                    'name' => 'Canastilla Plástica Estándar',
                    'weight_kg' => 1.800,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Canastilla Cárnica Reforzada',
                    'weight_kg' => 2.200,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
                [
                    'name' => 'Estiba Plástica',
                    'weight_kg' => 15.000,
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ],
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tare_standards');
        Schema::dropIfExists('production_lot_consumptions');

        Schema::table('production_orders', function (Blueprint $table) {
            foreach (['physical_waste_kg', 'invisible_waste_kg', 'started_at'] as $col) {
                if (Schema::hasColumn('production_orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('recipes', function (Blueprint $table) {
            if (Schema::hasColumn('recipes', 'output_ingredient_id')) {
                $table->dropForeign(['output_ingredient_id']);
                $table->dropColumn('output_ingredient_id');
            }
            foreach (['base_yield_kg', 'shelf_life_days', 'waste_tolerance_pct'] as $col) {
                if (Schema::hasColumn('recipes', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('ingredients', function (Blueprint $table) {
            if (Schema::hasColumn('ingredients', 'sku')) {
                $table->dropUnique(['sku']);
                $table->dropColumn('sku');
            }
            foreach (['item_type', 'measurement_mode', 'allergens', 'storage_conditions', 'technical_specs'] as $col) {
                if (Schema::hasColumn('ingredients', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('batches', function (Blueprint $table) {
            if (Schema::hasColumn('batches', 'supplier_id')) {
                $table->dropForeign(['supplier_id']);
                $table->dropColumn('supplier_id');
            }
        });

        Schema::table('purchase_orders', function (Blueprint $table) {
            if (Schema::hasColumn('purchase_orders', 'supplier_id')) {
                $table->dropForeign(['supplier_id']);
                $table->dropColumn('supplier_id');
            }
            foreach (['invoice_number', 'invoice_file_path', 'notes'] as $col) {
                if (Schema::hasColumn('purchase_orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::dropIfExists('suppliers');
    }
};
```

### backend/database/migrations/2026_11_22_000017_phase2b_commercial_traceability_and_real_tables.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Crear tabla clients y hacer backfill desde orders
        if (! Schema::hasTable('clients')) {
            Schema::create('clients', function (Blueprint $table) {
                $table->id();
                $table->string('business_name', 150);
                $table->string('tax_id', 40)->nullable()->unique();
                $table->enum('client_type', ['restaurant', 'cooperative', 'wholesaler', 'supermarket', 'other'])
                    ->default('restaurant');
                $table->string('delivery_zone', 60)->default('Centro');
                $table->string('address', 220);
                $table->string('phone_whatsapp', 40)->nullable();
                $table->string('email', 150)->nullable();
                $table->decimal('credit_limit', 12, 2)->default(0);
                $table->unsignedInteger('credit_days')->default(0);
                $table->boolean('is_active')->default(true);
                $table->softDeletes();
                $table->timestamps();
            });
        }

        $now = now();
        $existingOrders = DB::table('orders')
            ->whereNotNull('client_name')
            ->orderByDesc('id')
            ->get(['id', 'client_name', 'destination']);

        $seenClients = [];
        foreach ($existingOrders as $ord) {
            $name = trim((string) $ord->client_name);
            if ($name === '') {
                continue;
            }
            $key = mb_strtolower($name, 'UTF-8');
            if (isset($seenClients[$key])) {
                continue;
            }
            $seenClients[$key] = true;

            $exists = DB::table('clients')
                ->whereRaw('LOWER(TRIM(business_name)) = ?', [$key])
                ->exists();

            if (! $exists) {
                $address = trim((string) ($ord->destination ?? 'Dirección por confirmar'));
                if ($address === '') {
                    $address = 'Dirección por confirmar';
                }

                DB::table('clients')->insert([
                    'business_name' => mb_substr($name, 0, 150),
                    'client_type' => $this->inferClientType($name),
                    'delivery_zone' => $this->inferZone($address),
                    'address' => mb_substr($address, 0, 220),
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        // 2. Extender tabla orders
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'client_id')) {
                $table->foreignId('client_id')
                    ->nullable()
                    ->after('driver_id')
                    ->constrained('clients')
                    ->restrictOnDelete();
            }
            if (! Schema::hasColumn('orders', 'delivery_zone')) {
                $table->string('delivery_zone', 60)->nullable()->after('destination');
            }
            if (! Schema::hasColumn('orders', 'source_channel')) {
                $table->enum('source_channel', ['web_admin', 'b2b_portal', 'whatsapp'])
                    ->default('web_admin')
                    ->after('delivery_zone');
            }
            if (! Schema::hasColumn('orders', 'external_order_id')) {
                $table->string('external_order_id', 100)->nullable()->after('source_channel');
                $table->index('external_order_id', 'orders_external_order_id_idx');
            }
            if (! Schema::hasColumn('orders', 'idempotency_key')) {
                $table->string('idempotency_key', 120)->nullable()->unique()->after('external_order_id');
            }
            if (! Schema::hasColumn('orders', 'transfer_proof_url')) {
                $table->string('transfer_proof_url', 255)->nullable()->after('bank_reference');
            }
            if (! Schema::hasColumn('orders', 'signature_url')) {
                $table->string('signature_url', 255)->nullable()->after('transfer_proof_url');
            }
            if (! Schema::hasColumn('orders', 'pod_photo_url')) {
                $table->string('pod_photo_url', 255)->nullable()->after('signature_url');
            }
        });

        DB::statement("ALTER TABLE orders MODIFY COLUMN payment_method ENUM('cash','qr','transfer','credit') NOT NULL DEFAULT 'cash'");

        // Backfill client_id y delivery_zone en orders
        $clients = DB::table('clients')->get(['id', 'business_name', 'delivery_zone']);
        foreach ($clients as $c) {
            DB::table('orders')
                ->whereNull('client_id')
                ->whereRaw('LOWER(TRIM(client_name)) = ?', [mb_strtolower(trim($c->business_name), 'UTF-8')])
                ->update([
                    'client_id' => $c->id,
                    'delivery_zone' => DB::raw("COALESCE(delivery_zone, '" . addslashes($c->delivery_zone) . "')"),
                ]);
        }

        DB::table('orders')
            ->whereNull('delivery_zone')
            ->get(['id', 'destination'])
            ->each(function ($o) {
                DB::table('orders')
                    ->where('id', $o->id)
                    ->update(['delivery_zone' => $this->inferZone((string) ($o->destination ?? ''))]);
            });

        // 3. Crear tabla order_items
        if (! Schema::hasTable('order_items')) {
            Schema::create('order_items', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
                $table->foreignId('ingredient_id')->constrained('ingredients')->restrictOnDelete();
                $table->decimal('quantity_ordered', 10, 4);
                $table->decimal('quantity_dispatched', 10, 4)->default(0);
                $table->decimal('quantity_delivered', 10, 4)->default(0);
                $table->decimal('unit_price', 12, 2);
                $table->decimal('unit_cost_snapshot', 10, 2)->default(0);
                $table->decimal('subtotal', 12, 2);
                $table->timestamps();
            });
        }

        // 4. Crear tabla order_item_lots
        if (! Schema::hasTable('order_item_lots')) {
            Schema::create('order_item_lots', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_item_id')->constrained('order_items')->cascadeOnDelete();
                $table->foreignId('batch_id')->constrained('batches')->restrictOnDelete();
                $table->decimal('quantity_dispatched', 10, 4);
                $table->decimal('unit_cost', 10, 2);
                $table->timestamps();

                $table->index('order_item_id', 'oil_order_item_idx');
                $table->index('batch_id', 'oil_batch_idx');
            });
        }

        // 5. Crear tabla delivery_returns
        if (! Schema::hasTable('delivery_returns')) {
            Schema::create('delivery_returns', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
                $table->foreignId('order_item_id')->nullable()->constrained('order_items')->nullOnDelete();
                $table->foreignId('batch_id')->nullable()->constrained('batches')->restrictOnDelete();
                $table->decimal('quantity_returned', 10, 4);
                $table->string('reason', 200);
                $table->enum('disposition', ['quarantine', 'restock', 'waste'])->default('quarantine');
                $table->decimal('refund_amount', 12, 2)->default(0);
                $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }

        // 6. Extender tabla routes
        Schema::table('routes', function (Blueprint $table) {
            if (! Schema::hasColumn('routes', 'delivery_zone')) {
                $table->string('delivery_zone', 60)->nullable()->after('destination');
            }
            if (! Schema::hasColumn('routes', 'closed_at')) {
                $table->timestamp('closed_at')->nullable()->after('scheduled_date');
            }
        });

        DB::table('routes')->get(['id', 'destination', 'status', 'updated_at'])->each(function ($r) use ($now) {
            $updates = [
                'delivery_zone' => $this->inferZone((string) ($r->destination ?? '')),
            ];
            if ($r->status === 'completed') {
                $updates['closed_at'] = $r->updated_at ?? $now;
            }
            DB::table('routes')->where('id', $r->id)->update($updates);
        });

        // 7. Extender tabla delivery_incidents
        DB::statement("ALTER TABLE delivery_incidents MODIFY COLUMN type ENUM('CLIENT_NOT_FOUND','VEHICLE_BREAKDOWN','WRONG_ADDRESS','SOS_ALERT','DAMAGED_GOODS','CLIENT_REJECTED','OTHER') NOT NULL DEFAULT 'OTHER'");

        Schema::table('delivery_incidents', function (Blueprint $table) {
            if (! Schema::hasColumn('delivery_incidents', 'latitude')) {
                $table->decimal('latitude', 10, 8)->nullable()->after('resolution');
            }
            if (! Schema::hasColumn('delivery_incidents', 'longitude')) {
                $table->decimal('longitude', 11, 8)->nullable()->after('latitude');
            }
            if (! Schema::hasColumn('delivery_incidents', 'evidence_photo_url')) {
                $table->string('evidence_photo_url', 255)->nullable()->after('longitude');
            }
        });

        // 8. Crear tablas reales approval_requests y system_alerts
        if (! Schema::hasTable('approval_requests')) {
            Schema::create('approval_requests', function (Blueprint $table) {
                $table->id();
                $table->string('event_type', 60);
                $table->string('title', 150);
                $table->text('description');
                $table->decimal('amount', 12, 2)->default(0);
                $table->enum('severity', ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])->default('MEDIUM');
                $table->enum('status', ['PENDING', 'APPROVED', 'REJECTED'])->default('PENDING');
                $table->foreignId('requester_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->string('reference_type', 80)->nullable();
                $table->unsignedBigInteger('reference_id')->nullable();
                $table->text('admin_comment')->nullable();
                $table->timestamp('reviewed_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('system_alerts')) {
            Schema::create('system_alerts', function (Blueprint $table) {
                $table->id();
                $table->string('type', 60);
                $table->string('category', 60);
                $table->enum('severity', ['MEDIUM', 'HIGH', 'CRITICAL', 'EMERGENCY'])->default('HIGH');
                $table->string('title', 150);
                $table->text('message');
                $table->string('affected_entity', 180)->nullable();
                $table->boolean('is_dismissed')->default(false);
                $table->foreignId('dismissed_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('dismissed_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('system_alerts');
        Schema::dropIfExists('approval_requests');

        Schema::table('delivery_incidents', function (Blueprint $table) {
            foreach (['latitude', 'longitude', 'evidence_photo_url'] as $col) {
                if (Schema::hasColumn('delivery_incidents', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        DB::statement("UPDATE delivery_incidents SET type = 'OTHER' WHERE type IN ('SOS_ALERT','DAMAGED_GOODS','CLIENT_REJECTED')");
        DB::statement("ALTER TABLE delivery_incidents MODIFY COLUMN type ENUM('CLIENT_NOT_FOUND','VEHICLE_BREAKDOWN','WRONG_ADDRESS','OTHER') NOT NULL DEFAULT 'OTHER'");

        Schema::table('routes', function (Blueprint $table) {
            foreach (['delivery_zone', 'closed_at'] as $col) {
                if (Schema::hasColumn('routes', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::dropIfExists('delivery_returns');
        Schema::dropIfExists('order_item_lots');
        Schema::dropIfExists('order_items');

        DB::statement("UPDATE orders SET payment_method = 'cash' WHERE payment_method IN ('transfer','credit')");
        DB::statement("ALTER TABLE orders MODIFY COLUMN payment_method ENUM('cash','qr') NOT NULL DEFAULT 'cash'");

        Schema::table('orders', function (Blueprint $table) {
            if (Schema::hasColumn('orders', 'client_id')) {
                $table->dropForeign(['client_id']);
                $table->dropColumn('client_id');
            }
            if (Schema::hasColumn('orders', 'idempotency_key')) {
                $table->dropUnique(['idempotency_key']);
                $table->dropColumn('idempotency_key');
            }
            if (Schema::hasColumn('orders', 'external_order_id')) {
                $table->dropIndex('orders_external_order_id_idx');
                $table->dropColumn('external_order_id');
            }
            foreach (['delivery_zone', 'source_channel', 'transfer_proof_url', 'signature_url', 'pod_photo_url'] as $col) {
                if (Schema::hasColumn('orders', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::dropIfExists('clients');
    }

    private function inferZone(string $text): string
    {
        $lower = mb_strtolower($text, 'UTF-8');
        if (str_contains($lower, 'norte')) {
            return 'Norte';
        }
        if (str_contains($lower, 'sur')) {
            return 'Sur';
        }
        if (str_contains($lower, 'oriente')) {
            return 'Oriente';
        }
        if (str_contains($lower, 'occidente')) {
            return 'Occidente';
        }

        return 'Centro';
    }

    private function inferClientType(string $name): string
    {
        $lower = mb_strtolower($name, 'UTF-8');
        if (str_contains($lower, 'supermercado') || str_contains($lower, 'mercado') || str_contains($lower, 'almacenes') || str_contains($lower, 'tiendas')) {
            return 'supermarket';
        }
        if (str_contains($lower, 'distribuidora') || str_contains($lower, 'distribuciones')) {
            return 'wholesaler';
        }
        if (str_contains($lower, 'cooperativa')) {
            return 'cooperative';
        }
        if (str_contains($lower, 'restaurante') || str_contains($lower, 'comidas')) {
            return 'restaurant';
        }

        return 'restaurant';
    }
};
```

### backend/database/migrations/2026_11_22_000018_phase3_rbac_cash_closures_and_audit_logs.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Actualizar ENUM de users.role en 3 pasos (Web vs. Móvil)
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('ADMINISTRADOR','OPERARIO_LOGISTICO','SUPERVISOR_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR','OPERARIO_BODEGA','TRANSPORTISTA') NOT NULL DEFAULT 'ADMINISTRADOR'");

        DB::statement("UPDATE users SET role = 'SUPERVISOR_LOGISTICO' WHERE role = 'OPERARIO_LOGISTICO'");

        if (Schema::hasColumn('users', 'requested_role')) {
            DB::statement("UPDATE users SET requested_role = 'SUPERVISOR_LOGISTICO' WHERE requested_role = 'OPERARIO_LOGISTICO'");
        }

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('ADMINISTRADOR','SUPERVISOR_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR','OPERARIO_BODEGA','TRANSPORTISTA') NOT NULL DEFAULT 'ADMINISTRADOR'");

        if (Schema::hasColumn('users', 'identity_document')) {
            DB::table('users')
                ->where('identity_document', '||||||')
                ->update(['identity_document' => null]);
        }

        if (Schema::hasTable('company_settings') && Schema::hasColumn('company_settings', 'version')) {
            DB::table('company_settings')->update(['version' => '2.5.0']);
        }

        // 2. Crear tabla audit_logs (bitácora inmutable de acciones críticas)
        if (! Schema::hasTable('audit_logs')) {
            Schema::create('audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('action', 80);
                $table->string('model_type', 100);
                $table->unsignedBigInteger('model_id')->nullable();
                $table->json('old_values')->nullable();
                $table->json('new_values')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->string('user_agent', 255)->nullable();
                $table->timestamp('created_at')->useCurrent();

                $table->index(['action', 'created_at'], 'audit_action_created_idx');
                $table->index(['model_type', 'model_id'], 'audit_model_idx');
            });
        }

        // 3. Crear tabla cash_closures (actas inmutables de arqueo de efectivo por conductor/ruta)
        if (! Schema::hasTable('cash_closures')) {
            Schema::create('cash_closures', function (Blueprint $table) {
                $table->id();
                $table->foreignId('route_id')->nullable()->unique('cc_route_unique')->constrained('routes')->restrictOnDelete();
                $table->foreignId('driver_id')->constrained('users')->restrictOnDelete();
                $table->date('closure_date');
                $table->decimal('expected_cash', 12, 2);
                $table->decimal('counted_cash', 12, 2);
                $table->decimal('difference', 12, 2);
                $table->json('denominations');
                $table->text('notes')->nullable();
                $table->foreignId('closed_by')->constrained('users')->restrictOnDelete();
                $table->timestamp('closed_at');
                $table->timestamps();

                $table->index(['driver_id', 'closure_date'], 'cc_driver_date_idx');
            });
        }

        // 4. Crear tabla payments
        if (! Schema::hasTable('payments')) {
            Schema::create('payments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('order_id')->constrained('orders')->restrictOnDelete();
                $table->foreignId('route_id')->nullable()->constrained('routes')->nullOnDelete();
                $table->foreignId('driver_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('cash_closure_id')->nullable()->constrained('cash_closures')->nullOnDelete();
                $table->enum('method', ['cash', 'qr', 'transfer', 'credit']);
                $table->decimal('amount', 12, 2);
                $table->decimal('received_amount', 12, 2)->default(0);
                $table->decimal('change_due', 12, 2)->default(0);
                $table->string('reference', 120)->nullable();
                $table->string('proof_url', 255)->nullable();
                $table->string('signature_url', 255)->nullable();
                $table->string('client_event_id', 100)->nullable()->unique('pay_client_event_unique');
                $table->enum('status', ['recorded', 'verified', 'voided'])->default('recorded');
                $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('paid_at')->useCurrent();
                $table->timestamps();

                $table->index(['order_id', 'method'], 'pay_order_method_idx');
                $table->index(['driver_id', 'status'], 'pay_driver_status_idx');
            });
        }

        // 5. Enlazar orders.cash_closure_id para trazabilidad de liquidación de efectivo
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'cash_closure_id')) {
                $table->foreignId('cash_closure_id')
                    ->nullable()
                    ->after('reconciled_by')
                    ->constrained('cash_closures')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if (Schema::hasColumn('orders', 'cash_closure_id')) {
                $table->dropForeign(['cash_closure_id']);
                $table->dropColumn('cash_closure_id');
            }
        });

        Schema::dropIfExists('payments');
        Schema::dropIfExists('cash_closures');
        Schema::dropIfExists('audit_logs');

        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('ADMINISTRADOR','OPERARIO_LOGISTICO','SUPERVISOR_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR','OPERARIO_BODEGA','TRANSPORTISTA') NOT NULL DEFAULT 'ADMINISTRADOR'");
        DB::statement("UPDATE users SET role = 'OPERARIO_LOGISTICO' WHERE role IN ('SUPERVISOR_LOGISTICO','OPERARIO_BODEGA')");
        if (Schema::hasColumn('users', 'requested_role')) {
            DB::statement("UPDATE users SET requested_role = 'OPERARIO_LOGISTICO' WHERE requested_role IN ('SUPERVISOR_LOGISTICO','OPERARIO_BODEGA')");
        }
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('ADMINISTRADOR','OPERARIO_LOGISTICO','SUPERVISOR_PRODUCCION','CONTADOR','TRANSPORTISTA') NOT NULL DEFAULT 'ADMINISTRADOR'");
    }
};
```

### backend/database/migrations/2026_11_23_000019_phase4a_driver_sos_nullable_order.php

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('delivery_incidents')) {
            DB::statement('ALTER TABLE delivery_incidents DROP FOREIGN KEY delivery_incidents_order_id_foreign');
            DB::statement('ALTER TABLE delivery_incidents MODIFY COLUMN order_id BIGINT UNSIGNED NULL');
            DB::statement('ALTER TABLE delivery_incidents ADD CONSTRAINT delivery_incidents_order_id_foreign FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL');

            DB::statement('ALTER TABLE delivery_incidents DROP FOREIGN KEY delivery_incidents_route_id_foreign');
            DB::statement('ALTER TABLE delivery_incidents MODIFY COLUMN route_id BIGINT UNSIGNED NULL');
            DB::statement('ALTER TABLE delivery_incidents ADD CONSTRAINT delivery_incidents_route_id_foreign FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE SET NULL');
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('delivery_incidents')) {
            DB::statement('ALTER TABLE delivery_incidents DROP FOREIGN KEY delivery_incidents_order_id_foreign');
            DB::statement('ALTER TABLE delivery_incidents DROP FOREIGN KEY delivery_incidents_route_id_foreign');

            DB::table('delivery_incidents')->whereNull('order_id')->orWhereNull('route_id')->delete();

            DB::statement('ALTER TABLE delivery_incidents MODIFY COLUMN order_id BIGINT UNSIGNED NOT NULL');
            DB::statement('ALTER TABLE delivery_incidents ADD CONSTRAINT delivery_incidents_order_id_foreign FOREIGN KEY (order_id) REFERENCES orders(id)');

            DB::statement('ALTER TABLE delivery_incidents MODIFY COLUMN route_id BIGINT UNSIGNED NOT NULL');
            DB::statement('ALTER TABLE delivery_incidents ADD CONSTRAINT delivery_incidents_route_id_foreign FOREIGN KEY (route_id) REFERENCES routes(id)');
        }
    }
};
```

### backend/database/seeders/DatabaseSeeder.php

```php
<?php

namespace Database\Seeders;

use App\Models\Batch;
use App\Models\Client;
use App\Models\CompanySetting;
use App\Models\DeliveryIncident;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemLot;
use App\Models\Payment;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use App\Models\Route;
use App\Models\Supplier;
use App\Models\User;
use App\Services\InventoryMovementService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        // 1. Parámetros institucionales de planta (Popayán, Cauca)
        CompanySetting::updateOrCreate(
            ['id' => 1],
            [
                'company_name' => 'MICROMASTER B2B',
                'tax_id' => '901.456.789-1',
                'warehouse_address' => 'Parque Industrial Norte, Bodega 4, Popayán, Cauca',
                'phone' => '+57 602 823 4567',
                'email' => 'contacto@micromaster.com',
                'version' => '2.5.0',
                'environment' => 'Produccion',
            ]
        );

        // 2. Personal Corporativo (4 Roles Web + 3 Usuarios Exclusivos Móvil con contraseñas fuertes >=10 chars)
        $admin = User::create([
            'name' => 'Juan David Tombé',
            'email' => 'admin@micromaster.com',
            'password' => Hash::make('AdminMaster2026!'),
            'role' => User::ROLE_ADMINISTRADOR,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-ADM-001',
        ]);

        User::create([
            'name' => 'María Camila Palechor',
            'email' => 'logistica@micromaster.com',
            'password' => Hash::make('Logistica2026!'),
            'role' => User::ROLE_SUPERVISOR_LOGISTICO,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-LOG-002',
        ]);

        User::create([
            'name' => 'Kevin Jesús Millán',
            'email' => 'produccion@micromaster.com',
            'password' => Hash::make('Produccion2026!'),
            'role' => User::ROLE_SUPERVISOR_PRODUCCION,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-PRD-003',
        ]);

        User::create([
            'name' => 'Deiby Anderson Vitonco',
            'email' => 'contabilidad@micromaster.com',
            'password' => Hash::make('Contador2026!'),
            'role' => User::ROLE_CONTADOR,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-FIN-004',
        ]);

        // Roles exclusivos de App Móvil (Flutter) — bloqueados en Consola Web
        User::create([
            'name' => 'Julián Darío Muñoz',
            'email' => 'bodega1@micromaster.com',
            'password' => Hash::make('BodegaMob2026!'),
            'role' => User::ROLE_OPERARIO_BODEGA,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-BOD-005',
            'phone' => '+57 312 884 1102',
        ]);

        $driver1 = User::create([
            'name' => 'Andrés Rivas Castañeda',
            'email' => 'conductor1@micromaster.com',
            'password' => Hash::make('Conductor2026!'),
            'role' => User::ROLE_TRANSPORTISTA,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-TRN-006',
            'phone' => '+57 310 445 8890',
            'vehicle' => 'Camión Refrigerado Chevrolet NHR · KPR 482',
        ]);

        $driver2 = User::create([
            'name' => 'Laura Sofía Marín',
            'email' => 'conductor2@micromaster.com',
            'password' => Hash::make('Conductor2026!'),
            'role' => User::ROLE_TRANSPORTISTA,
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'approved_at' => $now,
            'approved_by' => $admin->id,
            'warehouse_site' => 'Planta Principal Popayán',
            'employee_code' => 'MM-TRN-007',
            'phone' => '+57 315 209 7741',
            'vehicle' => 'Furgón Térmico Isuzu NPR · MTR 917',
        ]);

        // 3. Maestros de Proveedores (Cauca & Valle del Cauca)
        $supCarnicos = Supplier::create([
            'name' => 'Frigorífico del Cauca S.A.S.',
            'tax_id' => '900.312.441-8',
            'sanitary_registry' => 'INVIMA-NSA-008412-2025',
            'contact_name' => 'Héctor Fabio Mosquera',
            'phone' => '+57 602 831 2200',
            'email' => 'despachos@frigorificocauca.co',
            'address' => 'Km 4 Vía Panamericana Norte, Popayán',
            'is_active' => true,
        ]);

        $supAvicola = Supplier::create([
            'name' => 'Avícola Santa María del Valle',
            'tax_id' => '890.514.209-3',
            'sanitary_registry' => 'INVIMA-NSA-004910-2024',
            'contact_name' => 'Mónica Lucía Velasco',
            'phone' => '+57 602 448 9100',
            'email' => 'calidad@avicolasantamaria.co',
            'address' => 'Parque Agroindustrial Santander de Quilichao',
            'is_active' => true,
        ]);

        $supGranos = Supplier::create([
            'name' => 'Molinos & Condimentos del Sur',
            'tax_id' => '817.004.889-5',
            'sanitary_registry' => 'INVIMA-RSA-002190-2025',
            'contact_name' => 'Oscar Eduardo Piamba',
            'phone' => '+57 318 770 4321',
            'email' => 'pedidos@molinosdelsur.co',
            'address' => 'Zona Industrial Lomas de Granada, Popayán',
            'is_active' => true,
        ]);

        $supEmpaques = Supplier::create([
            'name' => 'TermoEmpaques Industriales S.A.',
            'tax_id' => '901.119.334-2',
            'sanitary_registry' => 'CERT-BPE-7741',
            'contact_name' => 'Paula Andrea Cerón',
            'phone' => '+57 602 555 8741',
            'email' => 'b2b@termoempaques.co',
            'address' => 'Calle 25N # 6-80, Popayán',
            'is_active' => true,
        ]);

        // 4. Clientes B2B por Zonas de Popayán
        $clientCentro = Client::create([
            'business_name' => 'Restaurante La Casona Payanesa',
            'tax_id' => '900.881.201-4',
            'client_type' => 'restaurant',
            'delivery_zone' => 'Centro',
            'address' => 'Calle 4 # 6-38, Sector Histórico, Popayán',
            'phone_whatsapp' => '+57 314 612 9087',
            'email' => 'compras@lacasonapayanesa.co',
            'credit_limit' => 5000000.00,
            'credit_days' => 15,
            'is_active' => true,
        ]);

        $clientNorte = Client::create([
            'business_name' => 'Supermercado Campanario Express',
            'tax_id' => '901.204.512-9',
            'client_type' => 'supermarket',
            'delivery_zone' => 'Norte',
            'address' => 'Carrera 9 # 24AN-15, Campanario, Popayán',
            'phone_whatsapp' => '+57 311 334 5510',
            'email' => 'abastecimiento@campanarioexpress.co',
            'credit_limit' => 8000000.00,
            'credit_days' => 30,
            'is_active' => true,
        ]);

        $clientSur = Client::create([
            'business_name' => 'Cooperativa Alimentaria Esmeralda',
            'tax_id' => '817.009.440-1',
            'client_type' => 'cooperative',
            'delivery_zone' => 'Sur',
            'address' => 'Calle 17 # 15-42, La Esmeralda, Popayán',
            'phone_whatsapp' => '+57 316 901 2345',
            'email' => 'tesoreria@coopesmeralda.co',
            'credit_limit' => 6500000.00,
            'credit_days' => 15,
            'is_active' => true,
        ]);

        $clientOriente = Client::create([
            'business_name' => 'Asadero Brasa & Roble S.A.S.',
            'tax_id' => '900.741.992-6',
            'client_type' => 'restaurant',
            'delivery_zone' => 'Oriente',
            'address' => 'Carrera 2 # 18-90, Alfonso López, Popayán',
            'phone_whatsapp' => '+57 320 458 1122',
            'email' => 'cocina@brasaeroble.co',
            'credit_limit' => 2500000.00,
            'credit_days' => 0,
            'is_active' => true,
        ]);

        $clientOccidente = Client::create([
            'business_name' => 'Distribuidora Mayorista Panamericana',
            'tax_id' => '901.390.661-0',
            'client_type' => 'wholesaler',
            'delivery_zone' => 'Occidente',
            'address' => 'Transversal 9 # 5N-110, El Uvo, Popayán',
            'phone_whatsapp' => '+57 315 772 8899',
            'email' => 'logistica@mayoristapanamericana.co',
            'credit_limit' => 12000000.00,
            'credit_days' => 30,
            'is_active' => true,
        ]);

        // 5. Catálogo Maestro (Materias Primas, Empaques y Productos Terminados)
        $cerdo = Ingredient::create([
            'sku' => 'MP-CAR-001',
            'name' => 'Pulpa de Cerdo Magra',
            'item_type' => 'raw_material',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 18500.00,
            'min_stock' => 60.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Refrigeración 0°C a 4°C',
        ]);

        $pollo = Ingredient::create([
            'sku' => 'MP-POL-001',
            'name' => 'Pechuga de Pollo Fresca',
            'item_type' => 'raw_material',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 14800.00,
            'min_stock' => 50.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Refrigeración 0°C a 4°C',
        ]);

        $especias = Ingredient::create([
            'sku' => 'MP-ESP-001',
            'name' => 'Mix Condimento & Ajo Industrial',
            'item_type' => 'raw_material',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 24000.00,
            'min_stock' => 15.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Bodega seca máx. 20°C',
        ]);

        $aceite = Ingredient::create([
            'sku' => 'MP-ACE-001',
            'name' => 'Aceite Vegetal Oleína',
            'item_type' => 'raw_material',
            'unit' => 'litro',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 11500.00,
            'min_stock' => 30.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Bodega seca protegida de luz solar',
        ]);

        $sal = Ingredient::create([
            'sku' => 'MP-SAL-001',
            'name' => 'Sal Marina Refinada & Nitritos',
            'item_type' => 'raw_material',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 2200.00,
            'min_stock' => 20.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Bodega seca sobre estiba',
        ]);

        $bolsaVacio = Ingredient::create([
            'sku' => 'EMP-BOL-001',
            'name' => 'Bolsa Barrera al Vacío 1kg',
            'item_type' => 'packaging',
            'unit' => 'unidad',
            'measurement_mode' => 'unit',
            'cost_per_unit' => 450.00,
            'min_stock' => 200.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Área limpia de empaques',
        ]);

        $ptChorizo = Ingredient::create([
            'sku' => 'PT-CHO-001',
            'name' => 'Chorizo Artesanal del Cauca (Empaque 1kg)',
            'item_type' => 'finished_good',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 22500.00,
            'min_stock' => 40.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        $ptPechuga = Ingredient::create([
            'sku' => 'PT-POL-001',
            'name' => 'Pechuga Marinada Lista para Asar',
            'item_type' => 'finished_good',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 18200.00,
            'min_stock' => 35.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        // 6. Recetas Maestro BOM con Producto Terminado vinculado
        $recipeChorizo = Recipe::create([
            'name' => 'Fórmula Chorizo Artesanal del Cauca',
            'waste_percentage' => 4.50,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 25,
            'waste_tolerance_pct' => 6.00,
            'output_ingredient_id' => $ptChorizo->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizo->id, 'ingredient_id' => $cerdo->id, 'quantity' => 0.9000, 'unit_cost' => 18500.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizo->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0600, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizo->id, 'ingredient_id' => $sal->id, 'quantity' => 0.0250, 'unit_cost' => 2200.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizo->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

        $recipePollo = Recipe::create([
            'name' => 'Fórmula Pechuga Marinada Comercial',
            'waste_percentage' => 3.50,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 18,
            'waste_tolerance_pct' => 5.00,
            'output_ingredient_id' => $ptPechuga->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipePollo->id, 'ingredient_id' => $pollo->id, 'quantity' => 0.9200, 'unit_cost' => 14800.00]);
        RecipeIngredient::create(['recipe_id' => $recipePollo->id, 'ingredient_id' => $aceite->id, 'quantity' => 0.0500, 'unit_cost' => 11500.00]);
        RecipeIngredient::create(['recipe_id' => $recipePollo->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0400, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipePollo->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

        // 7. Lotes FEFO Activos (MP, Empaques y PT) + Kardex Inicial
        $batchCerdo = Batch::create([
            'ingredient_id' => $cerdo->id,
            'supplier_id' => $supCarnicos->id,
            'batch_code' => 'MP-CRD-2601',
            'supplier_name' => $supCarnicos->name,
            'storage_zone' => 'Cava-Fría-01',
            'qr_code_hash' => 'MM-QR-CRD-2601',
            'quantity' => 180.0000,
            'initial_quantity' => 220.0000,
            'unit_cost' => 18500.00,
            'expiration_date' => $now->copy()->addDays(14),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(3),
        ]);

        $batchPollo = Batch::create([
            'ingredient_id' => $pollo->id,
            'supplier_id' => $supAvicola->id,
            'batch_code' => 'MP-POL-2601',
            'supplier_name' => $supAvicola->name,
            'storage_zone' => 'Cava-Fría-01',
            'qr_code_hash' => 'MM-QR-POL-2601',
            'quantity' => 140.0000,
            'initial_quantity' => 150.0000,
            'unit_cost' => 14800.00,
            'expiration_date' => $now->copy()->addDays(6),
            'status' => 'warning',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        $batchEspecias = Batch::create([
            'ingredient_id' => $especias->id,
            'supplier_id' => $supGranos->id,
            'batch_code' => 'MP-ESP-2601',
            'supplier_name' => $supGranos->name,
            'storage_zone' => 'Secos-A1',
            'qr_code_hash' => 'MM-QR-ESP-2601',
            'quantity' => 45.0000,
            'initial_quantity' => 50.0000,
            'unit_cost' => 24000.00,
            'expiration_date' => $now->copy()->addDays(120),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(10),
        ]);

        $batchAceite = Batch::create([
            'ingredient_id' => $aceite->id,
            'supplier_id' => $supGranos->id,
            'batch_code' => 'MP-ACE-2601',
            'supplier_name' => $supGranos->name,
            'storage_zone' => 'Secos-A1',
            'qr_code_hash' => 'MM-QR-ACE-2601',
            'quantity' => 80.0000,
            'initial_quantity' => 100.0000,
            'unit_cost' => 11500.00,
            'expiration_date' => $now->copy()->addDays(90),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(12),
        ]);

        $batchSal = Batch::create([
            'ingredient_id' => $sal->id,
            'supplier_id' => $supGranos->id,
            'batch_code' => 'MP-SAL-2601',
            'supplier_name' => $supGranos->name,
            'storage_zone' => 'Secos-A2',
            'qr_code_hash' => 'MM-QR-SAL-2601',
            'quantity' => 60.0000,
            'initial_quantity' => 60.0000,
            'unit_cost' => 2200.00,
            'expiration_date' => $now->copy()->addDays(365),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(15),
        ]);

        $batchBolsa = Batch::create([
            'ingredient_id' => $bolsaVacio->id,
            'supplier_id' => $supEmpaques->id,
            'batch_code' => 'EMP-VAC-2601',
            'supplier_name' => $supEmpaques->name,
            'storage_zone' => 'Empaques-B1',
            'qr_code_hash' => 'MM-QR-EMP-2601',
            'quantity' => 950.0000,
            'initial_quantity' => 1000.0000,
            'unit_cost' => 450.00,
            'expiration_date' => $now->copy()->addDays(540),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(20),
        ]);

        $batchPtChorizo = Batch::create([
            'ingredient_id' => $ptChorizo->id,
            'supplier_id' => null,
            'batch_code' => 'PT-CHO-261120',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTCHO-01',
            'quantity' => 85.0000,
            'initial_quantity' => 150.0000,
            'unit_cost' => 22100.00,
            'expiration_date' => $now->copy()->addDays(22),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        $batchPtPechuga = Batch::create([
            'ingredient_id' => $ptPechuga->id,
            'supplier_id' => null,
            'batch_code' => 'PT-POL-261120',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTPOL-01',
            'quantity' => 70.0000,
            'initial_quantity' => 110.0000,
            'unit_cost' => 17950.00,
            'expiration_date' => $now->copy()->addDays(15),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(1),
        ]);

        foreach ([$batchCerdo, $batchPollo, $batchEspecias, $batchAceite, $batchSal, $batchBolsa, $batchPtChorizo, $batchPtPechuga] as $seededBatch) {
            InventoryMovementService::record(
                $seededBatch,
                'in',
                (float) $seededBatch->initial_quantity,
                'InitialStock',
                $seededBatch->id,
                "Ingreso inicial en Kardex de lote {$seededBatch->batch_code}",
                $admin->id
            );
        }

        // 8. Órdenes de Compra Pendientes en Muelle
        $po1 = PurchaseOrder::create([
            'code' => 'OC-2026-101',
            'supplier_id' => $supCarnicos->id,
            'supplier_name' => $supCarnicos->name,
            'invoice_number' => 'FE-88412',
            'expected_date' => $now->copy()->addDay(),
            'status' => 'pending',
            'notes' => 'Cadena de frío verificada en báscula certificada.',
        ]);
        PurchaseOrderItem::create(['purchase_order_id' => $po1->id, 'ingredient_id' => $cerdo->id, 'expected_quantity' => 250]);

        $po2 = PurchaseOrder::create([
            'code' => 'OC-2026-102',
            'supplier_id' => $supAvicola->id,
            'supplier_name' => $supAvicola->name,
            'invoice_number' => 'FE-54901',
            'expected_date' => $now->copy()->addDays(2),
            'status' => 'pending',
            'notes' => 'Entrega primera hora 06:30 AM muelle refrigerado.',
        ]);
        PurchaseOrderItem::create(['purchase_order_id' => $po2->id, 'ingredient_id' => $pollo->id, 'expected_quantity' => 180]);

        $po3 = PurchaseOrder::create([
            'code' => 'OC-2026-103',
            'supplier_id' => $supEmpaques->id,
            'supplier_name' => $supEmpaques->name,
            'invoice_number' => 'FE-12087',
            'expected_date' => $now->copy()->addDays(3),
            'status' => 'pending',
        ]);
        PurchaseOrderItem::create(['purchase_order_id' => $po3->id, 'ingredient_id' => $bolsaVacio->id, 'expected_quantity' => 1500]);

        // 9. Rutas de Reparto por Zona en Popayán (sin telemetría GPS ficticia)
        $routeCentro = Route::create([
            'driver_id' => $driver1->id,
            'route_code' => 'RTE-POP-001',
            'destination' => 'Zona Centro & Sector Histórico - Popayán',
            'delivery_zone' => 'Centro',
            'origin_label' => 'Planta Principal Popayán',
            'status' => Route::STATUS_IN_PROGRESS,
            'scheduled_date' => $now->toDateString(),
        ]);

        $routeNorte = Route::create([
            'driver_id' => $driver2->id,
            'route_code' => 'RTE-POP-002',
            'destination' => 'Zona Norte & Campanario - Popayán',
            'delivery_zone' => 'Norte',
            'origin_label' => 'Planta Principal Popayán',
            'status' => Route::STATUS_PENDING,
            'scheduled_date' => $now->toDateString(),
        ]);

        $routeSur = Route::create([
            'driver_id' => $driver1->id,
            'route_code' => 'RTE-POP-003',
            'destination' => 'Zona Sur & La Esmeralda - Popayán',
            'delivery_zone' => 'Sur',
            'origin_label' => 'Planta Principal Popayán',
            'status' => Route::STATUS_COMPLETED,
            'scheduled_date' => $now->copy()->subDay()->toDateString(),
            'closed_at' => $now->copy()->subHours(5),
        ]);

        // 10. Pedidos B2B + Ítems + Trazabilidad de Lotes + Pagos Reales
        // Pedido 1 (Entregado y pagado en efectivo, perteneciente a RTE-POP-001 lista para arqueo)
        $order1 = Order::create([
            'route_id' => $routeCentro->id,
            'driver_id' => $driver1->id,
            'client_id' => $clientCentro->id,
            'destination' => $clientCentro->address,
            'delivery_zone' => 'Centro',
            'source_channel' => 'b2b_portal',
            'client_name' => $clientCentro->business_name,
            'status' => 'delivered',
            'payment_method' => 'cash',
            'payment_status' => 'confirmed',
            'amount' => 700000.00,
            'received_amount' => 700000.00,
            'change_due' => 0.00,
        ]);
        $oi1 = OrderItem::create([
            'order_id' => $order1->id,
            'ingredient_id' => $ptChorizo->id,
            'quantity_ordered' => 25.0000,
            'quantity_dispatched' => 25.0000,
            'quantity_delivered' => 25.0000,
            'unit_price' => 28000.00,
            'unit_cost_snapshot' => 22100.00,
            'subtotal' => 700000.00,
        ]);
        OrderItemLot::create([
            'order_item_id' => $oi1->id,
            'batch_id' => $batchPtChorizo->id,
            'quantity_dispatched' => 25.0000,
            'unit_cost' => 22100.00,
        ]);
        InventoryMovementService::record(
            $batchPtChorizo,
            'out_sale',
            25.0000,
            'Order',
            $order1->id,
            "Despacho B2B pedido #PED-{$order1->id} ({$clientCentro->business_name})",
            $driver1->id
        );
        Payment::create([
            'order_id' => $order1->id,
            'route_id' => $routeCentro->id,
            'driver_id' => $driver1->id,
            'method' => 'cash',
            'amount' => 700000.00,
            'received_amount' => 700000.00,
            'change_due' => 0.00,
            'status' => Payment::STATUS_RECORDED,
            'recorded_by' => $driver1->id,
            'paid_at' => $now->copy()->subHours(2),
        ]);

        // Pedido 2 (Entregado por transferencia Bancolombia en RTE-POP-001 para probar conciliación)
        $order2 = Order::create([
            'route_id' => $routeCentro->id,
            'driver_id' => $driver1->id,
            'client_id' => $clientOriente->id,
            'destination' => $clientOriente->address,
            'delivery_zone' => 'Centro',
            'source_channel' => 'whatsapp',
            'client_name' => $clientOriente->business_name,
            'status' => 'delivered',
            'payment_method' => 'transfer',
            'payment_status' => 'confirmed',
            'amount' => 440000.00,
            'received_amount' => 440000.00,
            'change_due' => 0.00,
            'bank_name' => 'Bancolombia',
            'bank_reference' => 'BNC-994810',
            'is_bank_reconciled' => false,
        ]);
        $oi2 = OrderItem::create([
            'order_id' => $order2->id,
            'ingredient_id' => $ptPechuga->id,
            'quantity_ordered' => 20.0000,
            'quantity_dispatched' => 20.0000,
            'quantity_delivered' => 20.0000,
            'unit_price' => 22000.00,
            'unit_cost_snapshot' => 17950.00,
            'subtotal' => 440000.00,
        ]);
        OrderItemLot::create([
            'order_item_id' => $oi2->id,
            'batch_id' => $batchPtPechuga->id,
            'quantity_dispatched' => 20.0000,
            'unit_cost' => 17950.00,
        ]);
        InventoryMovementService::record(
            $batchPtPechuga,
            'out_sale',
            20.0000,
            'Order',
            $order2->id,
            "Despacho B2B pedido #PED-{$order2->id} ({$clientOriente->business_name})",
            $driver1->id
        );
        Payment::create([
            'order_id' => $order2->id,
            'route_id' => $routeCentro->id,
            'driver_id' => $driver1->id,
            'method' => 'transfer',
            'amount' => 440000.00,
            'received_amount' => 440000.00,
            'change_due' => 0.00,
            'reference' => 'BNC-994810',
            'status' => Payment::STATUS_RECORDED,
            'recorded_by' => $driver1->id,
            'paid_at' => $now->copy()->subHour(),
        ]);

        // Pedido 3 (Asignado a RTE-POP-002 Norte con crédito corporativo)
        $order3 = Order::create([
            'route_id' => $routeNorte->id,
            'driver_id' => $driver2->id,
            'client_id' => $clientNorte->id,
            'destination' => $clientNorte->address,
            'delivery_zone' => 'Norte',
            'source_channel' => 'web_admin',
            'client_name' => $clientNorte->business_name,
            'status' => 'assigned',
            'payment_method' => 'credit',
            'payment_status' => 'pending',
            'credit_days' => 30,
            'amount' => 1000000.00,
            'received_amount' => 0.00,
            'change_due' => 0.00,
        ]);
        $oi3a = OrderItem::create([
            'order_id' => $order3->id,
            'ingredient_id' => $ptChorizo->id,
            'quantity_ordered' => 20.0000,
            'quantity_dispatched' => 20.0000,
            'quantity_delivered' => 0.0000,
            'unit_price' => 28000.00,
            'unit_cost_snapshot' => 22100.00,
            'subtotal' => 560000.00,
        ]);
        $oi3b = OrderItem::create([
            'order_id' => $order3->id,
            'ingredient_id' => $ptPechuga->id,
            'quantity_ordered' => 20.0000,
            'quantity_dispatched' => 20.0000,
            'quantity_delivered' => 0.0000,
            'unit_price' => 22000.00,
            'unit_cost_snapshot' => 17950.00,
            'subtotal' => 440000.00,
        ]);
        OrderItemLot::create([
            'order_item_id' => $oi3a->id,
            'batch_id' => $batchPtChorizo->id,
            'quantity_dispatched' => 20.0000,
            'unit_cost' => 22100.00,
        ]);
        InventoryMovementService::record(
            $batchPtChorizo,
            'out_sale',
            20.0000,
            'Order',
            $order3->id,
            "Despacho B2B pedido #PED-{$order3->id} ({$clientNorte->business_name})",
            $driver2->id
        );
        OrderItemLot::create([
            'order_item_id' => $oi3b->id,
            'batch_id' => $batchPtPechuga->id,
            'quantity_dispatched' => 20.0000,
            'unit_cost' => 17950.00,
        ]);
        InventoryMovementService::record(
            $batchPtPechuga,
            'out_sale',
            20.0000,
            'Order',
            $order3->id,
            "Despacho B2B pedido #PED-{$order3->id} ({$clientNorte->business_name})",
            $driver2->id
        );

        // Pedido 4 (Entregado en Sur - ruta cerrada ayer, pendiente de liquidación o completado)
        $order4 = Order::create([
            'route_id' => $routeSur->id,
            'driver_id' => $driver1->id,
            'client_id' => $clientSur->id,
            'destination' => $clientSur->address,
            'delivery_zone' => 'Sur',
            'source_channel' => 'b2b_portal',
            'client_name' => $clientSur->business_name,
            'status' => 'delivered',
            'payment_method' => 'cash',
            'payment_status' => 'completed',
            'amount' => 560000.00,
            'received_amount' => 600000.00,
            'change_due' => 40000.00,
        ]);
        $oi4 = OrderItem::create([
            'order_id' => $order4->id,
            'ingredient_id' => $ptChorizo->id,
            'quantity_ordered' => 20.0000,
            'quantity_dispatched' => 20.0000,
            'quantity_delivered' => 20.0000,
            'unit_price' => 28000.00,
            'unit_cost_snapshot' => 22100.00,
            'subtotal' => 560000.00,
        ]);
        OrderItemLot::create([
            'order_item_id' => $oi4->id,
            'batch_id' => $batchPtChorizo->id,
            'quantity_dispatched' => 20.0000,
            'unit_cost' => 22100.00,
        ]);
        InventoryMovementService::record(
            $batchPtChorizo,
            'out_sale',
            20.0000,
            'Order',
            $order4->id,
            "Despacho B2B pedido #PED-{$order4->id} ({$clientSur->business_name})",
            $driver1->id
        );
        Payment::create([
            'order_id' => $order4->id,
            'route_id' => $routeSur->id,
            'driver_id' => $driver1->id,
            'method' => 'cash',
            'amount' => 560000.00,
            'received_amount' => 600000.00,
            'change_due' => 40000.00,
            'status' => Payment::STATUS_VERIFIED,
            'recorded_by' => $driver1->id,
            'paid_at' => $now->copy()->subHours(7),
        ]);

        // Pedido 5 (Pendiente sin ruta asignada - Occidente)
        $order5 = Order::create([
            'route_id' => null,
            'driver_id' => null,
            'client_id' => $clientOccidente->id,
            'destination' => $clientOccidente->address,
            'delivery_zone' => 'Occidente',
            'source_channel' => 'b2b_portal',
            'client_name' => $clientOccidente->business_name,
            'status' => 'pending',
            'payment_method' => 'qr',
            'payment_status' => 'pending',
            'amount' => 840000.00,
            'received_amount' => 0.00,
            'change_due' => 0.00,
        ]);
        OrderItem::create([
            'order_id' => $order5->id,
            'ingredient_id' => $ptChorizo->id,
            'quantity_ordered' => 30.0000,
            'quantity_dispatched' => 0.0000,
            'quantity_delivered' => 0.0000,
            'unit_price' => 28000.00,
            'unit_cost_snapshot' => 22100.00,
            'subtotal' => 840000.00,
        ]);

        // 11. Novedades de Entrega (sin coordenadas GPS ficticias)
        DeliveryIncident::create([
            'order_id' => $order3->id,
            'route_id' => $routeNorte->id,
            'driver_id' => $driver2->id,
            'type' => DeliveryIncident::TYPE_WRONG_ADDRESS,
            'description' => 'Ingreso por muelle posterior de Campanario Express habilitado únicamente antes de las 10:00 AM.',
            'status' => DeliveryIncident::STATUS_OPEN,
            'reported_at' => $now->copy()->subMinutes(45),
        ]);

        DeliveryIncident::create([
            'order_id' => $order4->id,
            'route_id' => $routeSur->id,
            'driver_id' => $driver1->id,
            'type' => DeliveryIncident::TYPE_CLIENT_NOT_FOUND,
            'description' => 'Bodega cerrada inicialmente; coordinador zonal autorizó entrega 20 minutos después.',
            'status' => DeliveryIncident::STATUS_RESOLVED,
            'resolution' => 'Entregado y recibido a satisfacción por jefe de bodega de Cooperativa Esmeralda.',
            'reported_at' => $now->copy()->subHours(8),
            'resolved_at' => $now->copy()->subHours(7),
        ]);
    }
}
```

## 4. Modelos Eloquent

### backend/app/Models/ApprovalRequest.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApprovalRequest extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'PENDING';
    public const STATUS_APPROVED = 'APPROVED';
    public const STATUS_REJECTED = 'REJECTED';

    protected $fillable = [
        'event_type',
        'title',
        'description',
        'amount',
        'severity',
        'status',
        'requester_id',
        'reviewed_by',
        'reference_type',
        'reference_id',
        'admin_comment',
        'reviewed_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'reviewed_at' => 'datetime',
    ];

    public function requester()
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
```

### backend/app/Models/AuditLog.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'action',
        'model_type',
        'model_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'created_at',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
```

### backend/app/Models/Batch.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Batch extends Model
{
    use HasFactory;

    // Llenado de CRUDs: campos permitidos para crear y actualizar lotes de inventario en la tabla batches
    protected $fillable = [
        'ingredient_id',
        'supplier_id',
        'batch_code',
        'supplier_name',
        'storage_zone',
        'qr_code_hash',
        'quantity',
        'initial_quantity',
        'unit_cost',
        'supplier_batch_code',
        'gross_weight',
        'tare_weight',
        'expiration_date',
        'status',
        'is_quarantined',
        'quarantine_reason',
        'quality_status',
        'purchase_order_code',
        'received_at',
    ];

    // Relaciones del modelo (belongsTo): cada lote pertenece a un insumo de la tabla ingredients
    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    public function productionConsumptions()
    {
        return $this->hasMany(ProductionLotConsumption::class, 'raw_batch_id');
    }

    public function productionOrder()
    {
        return $this->hasOne(ProductionOrder::class, 'output_batch_id');
    }

    public function orderItemLots()
    {
        return $this->hasMany(OrderItemLot::class);
    }

    public function deliveryReturns()
    {
        return $this->hasMany(DeliveryReturn::class);
    }

    protected $casts = [
        'quantity' => 'decimal:4',
        'initial_quantity' => 'decimal:4',
        'unit_cost' => 'decimal:2',
        'gross_weight' => 'decimal:4',
        'tare_weight' => 'decimal:4',
        'expiration_date' => 'date',
        'received_at' => 'datetime',
        'is_quarantined' => 'boolean',
    ];

    protected $appends = [
        'status_color',
        'days_to_expire',
        'remaining_percentage',
        'unit_cost',
        'total_value',
    ];

    public function getUnitCostAttribute(): float
    {
        if (isset($this->attributes['unit_cost']) && $this->attributes['unit_cost'] !== null) {
            return (float) $this->attributes['unit_cost'];
        }

        return (float) ($this->ingredient?->cost_per_unit ?? 0);
    }

    public function getTotalValueAttribute(): float
    {
        $cost = $this->unit_cost;
        return round((float) $this->quantity * $cost, 2);
    }

    public function getStatusColorAttribute(): string
    {
        return match ($this->status) {
            'critical' => '#FF0000',
            'warning' => '#F09163',
            default => '#CCFF00',
        };
    }

    public function getDaysToExpireAttribute(): int
    {
        return (int) now()->diffInDays($this->expiration_date, false);
    }

    public function getRemainingPercentageAttribute(): float
    {
        $initial = (float) $this->initial_quantity;

        return $initial > 0 ? round(((float) $this->quantity / $initial) * 100, 1) : 100.0;
    }

    public static function fefoStatusFor($expirationDate): string
    {
        $days = (int) now()->diffInDays($expirationDate, false);

        if ($days < 0) {
            return 'critical';
        }

        return $days <= 7 ? 'warning' : 'optimal';
    }
}
```

### backend/app/Models/CashClosure.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CashClosure extends Model
{
    use HasFactory;

    protected $fillable = [
        'route_id',
        'driver_id',
        'closure_date',
        'expected_cash',
        'counted_cash',
        'difference',
        'denominations',
        'notes',
        'closed_by',
        'closed_at',
    ];

    protected $casts = [
        'closure_date' => 'date',
        'expected_cash' => 'decimal:2',
        'counted_cash' => 'decimal:2',
        'difference' => 'decimal:2',
        'denominations' => 'array',
        'closed_at' => 'datetime',
    ];

    public function route()
    {
        return $this->belongsTo(Route::class);
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function closedBy()
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
```

### backend/app/Models/Client.php

```php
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
```

### backend/app/Models/CompanySetting.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanySetting extends Model
{
    protected $fillable = [
        'company_name',
        'tax_id',
        'warehouse_address',
        'phone',
        'email',
        'version',
        'environment',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    public static function current(): self
    {
        return static::firstOrCreate(
            ['id' => 1],
            [
                'company_name' => 'MICROMASTER B2B',
                'tax_id' => '901.456.789-1',
                'warehouse_address' => 'Cra. 45 # 12-40, Bodega Central, Popayán',
                'phone' => '+57 604 123 4567',
                'email' => 'contacto@micromaster.com',
                'version' => '2.5.0',
                'environment' => 'Produccion',
            ]
        );
    }
}
```

### backend/app/Models/DeliveryIncident.php

```php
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
```

### backend/app/Models/DeliveryReturn.php

```php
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
```

### backend/app/Models/DriverLocation.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DriverLocation extends Model
{
    protected $table = 'driver_locations';

    protected $fillable = [
        'driver_id',
        'latitude',
        'longitude',
        'speed_kmh',
        'heading',
        'recorded_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'speed_kmh' => 'decimal:2',
        'heading' => 'decimal:2',
        'recorded_at' => 'datetime',
    ];

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function ageSeconds(): int
    {
        return (int) $this->recorded_at->diffInSeconds(now());
    }

    public function signal(): string
    {
        $age = $this->ageSeconds();

        if ($age <= 30) {
            return 'live';
        }

        return $age <= 120 ? 'weak' : 'stale';
    }
}
```

### backend/app/Models/FloorWaste.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FloorWaste extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'ingredient_id',
        'quantity',
        'unit',
        'unit_cost',
        'total_cost',
        'reason',
        'notes',
    ];

    protected $casts = [
        'quantity' => 'decimal:4',
        'unit_cost' => 'decimal:2',
        'total_cost' => 'decimal:2',
    ];

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
```

### backend/app/Models/Ingredient.php

```php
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
```

### backend/app/Models/InventoryMovement.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InventoryMovement extends Model
{
    use HasFactory;

    protected $table = 'inventory_movements';

    protected $fillable = [
        'batch_id',
        'ingredient_id',
        'type',
        'quantity',
        'unit_cost',
        'total_cost',
        'reference_type',
        'reference_id',
        'user_id',
        'notes',
        'occurred_at',
    ];

    protected $casts = [
        'quantity' => 'decimal:4',
        'unit_cost' => 'decimal:2',
        'total_cost' => 'decimal:2',
        'occurred_at' => 'datetime',
    ];

    public function batch()
    {
        return $this->belongsTo(Batch::class);
    }

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
```

### backend/app/Models/InventorySnapshot.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InventorySnapshot extends Model
{
    use HasFactory;

    protected $fillable = [
        'period',
        'total_valuation',
        'total_stock',
        'valuation_data',
        'closed_by',
        'status',
        'notes',
    ];

    protected $casts = [
        'total_valuation' => 'decimal:2',
        'total_stock' => 'decimal:4',
        'valuation_data' => 'array',
    ];

    public function closedBy()
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function closedByUser()
    {
        return $this->belongsTo(User::class, 'closed_by');
    }
}
```

### backend/app/Models/Order.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    // Llenado de CRUDs: campos permitidos para crear y actualizar pedidos en la tabla orders
    protected $fillable = [
        'route_id',
        'driver_id',
        'client_id',
        'destination',
        'delivery_zone',
        'source_channel',
        'external_order_id',
        'idempotency_key',
        'latitude',
        'longitude',
        'client_name',
        'status',
        'payment_method',
        'payment_status',
        'otp_code',
        'amount',
        'received_amount',
        'change_due',
        'is_bank_reconciled',
        'bank_name',
        'bank_reference',
        'transfer_proof_url',
        'signature_url',
        'pod_photo_url',
        'bank_fee',
        'reconciled_at',
        'reconciled_by',
        'cash_closure_id',
        'credit_days',
        'contingency',
        'contingency_reason',
    ];

    // Relaciones del modelo (igual que en adminSena): un pedido pertenece a una ruta, un conductor y puede tener novedades
    public function route()
    {
        return $this->belongsTo(Route::class);
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function returns()
    {
        return $this->hasMany(DeliveryReturn::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function cashClosure()
    {
        return $this->belongsTo(CashClosure::class);
    }

    public function reconciledBy()
    {
        return $this->belongsTo(User::class, 'reconciled_by');
    }

    public function incidents()
    {
        return $this->hasMany(DeliveryIncident::class);
    }

    protected $casts = [
        'amount' => 'decimal:2',
        'received_amount' => 'decimal:2',
        'change_due' => 'decimal:2',
        'bank_fee' => 'decimal:2',
        'is_bank_reconciled' => 'boolean',
        'reconciled_at' => 'datetime',
        'contingency' => 'boolean',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    protected $appends = ['payment_status_label', 'status_label'];

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            'pending' => 'Pendiente',
            'assigned' => 'Asignado',
            'in_transit' => 'En Tránsito',
            'delivered' => 'Entregado',
            'cancelled' => 'Cancelado',
            default => ucfirst((string) $this->status),
        };
    }

    public function getPaymentStatusLabelAttribute(): string
    {
        return match ($this->payment_status) {
            'pending' => 'Pendiente',
            'confirmed' => 'Confirmado',
            'completed' => 'Completado',
            'refunded' => 'Reembolsado',
            default => ucfirst($this->payment_status),
        };
    }
}
```

### backend/app/Models/OrderItem.php

```php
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
```

### backend/app/Models/OrderItemLot.php

```php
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
```

### backend/app/Models/Payment.php

```php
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
```

### backend/app/Models/ProductionLotConsumption.php

```php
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
```

### backend/app/Models/ProductionOrder.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductionOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_code',
        'recipe_id',
        'supervisor_id',
        'target_quantity',
        'target_unit',
        'actual_quantity',
        'physical_waste_kg',
        'invisible_waste_kg',
        'theoretical_cost',
        'real_cost',
        'real_unit_cost',
        'status',
        'bom_snapshot',
        'consumed_items',
        'output_batch_id',
        'notes',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'target_quantity' => 'decimal:4',
        'actual_quantity' => 'decimal:4',
        'physical_waste_kg' => 'decimal:4',
        'invisible_waste_kg' => 'decimal:4',
        'theoretical_cost' => 'decimal:2',
        'real_cost' => 'decimal:2',
        'real_unit_cost' => 'decimal:2',
        'bom_snapshot' => 'array',
        'consumed_items' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function recipe()
    {
        return $this->belongsTo(Recipe::class);
    }

    public function supervisor()
    {
        return $this->belongsTo(User::class, 'supervisor_id');
    }

    public function outputBatch()
    {
        return $this->belongsTo(Batch::class, 'output_batch_id');
    }

    public function lotConsumptions()
    {
        return $this->hasMany(ProductionLotConsumption::class);
    }
}
```

### backend/app/Models/PurchaseOrder.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrder extends Model
{
    use HasFactory;

    // Llenado de CRUDs: campos permitidos para ordenes de compra de proveedores en la tabla purchase_orders
    protected $fillable = [
        'code',
        'supplier_id',
        'supplier_name',
        'invoice_number',
        'invoice_file_path',
        'expected_date',
        'status',
        'notes',
    ];

    public function supplier()
    {
        return $this->belongsTo(Supplier::class);
    }

    // Relaciones del modelo (hasMany): una orden de compra contiene varios insumos esperados
    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    protected $casts = [
        'expected_date' => 'date',
    ];
}
```

### backend/app/Models/PurchaseOrderItem.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrderItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'purchase_order_id',
        'ingredient_id',
        'expected_quantity',
    ];

    protected $casts = [
        'expected_quantity' => 'decimal:4',
    ];

    public function purchaseOrder()
    {
        return $this->belongsTo(PurchaseOrder::class);
    }

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }
}
```

### backend/app/Models/Recipe.php

```php
<?php

namespace App\Models;

use App\Services\UnitConversionService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Validation\ValidationException;

class Recipe extends Model
{
    use HasFactory, SoftDeletes;

    // Llenado de CRUDs: campos permitidos para crear y actualizar recetas en la tabla recipes
    protected $fillable = [
        'name',
        'waste_percentage',
        'base_yield_kg',
        'shelf_life_days',
        'waste_tolerance_pct',
        'output_ingredient_id',
    ];

    // Relaciones del modelo (belongsToMany): una receta tiene varios insumos asociados en la tabla pivote recipe_ingredient
    public function ingredients()
    {
        return $this->belongsToMany(Ingredient::class, 'recipe_ingredient')
            ->withPivot('quantity', 'unit', 'unit_cost')
            ->withTimestamps();
    }

    public function outputIngredient()
    {
        return $this->belongsTo(Ingredient::class, 'output_ingredient_id');
    }

    protected $casts = [
        'waste_percentage' => 'decimal:2',
        'base_yield_kg' => 'decimal:4',
        'shelf_life_days' => 'integer',
        'waste_tolerance_pct' => 'decimal:2',
    ];

    protected $appends = ['total_cost'];

    public function getTotalCostAttribute(): float
    {
        $total = $this->ingredients->sum(function ($ingredient) {
            $qty = (float) $ingredient->pivot->quantity;
            $fromUnit = $ingredient->pivot->unit ?: $ingredient->unit;
            try {
                $qtyInBase = UnitConversionService::convert($qty, (string) $fromUnit, (string) $ingredient->unit);
            } catch (ValidationException $e) {
                $qtyInBase = $qty;
            }

            return $qtyInBase * (float) $ingredient->pivot->unit_cost;
        });

        return round($total * (1 + ((float) $this->waste_percentage / 100)), 2);
    }

    public function getCostPerKgAttribute(float $quantityKg): float
    {
        if ($quantityKg <= 0) {
            return 0;
        }

        return $this->totalCost / $quantityKg;
    }

    public function getStockCheckAttribute(): array
    {
        $today = now()->toDateString();

        $items = $this->ingredients->map(function ($ingredient) use ($today) {
            $pivotQty = (float) $ingredient->pivot->quantity;
            $fromUnit = $ingredient->pivot->unit ?: $ingredient->unit;

            try {
                $required = UnitConversionService::convert($pivotQty, (string) $fromUnit, (string) $ingredient->unit);
            } catch (ValidationException $e) {
                $required = $pivotQty;
            }

            $available = (float) Batch::where('ingredient_id', $ingredient->id)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->sum('quantity');

            $diff = round($available - $required, 4);

            return [
                'ingredient_id' => $ingredient->id,
                'name' => $ingredient->name,
                'unit' => $ingredient->unit,
                'required' => $required,
                'available' => round($available, 4),
                'difference' => $diff,
                'enough' => $diff >= 0,
                'missing_quantity' => $diff < 0 ? round(abs($diff), 4) : 0.0,
            ];
        })->values();

        $missing = $items->filter(fn ($i) => ! $i['enough'])->values();
        $sufficient = $missing->isEmpty();

        return [
            'sufficient' => $sufficient,
            'status' => $sufficient ? 'sufficient' : 'insufficient',
            'label' => $sufficient ? 'Insumos Suficientes' : 'Insumos Insuficientes',
            'items' => $items->all(),
            'missing' => $missing->all(),
        ];
    }
}
```

### backend/app/Models/RecipeIngredient.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RecipeIngredient extends Model
{
    use HasFactory;

    protected $table = 'recipe_ingredient';

    protected $fillable = [
        'recipe_id',
        'ingredient_id',
        'quantity',
        'unit_cost',
    ];

    protected $casts = [
        'quantity' => 'decimal:4',
        'unit_cost' => 'decimal:2',
    ];

    public function ingredient()
    {
        return $this->belongsTo(Ingredient::class);
    }

    public function recipe()
    {
        return $this->belongsTo(Recipe::class);
    }
}
```

### backend/app/Models/Route.php

```php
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
```

### backend/app/Models/Supplier.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Supplier extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'tax_id',
        'sanitary_registry',
        'contact_name',
        'phone',
        'email',
        'address',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function purchaseOrders()
    {
        return $this->hasMany(PurchaseOrder::class);
    }

    public function batches()
    {
        return $this->hasMany(Batch::class);
    }
}
```

### backend/app/Models/SystemAlert.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SystemAlert extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'category',
        'severity',
        'title',
        'message',
        'affected_entity',
        'is_dismissed',
        'dismissed_by',
        'dismissed_at',
    ];

    protected $casts = [
        'is_dismissed' => 'boolean',
        'dismissed_at' => 'datetime',
    ];

    public function dismissedBy()
    {
        return $this->belongsTo(User::class, 'dismissed_by');
    }
}
```

### backend/app/Models/TareStandard.php

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TareStandard extends Model
{
    use HasFactory;

    protected $table = 'tare_standards';

    protected $fillable = [
        'name',
        'weight_kg',
        'is_active',
    ];

    protected $casts = [
        'weight_kg' => 'decimal:3',
        'is_active' => 'boolean',
    ];
}
```

### backend/app/Models/User.php

```php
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
```

## 5. Rutas HTTP

### backend/routes/api.php

```php
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\CashClosureController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LogisticsController;
use App\Http\Controllers\MicroCostController;
use App\Http\Controllers\MicroStockController;
use App\Http\Controllers\MicroDeliveryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\TraceabilityController;
use App\Http\Controllers\WarehouseController;
use App\Http\Middleware\RoleMiddleware;
use App\Http\Middleware\ModulePermissionMiddleware;

Route::post('/auth/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1')
    ->name('api.v1.auth.login');

// Endpoint dedicado de ingesta externa B2B / WhatsApp (validado con X-Integration-Key o Sanctum)
Route::post('/integrations/orders', [OrderController::class, 'ingestExternalOrder'])
    ->middleware('throttle:60,1')
    ->name('api.v1.integrations.orders.store');

Route::middleware(['auth:sanctum', 'write.guard'])->group(function () {

    Route::get('/user', function (Request $request) {
        return $request->user();
    })->name('api.v1.user');

    Route::get('/auth/me', [AuthController::class, 'me'])->name('api.v1.auth.me');
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('api.v1.auth.logout');

    Route::get('/profile', [ProfileController::class, 'show'])->name('api.v1.profile.show');
    Route::put('/profile', [ProfileController::class, 'update'])->name('api.v1.profile.put');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('api.v1.profile.update');
    Route::post('/profile/photo', [ProfileController::class, 'uploadPhoto'])->name('api.v1.profile.photo.store');
    Route::get('/profile/photo', [ProfileController::class, 'photo'])->name('api.v1.profile.photo.show');
    Route::delete('/profile/photo', [ProfileController::class, 'deletePhoto'])->name('api.v1.profile.photo.destroy');
    Route::patch('/profile/password', [ProfileController::class, 'updatePassword'])->name('api.v1.profile.password');
    Route::patch('/profile/preferences', [ProfileController::class, 'updatePreferences'])->name('api.v1.profile.preferences');
    Route::delete('/profile/sessions', [ProfileController::class, 'revokeSessions'])->name('api.v1.profile.sessions.destroy');
    Route::delete('/profile/sessions/{tokenId}', [ProfileController::class, 'revokeSession'])->name('api.v1.profile.session.destroy');

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('api.v1.dashboard.index');

    // Clientes B2B y Pedidos
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,CONTADOR,TRANSPORTISTA')->group(function () {
        Route::get('/clients', [ClientController::class, 'index'])->name('api.v1.clients.index');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,TRANSPORTISTA')->group(function () {
        Route::get('/orders', [OrderController::class, 'index'])->name('api.v1.orders.index');
        Route::get('/orders/{id}', [OrderController::class, 'show'])->name('api.v1.orders.show');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO')->group(function () {
        Route::post('/clients', [ClientController::class, 'store'])->name('api.v1.clients.store');
        Route::put('/clients/{id}', [ClientController::class, 'update'])->name('api.v1.clients.put');
        Route::patch('/clients/{id}', [ClientController::class, 'update'])->name('api.v1.clients.update');
        Route::delete('/clients/{id}', [ClientController::class, 'destroy'])->name('api.v1.clients.destroy');

        Route::post('/orders', [OrderController::class, 'store'])->name('api.v1.orders.store');
        Route::put('/orders/{id}', [OrderController::class, 'update'])->name('api.v1.orders.put');
        Route::patch('/orders/{id}', [OrderController::class, 'update'])->name('api.v1.orders.update');
        Route::delete('/orders/{id}', [OrderController::class, 'destroy'])->name('api.v1.orders.destroy');
        Route::post('/orders/bulk-release', [OrderController::class, 'bulkRelease'])->name('api.v1.orders.bulk-release');
    });

    // Trazabilidad y Retiro Sanitario (Recall exclusivo Administrador)
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,SUPERVISOR_PRODUCCION,CONTADOR')->group(function () {
        Route::get('/traceability/batch/{code}', [TraceabilityController::class, 'show'])->name('api.v1.traceability.batch.show');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR')->group(function () {
        Route::post('/traceability/batch/{id}/recall', [TraceabilityController::class, 'recall'])->name('api.v1.traceability.batch.recall');
    });

    // Inventario, Proveedores y Lotes FEFO
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,SUPERVISOR_PRODUCCION,CONTADOR')->group(function () {
        Route::get('/suppliers', [SupplierController::class, 'index'])->name('api.v1.suppliers.index');
        Route::get('/stock/tare-standards', [MicroStockController::class, 'tareStandards'])->name('api.v1.stock.tare-standards');
        Route::get('/stock/batches', [MicroStockController::class, 'index'])->name('api.v1.batches.index');
        Route::get('/inventory/summary', [MicroStockController::class, 'inventorySummary'])->name('api.v1.inventory.summary');
        Route::get('/stock/alerts', [MicroStockController::class, 'alerts'])->name('api.v1.stock.alerts');
        Route::get('/stock/ingredients', [MicroStockController::class, 'ingredientStock'])->name('api.v1.stock.ingredients');
        Route::get('/stock/purchase-orders', [MicroStockController::class, 'purchaseOrdersList'])->name('api.v1.purchase-orders.index');
        Route::get('/stock/purchase-orders/{id}/invoice', [MicroStockController::class, 'downloadPurchaseOrderInvoice'])->name('api.v1.purchase-orders.invoice.show');
        Route::get('/stock/purchase-orders/{code}', [MicroStockController::class, 'purchaseOrder'])->name('api.v1.purchase-orders.show');
        Route::get('/stock/movements', [MicroStockController::class, 'movements'])->name('api.v1.stock.movements');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO')->group(function () {
        Route::post('/suppliers', [SupplierController::class, 'store'])->name('api.v1.suppliers.store');
        Route::patch('/suppliers/{id}', [SupplierController::class, 'update'])->name('api.v1.suppliers.update');
        Route::delete('/suppliers/{id}', [SupplierController::class, 'destroy'])->name('api.v1.suppliers.destroy');

        Route::post('/stock/purchase-orders', [MicroStockController::class, 'storePurchaseOrder'])->name('api.v1.purchase-orders.store');
        Route::post('/stock/purchase-orders/{id}/invoice', [MicroStockController::class, 'uploadPurchaseOrderInvoice'])->name('api.v1.purchase-orders.invoice.store');

        Route::post('/stock/batches', [MicroStockController::class, 'store'])->name('api.v1.batches.store');
        Route::patch('/stock/batches/{id}/block', [MicroStockController::class, 'block'])->name('api.v1.batches.block');
        Route::post('/stock/entry', [MicroStockController::class, 'entry'])->name('api.v1.stock.entry');
        Route::post('/stock/reception-match', [MicroStockController::class, 'receptionMatch'])->name('api.v1.stock.reception-match');
        Route::post('/stock/exit', [MicroStockController::class, 'exit'])->name('api.v1.stock.exit');
        Route::post('/stock/qr-scan', [MicroStockController::class, 'qrScan'])->name('api.v1.stock.qr-scan');
    });

    // Bodega Móvil & Picking FEFO (Supervisor Logístico, Operario Bodega Móvil y Admin)
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,OPERARIO_BODEGA')->group(function () {
        Route::get('/warehouse/hub', [WarehouseController::class, 'hub'])->name('api.v1.warehouse.hub');
        Route::get('/warehouse/picking/approved-orders', [WarehouseController::class, 'approvedOrders'])->name('api.v1.warehouse.approved-orders');
        Route::post('/warehouse/picking/complete-order', [WarehouseController::class, 'completeOrderPicking'])->name('api.v1.warehouse.complete-order');
        Route::get('/warehouse/picking-routes', [WarehouseController::class, 'pickingRoutes'])->name('api.v1.warehouse.picking-routes');
        Route::post('/warehouse/picking/verify-scan', [WarehouseController::class, 'verifyPickingScan'])->name('api.v1.warehouse.verify-scan');
        Route::post('/warehouse/picking/confirm-quantity', [WarehouseController::class, 'confirmPickingQuantity'])->name('api.v1.warehouse.confirm-quantity');
        Route::get('/warehouse/reception/orders', [WarehouseController::class, 'receptionOrders'])->name('api.v1.warehouse.reception.orders');
        Route::post('/warehouse/reception/weigh', [WarehouseController::class, 'recordReceptionWeigh'])->name('api.v1.warehouse.reception.weigh');
        Route::post('/warehouse/reception/finish', [WarehouseController::class, 'finishReception'])->name('api.v1.warehouse.reception.finish');
        Route::get('/warehouse/audit/lookup', [WarehouseController::class, 'auditLookup'])->name('api.v1.warehouse.audit.lookup');
        Route::post('/warehouse/audit/adjust', [WarehouseController::class, 'auditAdjust'])->name('api.v1.warehouse.audit.adjust');
        Route::get('/warehouse/audit/zones', [WarehouseController::class, 'auditZones'])->name('api.v1.warehouse.audit.zones');
        Route::get('/warehouse/audit/plan', [WarehouseController::class, 'auditPlan'])->name('api.v1.warehouse.audit.plan');
        Route::post('/warehouse/audit/confirm-batch', [WarehouseController::class, 'confirmBatch'])->name('api.v1.warehouse.audit.confirm-batch');
        Route::post('/warehouse/audit/adjust-batch', [WarehouseController::class, 'adjustBatch'])->name('api.v1.warehouse.audit.adjust-batch');
        Route::post('/warehouse/audit/register-unlisted', [WarehouseController::class, 'registerUnlisted'])->name('api.v1.warehouse.audit.register-unlisted');
        Route::post('/warehouse/audit/finalize-zone', [WarehouseController::class, 'finalizeZone'])->name('api.v1.warehouse.audit.finalize-zone');
    });

    // Recetas y Producción BOM/WIP
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_PRODUCCION')->group(function () {
        Route::get('/cost/recipes', [MicroCostController::class, 'recipes'])->name('api.v1.recipes.index');
        Route::post('/cost/recipes', [MicroCostController::class, 'storeRecipe'])->name('api.v1.recipes.store');
        Route::get('/cost/recipes/{id}/stock-check', [MicroCostController::class, 'stockCheck'])->name('api.v1.recipes.show');
        Route::put('/cost/recipes/{id}', [MicroCostController::class, 'updateRecipe'])->name('api.v1.recipes.put');
        Route::patch('/cost/recipes/{id}', [MicroCostController::class, 'updateRecipe'])->name('api.v1.recipes.update');
        Route::delete('/cost/recipes/{id}', [MicroCostController::class, 'destroyRecipe'])->name('api.v1.recipes.destroy');

        Route::get('/cost/ingredients', [MicroCostController::class, 'ingredients'])->name('api.v1.cost.ingredients');
        Route::post('/cost/simulate-scale', [MicroCostController::class, 'simulateScale'])->name('api.v1.cost.simulate-scale');

        Route::get('/cost/production-orders', [MicroCostController::class, 'productionOrders'])->name('api.v1.production-orders.index');
        Route::post('/cost/production-orders', [MicroCostController::class, 'createProductionOrder'])->name('api.v1.production-orders.store');
        Route::get('/cost/production-orders/{id}', [MicroCostController::class, 'showProductionOrder'])->name('api.v1.production-orders.show');
        Route::post('/cost/production-orders/{id}/close', [MicroCostController::class, 'closeProductionOrder'])->name('api.v1.production-orders.close');

        Route::get('/cost/floor-waste', [MicroCostController::class, 'getFloorWastes'])->name('api.v1.floor-waste.index');
        Route::post('/cost/floor-waste', [MicroCostController::class, 'storeFloorWaste'])->name('api.v1.floor-waste.store');
    });

    // Rutas, Despachos, Devoluciones y Cierre de Caja Real
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,TRANSPORTISTA')->group(function () {
        Route::get('/delivery/routes', [LogisticsController::class, 'routes'])->name('api.v1.routes.index');
        Route::get('/delivery/routes/{id}', [LogisticsController::class, 'routeDetail'])->name('api.v1.routes.show');
        Route::get('/delivery/incidents', [LogisticsController::class, 'incidents'])->name('api.v1.incidents.index');
        Route::post('/delivery/incidents', [LogisticsController::class, 'storeIncident'])->name('api.v1.incidents.store');
        Route::post('/delivery/location', [LogisticsController::class, 'sendLocation'])->name('api.v1.delivery.location');
        Route::patch('/delivery/update-payment', [MicroDeliveryController::class, 'updatePayment'])->name('api.v1.delivery.update-payment');
        Route::post('/delivery/orders/{id}/return', [LogisticsController::class, 'recordReturn'])->name('api.v1.delivery.orders.return');
        Route::post('/driver/deliveries/{id}/complete', [MicroDeliveryController::class, 'completeDelivery'])->name('api.v1.driver.deliveries.complete');
        Route::post('/driver/deliveries/{id}/reject', [MicroDeliveryController::class, 'rejectDelivery'])->name('api.v1.driver.deliveries.reject');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,CONTADOR,TRANSPORTISTA')->group(function () {
        Route::get('/delivery/orders', [MicroDeliveryController::class, 'orders'])->name('api.v1.delivery.orders');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO,CONTADOR')->group(function () {
        Route::get('/cash-closures', [CashClosureController::class, 'index'])->name('api.v1.cash-closures.index');
        Route::get('/cash-closures/pending', [CashClosureController::class, 'pending'])->name('api.v1.cash-closures.pending');
        Route::post('/cash-closures', [CashClosureController::class, 'store'])->name('api.v1.cash-closures.store');
    });

    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR,SUPERVISOR_LOGISTICO')->group(function () {
        Route::post('/delivery/routes', [LogisticsController::class, 'storeRoute'])->name('api.v1.routes.store');
        Route::put('/delivery/routes/{id}', [LogisticsController::class, 'updateRoute'])->name('api.v1.routes.put');
        Route::patch('/delivery/routes/{id}', [LogisticsController::class, 'updateRoute'])->name('api.v1.routes.update');
        Route::post('/delivery/routes/{id}/close', [LogisticsController::class, 'closeRoute'])->name('api.v1.routes.close');
        Route::get('/delivery/drivers', [LogisticsController::class, 'drivers'])->name('api.v1.drivers.index');
        Route::patch('/delivery/incidents/{id}', [LogisticsController::class, 'updateIncident'])->name('api.v1.incidents.update');
    });

    // Reportes Contables y Finanzas
    Route::middleware(ModulePermissionMiddleware::class.':reports_simulations')->group(function () {
        Route::get('/reports', [ReportController::class, 'index'])->name('api.v1.reports.index');
        Route::get('/reports/financial-kpis', [ReportController::class, 'financialKpis'])->name('api.v1.reports.financial-kpis');
        Route::get('/reports/inventory-valuation', [ReportController::class, 'inventoryValuation'])->name('api.v1.reports.inventory-valuation');
        Route::post('/reports/inventory-snapshots', [ReportController::class, 'closeInventorySnapshot'])->name('api.v1.reports.inventory-snapshots');
        Route::get('/reports/bank-reconciliation', [ReportController::class, 'bankReconciliation'])->name('api.v1.reports.bank-reconciliation');
        Route::post('/reports/reconcile-order/{id}', [ReportController::class, 'reconcileOrder'])->name('api.v1.reports.reconcile-order');
        Route::get('/reports/export-filtered', [ReportController::class, 'exportFiltered'])->name('api.v1.reports.export-filtered');
        Route::get('/reports/costs', [ReportController::class, 'costs'])->name('api.v1.reports.costs');
        Route::get('/reports/stock', [ReportController::class, 'stock'])->name('api.v1.reports.stock');
        Route::get('/reports/orders', [ReportController::class, 'orders'])->name('api.v1.reports.orders');
        Route::get('/reports/download', [ReportController::class, 'download'])->name('api.v1.reports.download');
    });

    // Administración, Switch de Emergencia, Matriz RBAC y Audit Logs
    Route::middleware(RoleMiddleware::class.':ADMINISTRADOR')->group(function () {
        Route::get('/settings/users', [AdminController::class, 'indexUsers'])->name('api.v1.users.index');
        Route::post('/settings/users', [AdminController::class, 'storeUser'])->name('api.v1.users.store');
        Route::put('/settings/users/{user}', [AdminController::class, 'updateUser'])->name('api.v1.users.put');
        Route::patch('/settings/users/{user}', [AdminController::class, 'updateUser'])->name('api.v1.users.update');
        Route::patch('/settings/users/{user}/status', [AdminController::class, 'toggleUserStatus'])->name('api.v1.users.status');
        Route::get('/settings/rbac-matrix', [AdminController::class, 'rbacMatrix'])->name('api.v1.settings.rbac-matrix');

        Route::get('/admin/pending-users', [AdminController::class, 'pendingUsers'])->name('api.v1.admin.pending-users');
        Route::post('/admin/users/{user}/approve', [AdminController::class, 'approveUser'])->name('api.v1.admin.users.approve');
        Route::post('/admin/users/{user}/reject', [AdminController::class, 'rejectUser'])->name('api.v1.admin.users.reject');
        Route::post('/admin/users/{user}/emergency-revoke', [AdminController::class, 'emergencyRevoke'])->name('api.v1.admin.users.emergency-revoke');

        Route::get('/settings/company', [AdminController::class, 'showCompany'])->name('api.v1.company.show');
        Route::put('/settings/company', [AdminController::class, 'updateCompany'])->name('api.v1.company.put');
        Route::patch('/settings/company', [AdminController::class, 'updateCompany'])->name('api.v1.company.update');

        Route::get('/admin/dashboard', [AdminController::class, 'financialDashboard'])->name('api.v1.admin.dashboard');
        Route::get('/admin/approvals', [AdminController::class, 'approvals'])->name('api.v1.admin.approvals');
        Route::post('/admin/approvals/{id}/action', [AdminController::class, 'actionApproval'])->name('api.v1.admin.approvals.action');
        Route::get('/admin/critical-alerts', [AdminController::class, 'criticalAlerts'])->name('api.v1.admin.critical-alerts');
        Route::patch('/admin/critical-alerts/{id}/dismiss', [AdminController::class, 'dismissCriticalAlert'])->name('api.v1.admin.critical-alerts.dismiss');
        Route::get('/admin/audit-logs', [AdminController::class, 'auditLogs'])->name('api.v1.admin.audit-logs');
    });
});
```

### backend/routes/web.php

```php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'MICROMASTER API',
        'status' => 'running',
        'version' => '2.5.0',
        'endpoints' => [
            'login' => 'POST /api/auth/login',
            'me' => 'GET /api/auth/me',
            'dashboard' => 'GET /api/dashboard',
            'cost_recipes' => 'GET /api/cost/recipes',
            'stock_batches' => 'GET /api/stock/batches',
            'delivery_routes' => 'GET /api/delivery/routes',
        ],
    ]);
});
```

## 6. Seguridad, Políticas, Middleware, Consola y Configuración

### backend/app/Http/Middleware/Authenticate.php

```php
<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    protected function redirectTo(Request $request): ?string
    {
        return null;
    }
}
```

### backend/app/Http/Middleware/ModulePermissionMiddleware.php

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ModulePermissionMiddleware
{
    public function handle(Request $request, Closure $next, string $module, string $mode = 'full')
    {
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        if (! $user->canAccessSystem()) {
            return response()->json([
                'error' => '403 Forbidden: Account suspended or inactive',
                'message' => 'Tu cuenta fue suspendida o inactivada por el Administrador.',
            ], 403);
        }

        $allowed = $mode === 'read'
            ? $user->hasReadModuleAccess($module)
            : $user->hasModuleAccess($module);

        if (! $allowed) {
            return response()->json([
                'error' => '403 Forbidden',
                'message' => "Module access denied: {$module}",
            ], 403);
        }

        return $next($request);
    }
}
```

### backend/app/Http/Middleware/RedirectIfAuthenticated.php

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RedirectIfAuthenticated
{
    public function handle(Request $request, Closure $next, string ...$guards): Response
    {
        $guards = empty($guards) ? [null] : $guards;

        foreach ($guards as $guard) {
            if (Auth::guard($guard)->check()) {
                return redirect('/');
            }
        }

        return $next($request);
    }
}
```

### backend/app/Http/Middleware/RoleMiddleware.php

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        if (! $user->canAccessSystem()) {
            return response()->json([
                'error' => '403 Forbidden: Account suspended or inactive',
                'message' => 'Tu cuenta fue suspendida o inactivada por el Administrador.',
            ], 403);
        }

        if (! in_array($user->role, $roles, true)) {
            return response()->json(['error' => '403 Forbidden: Insufficient permissions'], 403);
        }

        return $next($request);
    }
}
```

### backend/app/Http/Middleware/WriteGuardMiddleware.php

```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WriteGuardMiddleware
{
    protected const WRITE_ACTIONS = [
        'POST' => 'create',
        'PUT' => 'update',
        'PATCH' => 'update',
        'DELETE' => 'delete',
    ];

    protected const SELF_SERVICE_PREFIXES = ['auth/logout', 'profile'];

    protected const ABILITY_RULES = [
        ['methods' => ['POST'], 'pattern' => '#^reports/reconcile-order/#', 'ability' => 'bank.reconcile'],
        ['methods' => ['POST'], 'pattern' => '#^reports/inventory-snapshots$#', 'ability' => 'inventory.snapshot'],
        ['methods' => ['POST'], 'pattern' => '#^cash-closures$#', 'ability' => 'cash.close'],
        ['methods' => ['DELETE'], 'pattern' => '#^cost/recipes/#', 'ability' => 'recipes.deactivate'],
        ['methods' => ['DELETE'], 'pattern' => '#^suppliers/#', 'ability' => 'suppliers.delete'],
        ['methods' => ['POST'], 'pattern' => '#^traceability/batch/[^/]+/recall$#', 'ability' => 'quality.recall'],
        ['methods' => ['POST', 'PATCH'], 'pattern' => '#^stock/batches/[^/]+/block$#', 'ability' => 'inventory.quarantine'],
        ['methods' => ['POST'], 'pattern' => '#^admin/users/[^/]+/emergency-revoke$#', 'ability' => 'admin.emergency_revoke'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/orders/[^/]+/return$#', 'ability' => 'returns.record'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/routes/[^/]+/close$#', 'ability' => 'routes.close'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/incidents$#', 'ability' => 'driver.incidents'],
        ['methods' => ['PATCH'], 'pattern' => '#^delivery/update-payment$#', 'ability' => 'payments.record'],
        ['methods' => ['POST'], 'pattern' => '#^driver/deliveries/[^/]+/complete$#', 'ability' => 'driver.deliveries'],
        ['methods' => ['POST'], 'pattern' => '#^driver/deliveries/[^/]+/reject$#', 'ability' => 'driver.deliveries'],
    ];

    public function handle(Request $request, Closure $next)
    {
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        if (! $user->canAccessSystem()) {
            return response()->json([
                'error' => '403 Forbidden: Account suspended or inactive',
                'message' => 'Tu cuenta fue suspendida o inactivada por el Administrador.',
            ], 403);
        }

        $method = strtoupper($request->method());
        $action = self::WRITE_ACTIONS[$method] ?? null;
        $cleanPath = preg_replace('#^api(/|$)#', '', $request->path());

        if ($action === null || $this->isSelfService($cleanPath)) {
            return $next($request);
        }

        $requiredAbility = $this->resolveAbilityRule($method, $cleanPath);
        if ($requiredAbility !== null) {
            if (! $user->hasAbility($requiredAbility)) {
                return response()->json([
                    'error' => '403 Forbidden',
                    'message' => "El rol {$user->role} no tiene permiso granular '{$requiredAbility}'.",
                    'role' => $user->role,
                    'required_ability' => $requiredAbility,
                ], 403);
            }

            return $next($request);
        }

        if (! in_array($action, $user->role_permissions['can'] ?? [], true)) {
            return response()->json([
                'error' => '403 Forbidden',
                'message' => "El rol {$user->role} no tiene permiso '{$action}' para esta operación.",
                'role' => $user->role,
                'required_permission' => $action,
            ], 403);
        }

        return $next($request);
    }

    private function isSelfService(string $cleanPath): bool
    {
        foreach (self::SELF_SERVICE_PREFIXES as $prefix) {
            if ($cleanPath === $prefix || str_starts_with($cleanPath, $prefix . '/')) {
                return true;
            }
        }

        return false;
    }

    private function resolveAbilityRule(string $method, string $cleanPath): ?string
    {
        foreach (self::ABILITY_RULES as $rule) {
            if (in_array($method, $rule['methods'], true) && preg_match($rule['pattern'], $cleanPath)) {
                return $rule['ability'];
            }
        }

        return null;
    }
}
```

### backend/app/Policies/BatchPolicy.php

```php
<?php

namespace App\Policies;

use App\Models\Batch;
use App\Models\User;

class BatchPolicy
{
    public function quarantine(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('inventory.quarantine');
    }

    public function release(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('quality.release');
    }

    public function recall(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('quality.recall');
    }
}
```

### backend/app/Policies/CashClosurePolicy.php

```php
<?php

namespace App\Policies;

use App\Models\CashClosure;
use App\Models\User;

class CashClosurePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('cash.read');
    }

    public function create(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('cash.close');
    }
}
```

### backend/app/Policies/UserPolicy.php

```php
<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function manage(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('admin.users');
    }

    public function emergencyRevoke(User $user, User $target): bool
    {
        return $user->canAccessSystem()
            && $user->hasAbility('admin.emergency_revoke')
            && $user->id !== $target->id;
    }
}
```

### backend/app/Providers/AuthServiceProvider.php

```php
<?php

namespace App\Providers;

use App\Models\Batch;
use App\Models\CashClosure;
use App\Models\User;
use App\Policies\BatchPolicy;
use App\Policies\CashClosurePolicy;
use App\Policies\UserPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        Batch::class => BatchPolicy::class,
        CashClosure::class => CashClosurePolicy::class,
        User::class => UserPolicy::class,
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        $abilities = [
            'inventory.quarantine',
            'inventory.adjust',
            'inventory.snapshot',
            'quality.release',
            'quality.recall',
            'bank.reconcile',
            'cash.close',
            'cash.read',
            'admin.users',
            'admin.approvals',
            'admin.company',
            'admin.emergency_revoke',
            'admin.audit_logs',
            'recipes.deactivate',
            'production.close',
            'routes.close',
            'returns.record',
            'payments.record',
            'driver.deliveries',
        ];

        foreach ($abilities as $ability) {
            Gate::define($ability, fn (User $user) => $user->canAccessSystem() && $user->hasAbility($ability));
        }
    }
}
```

### backend/app/Console/Commands/LockExpiredBatches.php

```php
<?php

namespace App\Console\Commands;

use App\Models\Batch;
use App\Services\InventoryMovementService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class LockExpiredBatches extends Command
{
    protected $signature = 'batches:lock-expired';

    protected $description = 'Bloquea lotes vencidos en cuarentena sanitaria y registra el movimiento de merma en Kardex';

    public function handle(): int
    {
        $today = now()->toDateString();

        $expiredBatches = Batch::where('is_quarantined', false)
            ->whereDate('expiration_date', '<', $today)
            ->get();

        if ($expiredBatches->isEmpty()) {
            $this->info('No hay lotes vencidos pendientes por bloquear.');
            return 0;
        }

        $count = 0;

        DB::transaction(function () use ($expiredBatches, &$count) {
            foreach ($expiredBatches as $batch) {
                $batch->is_quarantined = true;
                $batch->status = 'critical';
                $batch->quarantine_reason = 'Bloqueo legal/sanitario automático: Fecha de vencimiento cumplida (Hard Lock)';
                $batch->save();

                if ((float) $batch->quantity > 0) {
                    InventoryMovementService::record(
                        $batch,
                        'waste',
                        (float) $batch->quantity,
                        'BatchExpiredLock',
                        $batch->id,
                        'Cuarentena y merma automática por fecha de vencimiento cumplida (Hard Lock)',
                        null
                    );
                }

                $count++;
            }
        });

        $this->info("Se bloquearon {$count} lote(s) vencido(s) y se asentó su merma en el Kardex.");

        return 0;
    }
}
```

### backend/app/Console/Kernel.php

```php
<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    protected $commands = [];

    protected function schedule(Schedule $schedule): void
    {
        $schedule->command('batches:lock-expired')->dailyAt('00:01');
    }

    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');
    }
}
```

### backend/config/cors.php

```php
<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => array_filter(explode(',', env('FRONTEND_URL', 'http://localhost:3000'))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
```

### backend/config/app.php

```php
<?php

return [

    'name' => env('APP_NAME', 'MICROMASTER'),

    'env' => env('APP_ENV', 'production'),

    'debug' => (bool) env('APP_DEBUG', false),

    'url' => env('APP_URL', 'http://localhost'),

    'timezone' => env('APP_TIMEZONE', 'America/Bogota'),

    'locale' => env('APP_LOCALE', 'es'),

    'fallback_locale' => env('APP_FALLBACK_LOCALE', 'en'),

    'faker_locale' => env('APP_FAKER_LOCALE', 'es_CO'),

    'cipher' => 'AES-256-CBC',

    'key' => env('APP_KEY'),

    'previous_keys' => [
        ...array_filter(
            explode(',', env('APP_PREVIOUS_KEYS', ''))
        ),
    ],

    'maintenance' => [
        'driver' => env('APP_MAINTENANCE_DRIVER', 'file'),
    ],

    'providers' => [

        Illuminate\Auth\AuthServiceProvider::class,
        Illuminate\Broadcasting\BroadcastServiceProvider::class,
        Illuminate\Bus\BusServiceProvider::class,
        Illuminate\Cache\CacheServiceProvider::class,
        Illuminate\Foundation\Providers\ConsoleSupportServiceProvider::class,
        Illuminate\Cookie\CookieServiceProvider::class,
        Illuminate\Database\DatabaseServiceProvider::class,
        Illuminate\Encryption\EncryptionServiceProvider::class,
        Illuminate\Filesystem\FilesystemServiceProvider::class,
        Illuminate\Foundation\Providers\FoundationServiceProvider::class,
        Illuminate\Hashing\HashServiceProvider::class,
        Illuminate\Mail\MailServiceProvider::class,
        Illuminate\Notifications\NotificationServiceProvider::class,
        Illuminate\Pagination\PaginationServiceProvider::class,
        Illuminate\Pipeline\PipelineServiceProvider::class,
        Illuminate\Queue\QueueServiceProvider::class,
        Illuminate\Redis\RedisServiceProvider::class,
        Illuminate\Auth\Passwords\PasswordResetServiceProvider::class,
        Illuminate\Session\SessionServiceProvider::class,
        Illuminate\Translation\TranslationServiceProvider::class,
        Illuminate\Validation\ValidationServiceProvider::class,
        Illuminate\View\ViewServiceProvider::class,

        App\Providers\AppServiceProvider::class,
        App\Providers\AuthServiceProvider::class,
        App\Providers\EventServiceProvider::class,
        App\Providers\RouteServiceProvider::class,

    ],

    'aliases' => Illuminate\Support\Facades\Facade::defaultAliases()->merge([

        'App' => Illuminate\Support\Facades\App::class,
        'Arr' => Illuminate\Support\Arr::class,
        'Artisan' => Illuminate\Support\Facades\Artisan::class,
        'Auth' => Illuminate\Support\Facades\Auth::class,
        'Blade' => Illuminate\Support\Facades\Blade::class,
        'Broadcast' => Illuminate\Support\Facades\Broadcast::class,
        'Bus' => Illuminate\Support\Facades\Bus::class,
        'Cache' => Illuminate\Support\Facades\Cache::class,
        'Config' => Illuminate\Support\Facades\Config::class,
        'Cookie' => Illuminate\Support\Facades\Cookie::class,
        'Crypt' => Illuminate\Support\Facades\Crypt::class,
        'Date' => Illuminate\Support\Facades\Date::class,
        'DB' => Illuminate\Support\Facades\DB::class,
        'Eloquent' => Illuminate\Database\Eloquent\Model::class,
        'Event' => Illuminate\Support\Facades\Event::class,
        'File' => Illuminate\Support\Facades\File::class,
        'Gate' => Illuminate\Support\Facades\Gate::class,
        'Hash' => Illuminate\Support\Facades\Hash::class,
        'Http' => Illuminate\Support\Facades\Http::class,
        'Lang' => Illuminate\Support\Facades\Lang::class,
        'Log' => Illuminate\Support\Facades\Log::class,
        'Mail' => Illuminate\Support\Facades\Mail::class,
        'Notification' => Illuminate\Support\Facades\Notification::class,
        'Password' => Illuminate\Support\Facades\Password::class,
        'Queue' => Illuminate\Support\Facades\Queue::class,
        'RateLimiter' => Illuminate\Support\Facades\RateLimiter::class,
        'Redirect' => Illuminate\Support\Facades\Redirect::class,
        'Request' => Illuminate\Support\Facades\Request::class,
        'Response' => Illuminate\Support\Facades\Response::class,
        'Route' => Illuminate\Support\Facades\Route::class,
        'Schema' => Illuminate\Support\Facades\Schema::class,
        'Session' => Illuminate\Support\Facades\Session::class,
        'Storage' => Illuminate\Support\Facades\Storage::class,
        'Str' => Illuminate\Support\Str::class,
        'URL' => Illuminate\Support\Facades\URL::class,
        'Validator' => Illuminate\Support\Facades\Validator::class,
        'View' => Illuminate\Support\Facades\View::class,

    ])->toArray(),

];
```

### backend/config/services.php

```php
<?php

return [
    'integration_api_key' => env('INTEGRATION_API_KEY'),
];
```

## 7. Controladores, Servicios, Requests, Jobs y Observers

### backend/app/Http/Controllers/AdminController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\ApprovalRequest;
use App\Models\AuditLog;
use App\Models\Batch;
use App\Models\CompanySetting;
use App\Models\DeliveryIncident;
use App\Models\FloorWaste;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\Route as DeliveryRoute;
use App\Models\SystemAlert;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\InventoryValuationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Password;

class AdminController extends Controller
{
    public function indexUsers(Request $request)
    {
        $users = User::query()
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => $this->serializeUser($u));

        return response()->json([
            'users' => $users,
            'roles' => $this->roleCatalog(),
            'total' => $users->count(),
            'active' => $users->where('status', User::STATUS_ACTIVE)->where('is_active', true)->count(),
            'inactive' => $users->where('status', User::STATUS_ACTIVE)->where('is_active', false)->count(),
            'pending' => $users->where('status', User::STATUS_PENDING)->count(),
            'rejected' => $users->where('status', User::STATUS_REJECTED)->count(),
        ]);
    }

    public function storeUser(Request $request)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => ['required', 'string', Password::min(10)->mixedCase()->numbers()],
            'role' => 'required|string|in:' . implode(',', $this->roleCatalogKeys()),
            'phone' => 'nullable|string|max:40',
            'vehicle' => 'nullable|string|max:60',
            'identity_document' => 'nullable|string|max:40',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $data['role'],
            'phone' => $data['phone'] ?? null,
            'vehicle' => $data['vehicle'] ?? null,
            'identity_document' => $data['identity_document'] ?? null,
            'status' => User::STATUS_ACTIVE,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
            'is_active' => true,
        ]);

        AuditLogService::log('user.created', 'User', $user->id, null, [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return response()->json([
            'message' => 'Usuario registrado correctamente',
            'user' => $this->serializeUser($user),
        ], 201);
    }

    public function updateUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:120',
            'email' => 'sometimes|required|email|max:150|unique:users,email,' . $user->id,
            'role' => 'sometimes|required|string|in:' . implode(',', $this->roleCatalogKeys()),
            'password' => ['nullable', 'string', Password::min(10)->mixedCase()->numbers()],
            'phone' => 'nullable|string|max:40',
            'vehicle' => 'nullable|string|max:60',
            'identity_document' => 'nullable|string|max:40',
        ]);

        $payload = array_intersect_key($data, array_flip(['name', 'email', 'role', 'phone', 'vehicle', 'identity_document']));

        if (! empty($data['password'])) {
            $payload['password'] = $data['password'];
        }

        if ($user->id === $request->user()->id && isset($payload['role']) && $payload['role'] !== User::ROLE_ADMINISTRADOR) {
            return response()->json(['message' => 'No puedes cambiar tu propio rol de administrador'], 422);
        }

        $oldValues = $user->only(['name', 'email', 'role', 'phone', 'vehicle', 'is_active']);
        $user->update($payload);

        AuditLogService::log('user.updated', 'User', $user->id, $oldValues, array_intersect_key(
            $user->fresh()->only(['name', 'email', 'role', 'phone', 'vehicle', 'is_active']),
            array_flip(['name', 'email', 'role', 'phone', 'vehicle', 'is_active'])
        ));

        return response()->json([
            'message' => 'Usuario actualizado correctamente',
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function toggleUserStatus(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'No puedes desactivar tu propia cuenta'], 422);
        }

        if ($user->isPending()) {
            return response()->json([
                'message' => 'Esta cuenta está pendiente de aprobación: apruébala o recházala primero.',
            ], 422);
        }

        $oldActive = (bool) $user->is_active;
        $user->is_active = ! $user->is_active;
        $user->save();

        if (! $user->is_active) {
            DB::table('personal_access_tokens')->where('tokenable_id', $user->id)->delete();
        }

        AuditLogService::log(
            $user->is_active ? 'user.reactivated' : 'user.deactivated',
            'User',
            $user->id,
            ['is_active' => $oldActive],
            ['is_active' => (bool) $user->is_active]
        );

        return response()->json([
            'message' => $user->is_active ? 'Usuario reactivado' : 'Usuario inactivado',
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function emergencyRevoke(Request $request, User $user)
    {
        if (! Gate::allows('admin.emergency_revoke')) {
            return $this->forbidden();
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'No puedes ejecutar revocación de emergencia sobre tu propia cuenta.'], 422);
        }

        $data = $request->validate([
            'reason' => 'nullable|string|max:240',
        ]);

        $result = DB::transaction(function () use ($user, $data) {
            $oldValues = [
                'is_active' => (bool) $user->is_active,
                'role' => $user->role,
            ];

            $user->is_active = false;
            $user->save();

            $revokedTokens = DB::table('personal_access_tokens')
                ->where('tokenable_id', $user->id)
                ->delete();

            AuditLogService::log('user.emergency_revoke', 'User', $user->id, $oldValues, [
                'is_active' => false,
                'revoked_tokens' => $revokedTokens,
                'reason' => $data['reason'] ?? 'Suspensión inmediata desde Centro de Control',
            ]);

            return $revokedTokens;
        });

        return response()->json([
            'message' => "Switch de Emergencia aplicado: {$user->name} bloqueado y {$result} sesión(es) revocadas al instante.",
            'revoked_tokens' => $result,
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function pendingUsers()
    {
        $users = User::query()
            ->where('status', User::STATUS_PENDING)
            ->orderBy('created_at')
            ->get()
            ->map(fn (User $u) => $this->serializeUser($u));

        return response()->json([
            'users' => $users,
            'pending' => $users->count(),
        ]);
    }

    public function approveUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if (! $user->isPending()) {
            return response()->json([
                'message' => "Esta solicitud ya fue resuelta (estado: {$user->status_label}).",
            ], 422);
        }

        $data = $request->validate([
            'role' => 'nullable|string|in:' . implode(',', $this->roleCatalogKeys()),
        ]);

        $assignedRole = $data['role'] ?? $user->requested_role ?: $user->role;

        $user->update([
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'role' => $assignedRole,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
            'rejection_reason' => null,
        ]);

        AuditLogService::log('user.approved', 'User', $user->id, ['status' => User::STATUS_PENDING], [
            'status' => User::STATUS_ACTIVE,
            'role' => $assignedRole,
        ]);

        return response()->json([
            'message' => "Usuario aprobado. {$user->name} ya puede iniciar sesión como {$user->fresh()->role_label}.",
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function rejectUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if (! $user->isPending()) {
            return response()->json([
                'message' => "Esta solicitud ya fue resuelta (estado: {$user->status_label}).",
            ], 422);
        }

        $data = $request->validate([
            'reason' => 'nullable|string|max:200',
        ]);

        $user->update([
            'status' => User::STATUS_REJECTED,
            'is_active' => false,
            'rejection_reason' => $data['reason'] ?? null,
        ]);

        DB::table('personal_access_tokens')->where('tokenable_id', $user->id)->delete();

        AuditLogService::log('user.rejected', 'User', $user->id, ['status' => User::STATUS_PENDING], [
            'status' => User::STATUS_REJECTED,
            'reason' => $data['reason'] ?? null,
        ]);

        return response()->json([
            'message' => "Solicitud de {$user->name} rechazada.",
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function showCompany()
    {
        $company = CompanySetting::current();

        return response()->json([
            'company' => [
                'company_name' => $company->company_name,
                'tax_id' => $company->tax_id,
                'warehouse_address' => $company->warehouse_address,
                'phone' => $company->phone,
                'email' => $company->email,
            ],
            'system' => [
                'version' => '2.5.0',
                'environment' => $company->environment ?: 'Produccion',
            ],
        ]);
    }

    public function updateCompany(Request $request)
    {
        if (! Gate::allows('admin.company')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'company_name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:60',
            'warehouse_address' => 'required|string|max:200',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
        ]);

        $company = CompanySetting::current();
        $oldValues = $company->only(['company_name', 'tax_id', 'warehouse_address', 'phone', 'email']);
        $company->update(array_merge($data, ['version' => '2.5.0']));

        AuditLogService::log('company.updated', 'CompanySetting', $company->id, $oldValues, $data);

        return response()->json([
            'message' => 'Perfil de la empresa actualizado correctamente',
            'company' => $company->fresh()->only([
                'company_name', 'tax_id', 'warehouse_address', 'phone', 'email',
            ]),
        ]);
    }

    public function auditLogs(Request $request)
    {
        if (! Gate::allows('admin.audit_logs')) {
            return $this->forbidden();
        }

        $query = AuditLog::with('user:id,name,email,role')
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', (int) $request->user_id);
        }

        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->from);
        }

        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->to);
        }

        if ($request->filled('search')) {
            $s = trim((string) $request->search);
            $query->where(function ($q) use ($s) {
                $q->where('action', 'like', "%{$s}%")
                    ->orWhere('model_type', 'like', "%{$s}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%"));
            });
        }

        $logs = $query->paginate(25);
        $actions = AuditLog::distinct()->orderBy('action')->pluck('action');
        $users = User::orderBy('name')->get(['id', 'name', 'role']);

        return response()->json([
            'logs' => $logs->items(),
            'actions' => $actions,
            'users' => $users,
            'meta' => [
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'pages' => $logs->lastPage(),
            ],
        ]);
    }

    public function rbacMatrix()
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        return response()->json([
            'roles' => $this->roleCatalog(),
            'web_roles' => User::WEB_ROLES,
            'mobile_only_roles' => User::MOBILE_ONLY_ROLES,
        ]);
    }

    public function financialDashboard(Request $request)
    {
        $today = now()->toDateString();

        $cashInStreet = (float) Order::where('payment_method', 'cash')
            ->where('status', '!=', 'cancelled')
            ->whereNull('cash_closure_id')
            ->where(function ($q) use ($today) {
                $q->whereHas('route', function ($rq) {
                    $rq->where('status', DeliveryRoute::STATUS_IN_PROGRESS)
                        ->whereNull('closed_at');
                })->orWhere(function ($dq) use ($today) {
                    $dq->where('status', 'delivered')
                        ->whereDate('updated_at', $today)
                        ->where(function ($sub) {
                            $sub->whereNull('route_id')
                                ->orWhereHas('route', fn ($rq) => $rq->whereNull('closed_at'));
                        });
                });
            })
            ->sum('amount');

        $valuation = InventoryValuationService::getValuation();
        $inventoryValue = $valuation['available_value'];
        $dailyWasteCost = (float) FloorWaste::whereDate('created_at', $today)->sum('total_cost');

        $pendingUsersCount = User::where('status', User::STATUS_PENDING)->count();
        $pendingApprovalRequests = ApprovalRequest::where('status', ApprovalRequest::STATUS_PENDING)->count();
        $pendingCount = $pendingUsersCount + $pendingApprovalRequests;

        $alerts = $this->buildCriticalAlerts();
        $criticalCount = count(array_filter($alerts, fn ($a) => empty($a['dismissed'])));

        $routesScope = DeliveryRoute::where(function ($q) use ($today) {
            $q->whereDate('scheduled_date', $today)
                ->orWhere('status', DeliveryRoute::STATUS_IN_PROGRESS)
                ->orWhereDate('closed_at', $today);
        });
        $routesTotal = (clone $routesScope)->count();
        $routesCompleted = (clone $routesScope)->where('status', DeliveryRoute::STATUS_COMPLETED)->count();
        if ($routesTotal === 0) {
            $routesTotal = DeliveryRoute::count();
            $routesCompleted = DeliveryRoute::where('status', DeliveryRoute::STATUS_COMPLETED)->count();
        }

        return response()->json([
            'kpis' => [
                'cash_in_street' => round($cashInStreet, 2),
                'inventory_value' => round($inventoryValue, 2),
                'daily_waste_cost' => round($dailyWasteCost, 2),
                'routes_completed' => $routesCompleted,
                'routes_total' => $routesTotal,
            ],
            'summary' => [
                'pending_approvals_count' => $pendingCount,
                'pending_users_count' => $pendingUsersCount,
                'critical_alerts_count' => $criticalCount,
                'routes_completed' => $routesCompleted,
                'routes_total' => $routesTotal,
                'currency' => 'COP',
                'updated_at' => now()->toIso8601String(),
            ],
        ]);
    }

    public function approvals(Request $request)
    {
        $allApprovals = $this->getApprovalsFromDatabase();
        $approvals = $allApprovals;
        $filter = $request->query('status');

        if ($filter && $filter !== 'all') {
            $approvals = array_values(array_filter($approvals, fn ($a) => ($a['status'] ?? 'PENDING') === $filter));
        }

        return response()->json([
            'approvals' => $approvals,
            'pending_count' => count(array_filter($allApprovals, fn ($a) => ($a['status'] ?? 'PENDING') === 'PENDING')),
        ]);
    }

    public function actionApproval(Request $request, $id)
    {
        if (! Gate::allows('admin.approvals')) {
            return $this->forbidden();
        }

        $action = $request->input('action');
        $comment = (string) $request->input('comment', '');

        if (! in_array($action, ['approve', 'reject'], true)) {
            return response()->json(['error' => 'Acción inválida. Debe ser approve o reject.'], 422);
        }

        if (str_starts_with((string) $id, 'user-')) {
            $userId = (int) substr((string) $id, 5);
            $targetUser = User::find($userId);
            if (! $targetUser) {
                return response()->json(['error' => 'Usuario pendiente no encontrado.'], 404);
            }

            if ($action === 'approve') {
                $targetUser->update([
                    'status' => User::STATUS_ACTIVE,
                    'is_active' => true,
                    'role' => $targetUser->requested_role ?: $targetUser->role,
                    'approved_at' => now(),
                    'approved_by' => $request->user()->id,
                    'rejection_reason' => null,
                ]);
            } else {
                $targetUser->update([
                    'status' => User::STATUS_REJECTED,
                    'is_active' => false,
                    'rejection_reason' => $comment ?: 'Rechazado desde Centro de Aprobaciones',
                ]);
                DB::table('personal_access_tokens')->where('tokenable_id', $targetUser->id)->delete();
            }

            AuditLogService::log(
                $action === 'approve' ? 'user.approved' : 'user.rejected',
                'User',
                $targetUser->id,
                null,
                ['status' => $targetUser->fresh()->status, 'comment' => $comment]
            );

            $fresh = $targetUser->fresh();

            return response()->json([
                'message' => $action === 'approve'
                    ? "Personal autorizado: {$fresh->name} ya puede iniciar sesión."
                    : "Solicitud de {$fresh->name} rechazada.",
                'approval' => $this->mapUserToApprovalItem($fresh),
            ]);
        }

        $approvalRequest = ApprovalRequest::with(['requester', 'reviewer'])->find($id);
        if (! $approvalRequest) {
            return response()->json(['error' => 'Solicitud de aprobación no encontrada.'], 404);
        }

        $oldStatus = $approvalRequest->status;
        $newStatus = $action === 'approve' ? ApprovalRequest::STATUS_APPROVED : ApprovalRequest::STATUS_REJECTED;

        $approvalRequest->update([
            'status' => $newStatus,
            'reviewed_by' => $request->user()->id,
            'admin_comment' => $comment !== '' ? $comment : null,
            'reviewed_at' => now(),
        ]);

        AuditLogService::log(
            'approval_request.' . ($action === 'approve' ? 'approved' : 'rejected'),
            'ApprovalRequest',
            $approvalRequest->id,
            ['status' => $oldStatus],
            ['status' => $newStatus, 'comment' => $comment, 'amount' => (float) $approvalRequest->amount]
        );

        return response()->json([
            'message' => $action === 'approve' ? 'Solicitud autorizada correctamente' : 'Solicitud rechazada',
            'approval' => $this->mapApprovalRequestItem($approvalRequest->fresh(['requester', 'reviewer'])),
        ]);
    }

    public function criticalAlerts(Request $request)
    {
        $alerts = $this->buildCriticalAlerts();

        return response()->json([
            'alerts' => $alerts,
            'active_count' => count(array_filter($alerts, fn ($a) => empty($a['dismissed']))),
        ]);
    }

    public function dismissCriticalAlert(Request $request, $id)
    {
        $idStr = (string) $id;

        if (str_starts_with($idStr, 'sos-')) {
            $incidentId = (int) substr($idStr, 4);
            $incident = DeliveryIncident::find($incidentId);
            if (! $incident) {
                return response()->json(['error' => 'Alerta S.O.S. no encontrada.'], 404);
            }

            $incident->update([
                'status' => DeliveryIncident::STATUS_RESOLVED,
                'resolved_at' => now(),
                'resolution' => $request->input('resolution', 'Alerta S.O.S. atendida desde Centro de Mando'),
            ]);

            AuditLogService::log('alert.sos_resolved', 'DeliveryIncident', $incident->id, ['status' => 'OPEN'], ['status' => 'RESOLVED']);

            return response()->json([
                'message' => 'Alerta S.O.S. marcada como atendida.',
                'alert' => ['id' => $idStr, 'dismissed' => true],
            ]);
        }

        if (str_starts_with($idStr, 'stockout-')) {
            return response()->json([
                'message' => 'Alerta de quiebre de stock reconocida (se resolverá automáticamente al ingresar inventario apto).',
                'alert' => ['id' => $idStr, 'dismissed' => false],
            ]);
        }

        $alertId = str_starts_with($idStr, 'sys-') ? (int) substr($idStr, 4) : (int) $idStr;
        $systemAlert = SystemAlert::find($alertId);
        if (! $systemAlert) {
            return response()->json(['error' => 'Alerta no encontrada.'], 404);
        }

        $systemAlert->update([
            'is_dismissed' => true,
            'dismissed_by' => $request->user()->id,
            'dismissed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Alerta marcada como atendida',
            'alert' => $this->mapSystemAlert($systemAlert->fresh()),
        ]);
    }

    private function getApprovalsFromDatabase(): array
    {
        $dbRequests = ApprovalRequest::with(['requester', 'reviewer'])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (ApprovalRequest $r) => $this->mapApprovalRequestItem($r))
            ->all();

        $userRequests = User::where(function ($q) {
            $q->where('status', User::STATUS_PENDING)
                ->orWhereNotNull('requested_role');
        })
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $u) => $this->mapUserToApprovalItem($u))
            ->all();

        return array_merge($userRequests, $dbRequests);
    }

    private function mapApprovalRequestItem(ApprovalRequest $r): array
    {
        $statusLabel = match ($r->status) {
            ApprovalRequest::STATUS_APPROVED => 'Autorizado',
            ApprovalRequest::STATUS_REJECTED => 'Rechazado',
            default => 'Pendiente de Autorización',
        };

        return [
            'id' => $r->id,
            'event_type' => $r->event_type,
            'title' => $r->title,
            'description' => $r->description,
            'requester_name' => $r->requester?->name ?? 'Sistema MicroMaster',
            'requester_role' => $r->requester?->role_label ?? 'Operación',
            'amount' => (float) $r->amount,
            'target_client' => $r->reference_type ? "{$r->reference_type} #{$r->reference_id}" : '-',
            'details' => $r->description,
            'severity' => $r->severity,
            'status' => $r->status,
            'status_label' => $statusLabel,
            'reference_type' => $r->reference_type,
            'reference_id' => $r->reference_id,
            'admin_comment' => $r->admin_comment,
            'created_at' => ($r->created_at ?? now())->toIso8601String(),
            'reviewed_at' => $r->reviewed_at?->toIso8601String(),
            'reviewed_by' => $r->reviewer?->name,
        ];
    }

    private function mapUserToApprovalItem(User $u): array
    {
        $roleKey = $u->requested_role ?: $u->role;
        $roleLabel = (new User(['role' => $roleKey]))->role_label;

        $mappedStatus = match ($u->status) {
            User::STATUS_PENDING => 'PENDING',
            User::STATUS_REJECTED => 'REJECTED',
            default => 'APPROVED',
        };

        $mappedStatusLabel = match ($mappedStatus) {
            'PENDING' => 'Pendiente de Autorización',
            'REJECTED' => 'Rechazado',
            default => 'Autorizado',
        };

        return [
            'id' => 'user-' . $u->id,
            'event_type' => 'USER_REGISTRATION',
            'title' => "Alta de Personal: {$u->name}",
            'description' => "Solicitud de acceso al sistema MicroMaster como {$roleLabel}.",
            'requester_name' => $u->name,
            'requester_role' => $roleLabel,
            'amount' => 0.00,
            'target_client' => $u->email,
            'details' => 'Documento: ' . ($u->identity_document ?: 'N/A') . ' | Tel: ' . ($u->phone ?: 'N/A') . " | Correo: {$u->email}",
            'severity' => 'HIGH',
            'status' => $mappedStatus,
            'status_label' => $mappedStatusLabel,
            'created_at' => ($u->created_at ?? now())->toIso8601String(),
            'reviewed_at' => $u->approved_at?->toIso8601String(),
            'reviewed_by' => 'Administrador',
        ];
    }

    private function buildCriticalAlerts(): array
    {
        $alerts = [];

        $systemAlerts = SystemAlert::where('is_dismissed', false)
            ->orderByDesc('created_at')
            ->get();

        foreach ($systemAlerts as $sa) {
            $alerts[] = $this->mapSystemAlert($sa);
        }

        $sosIncidents = DeliveryIncident::with(['route:id,route_code,delivery_zone', 'driver:id,name', 'order:id,client_name'])
            ->where('type', DeliveryIncident::TYPE_SOS_ALERT)
            ->where('status', DeliveryIncident::STATUS_OPEN)
            ->orderByDesc('reported_at')
            ->get();

        foreach ($sosIncidents as $inc) {
            $hasCoords = $inc->latitude !== null && $inc->longitude !== null;
            $mapsUrl = $hasCoords ? "https://maps.google.com/?q={$inc->latitude},{$inc->longitude}" : null;

            $routeTag = $inc->route?->route_code ?? ($inc->route_id ? '#' . $inc->route_id : 'Sin Ruta');
            $orderTag = $inc->order_id ? ' · Pedido #PED-' . $inc->order_id : ' · Emergencia en carretera';

            $alerts[] = [
                'id' => 'sos-' . $inc->id,
                'type' => 'SOS_ALERT',
                'title' => 'Emergencia S.O.S. en Ruta ' . $routeTag,
                'message' => $inc->description ?: 'El conductor activó botón de emergencia en ruta.',
                'severity' => 'EMERGENCY',
                'category' => 'LOGÍSTICA / SEGURIDAD',
                'affected_entity' => trim(($inc->driver?->name ?? 'Conductor') . $orderTag),
                'trigger_reason' => 'Alerta S.O.S. reportada desde ruta',
                'latitude' => $inc->latitude !== null ? (float) $inc->latitude : null,
                'longitude' => $inc->longitude !== null ? (float) $inc->longitude : null,
                'maps_url' => $mapsUrl,
                'created_at' => $inc->reported_at?->toIso8601String() ?? now()->toIso8601String(),
                'dismissed' => false,
            ];
        }

        $today = now()->toDateString();
        $aptSums = Batch::where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->selectRaw('ingredient_id, SUM(quantity) as total_apt')
            ->groupBy('ingredient_id')
            ->pluck('total_apt', 'ingredient_id');

        $zeroStockIngredients = Ingredient::orderBy('name')->get()->filter(
            fn (Ingredient $ing) => round((float) ($aptSums[$ing->id] ?? 0), 4) <= 0
        );

        foreach ($zeroStockIngredients as $ing) {
            $alerts[] = [
                'id' => 'stockout-' . $ing->id,
                'type' => 'VITAL_STOCK_DEPLETED',
                'title' => "Quiebre de Stock: {$ing->name}",
                'message' => "El stock disponible apto (no vencido y fuera de cuarentena) de {$ing->name} (" . ($ing->sku ?? 'sin SKU') . ') llegó a CERO.',
                'severity' => 'EMERGENCY',
                'category' => 'PRODUCCIÓN & BODEGA',
                'affected_entity' => "{$ing->sku} · {$ing->name}",
                'trigger_reason' => 'Stock apto agotado en MySQL',
                'created_at' => now()->toIso8601String(),
                'dismissed' => false,
            ];
        }

        return $alerts;
    }

    private function mapSystemAlert(SystemAlert $sa): array
    {
        return [
            'id' => 'sys-' . $sa->id,
            'type' => $sa->type,
            'title' => $sa->title,
            'message' => $sa->message,
            'severity' => $sa->severity,
            'category' => $sa->category,
            'affected_entity' => $sa->affected_entity,
            'trigger_reason' => $sa->category,
            'created_at' => ($sa->created_at ?? now())->toIso8601String(),
            'dismissed' => (bool) $sa->is_dismissed,
            'dismissed_at' => $sa->dismissed_at?->toIso8601String(),
        ];
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'identity_document' => $user->identity_document,
            'role' => $user->role,
            'role_label' => $user->role_label,
            'channel' => $user->role_permissions['channel'] ?? 'web',
            'role_permissions' => $user->role_permissions,
            'requested_role' => $user->requested_role,
            'requested_role_label' => $user->requested_role
                ? (new User(['role' => $user->requested_role]))->role_label
                : null,
            'status' => $user->status ?: User::STATUS_ACTIVE,
            'status_label' => $user->status_label,
            'phone' => $user->phone,
            'vehicle' => $user->vehicle,
            'is_active' => (bool) $user->is_active,
            'approved_at' => $user->approved_at?->toIso8601String(),
            'rejection_reason' => $user->rejection_reason,
            'last_login_at' => $user->last_login_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }

    private function roleCatalogKeys(): array
    {
        return array_keys(User::ROLE_PERMISSIONS);
    }

    private function roleCatalog(): array
    {
        return collect(User::ROLE_PERMISSIONS)
            ->map(fn (array $perms, string $key) => [
                'value' => $key,
                'label' => (new User(['role' => $key]))->role_label,
                'channel' => $perms['channel'] ?? 'web',
                'description' => $perms['description'] ?? '',
                'modules' => $perms['modules'] ?? [],
                'read_modules' => $perms['read_modules'] ?? [],
                'can' => $perms['can'] ?? [],
                'abilities' => $perms['abilities'] ?? [],
            ])
            ->values()
            ->all();
    }
}
```

### backend/app/Http/Controllers/AuthController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // Control de registro y roles: verifica correo, contrasena y que la cuenta ya este aprobada; si es valido genera el token Sanctum y lo devuelve en JSON junto con los datos del usuario
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if ($user->isPending()) {
            return response()->json([
                'error' => 'Tu cuenta aún está pendiente de aprobación por el Administrador.',
                'status' => User::STATUS_PENDING,
            ], 403);
        }

        if ($user->status === User::STATUS_REJECTED) {
            return response()->json([
                'error' => 'Tu solicitud de registro fue rechazada. Contacta al Administrador de MicroMaster.',
                'status' => User::STATUS_REJECTED,
            ], 403);
        }

        if (! $user->is_active) {
            return response()->json(['error' => 'Usuario inactivo: contacta al administrador'], 403);
        }

        if (strtolower($request->header('X-Client-App', '')) === 'web' && $user->isMobileOnly()) {
            return response()->json([
                'error' => "El rol {$user->role_label} opera exclusivamente desde la aplicación móvil de MicroMaster.",
            ], 403);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $device = User::describeDevice($request->userAgent());
        $token = $user->createToken($device)->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user->profileArray(),
            'device' => $device,
        ]);
    }

    // Control de registro y roles: elimina el token actual cuando el usuario cierra sesion
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    // Control de registro y roles: devuelve en JSON la sesion activa del usuario y los modulos a los que tiene acceso segun su rol
    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user || ! $user->canAccessSystem()) {
            return response()->json([
                'error' => 'Tu cuenta se encuentra inactiva o suspendida.',
            ], 403);
        }

        return response()->json([
            'user' => array_merge($user->profileArray(), [
                'modules' => $user->role_permissions['modules'] ?? [],
                'default_module' => $this->getDefaultModule($user->role),
            ]),
        ]);
    }

    private function getDefaultModule(string $role): string
    {
        return match ($role) {
            User::ROLE_SUPERVISOR_LOGISTICO => 'stock',
            User::ROLE_SUPERVISOR_PRODUCCION => 'recipes_production',
            User::ROLE_CONTADOR => 'reports_simulations',
            default => 'dashboard',
        };
    }
}
```

### backend/app/Http/Controllers/CashClosureController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\CashClosure;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Services\AuditLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class CashClosureController extends Controller
{
    public function index(Request $request)
    {
        if (! Gate::allows('cash.read')) {
            return $this->forbidden();
        }

        $query = CashClosure::with([
            'driver:id,name,phone,vehicle',
            'route:id,route_code,delivery_zone,destination,scheduled_date',
            'closedBy:id,name,role',
        ])->orderByDesc('closed_at');

        if ($request->filled('driver_id')) {
            $query->where('driver_id', (int) $request->driver_id);
        }

        if ($request->filled('from')) {
            $query->whereDate('closure_date', '>=', $request->from);
        }

        if ($request->filled('to')) {
            $query->whereDate('closure_date', '<=', $request->to);
        }

        $closures = $query->paginate(20);

        return response()->json([
            'closures' => $closures->items(),
            'meta' => [
                'total' => $closures->total(),
                'current_page' => $closures->currentPage(),
                'pages' => $closures->lastPage(),
            ],
        ]);
    }

    public function pending(Request $request)
    {
        if (! Gate::allows('cash.read')) {
            return $this->forbidden();
        }

        $closedRouteIds = CashClosure::whereNotNull('route_id')->pluck('route_id')->all();

        $orders = Order::with(['driver:id,name,phone,vehicle', 'route:id,route_code,delivery_zone,destination,scheduled_date', 'client:id,business_name'])
            ->whereNotNull('driver_id')
            ->where('status', '!=', 'cancelled')
            ->whereNull('cash_closure_id')
            ->where(function ($q) {
                $q->where('status', 'delivered')
                    ->orWhereIn('payment_status', ['confirmed', 'completed']);
            })
            ->when(! empty($closedRouteIds), function ($q) use ($closedRouteIds) {
                $q->where(function ($sub) use ($closedRouteIds) {
                    $sub->whereNull('route_id')
                        ->orWhereNotIn('route_id', $closedRouteIds);
                });
            })
            ->orderBy('driver_id')
            ->orderBy('route_id')
            ->get();

        $groups = $orders->groupBy(fn (Order $o) => $o->driver_id . ':' . ($o->route_id ?? 'direct'))
            ->map(function ($group) {
                $first = $group->first();
                $cashOrders = $group->where('payment_method', 'cash');
                $digitalOrders = $group->whereIn('payment_method', ['qr', 'transfer']);
                $creditOrders = $group->where('payment_method', 'credit');

                $expectedCash = round((float) $cashOrders->sum('amount'), 2);
                $digitalTotal = round((float) $digitalOrders->sum('amount'), 2);
                $creditTotal = round((float) $creditOrders->sum('amount'), 2);

                return [
                    'key' => $first->driver_id . ':' . ($first->route_id ?? 'direct'),
                    'driver_id' => $first->driver_id,
                    'driver_name' => $first->driver?->name ?? "Conductor #{$first->driver_id}",
                    'vehicle' => $first->driver?->vehicle,
                    'route_id' => $first->route_id,
                    'route_code' => $first->route?->route_code ?? 'SIN RUTA',
                    'delivery_zone' => $first->route?->delivery_zone ?? ($first->delivery_zone ?? 'Centro'),
                    'scheduled_date' => $first->route?->scheduled_date?->toDateString(),
                    'expected_cash' => $expectedCash,
                    'digital_total' => $digitalTotal,
                    'credit_total' => $creditTotal,
                    'cash_orders_count' => $cashOrders->count(),
                    'total_orders_count' => $group->count(),
                    'orders' => $group->map(fn (Order $o) => [
                        'id' => $o->id,
                        'client_name' => $o->client?->business_name ?? $o->client_name,
                        'payment_method' => $o->payment_method,
                        'payment_status' => $o->payment_status,
                        'status' => $o->status,
                        'amount' => (float) $o->amount,
                    ])->values()->all(),
                ];
            })
            ->values();

        return response()->json([
            'pending_closures' => $groups,
            'totals' => [
                'expected_cash' => round((float) $groups->sum('expected_cash'), 2),
                'digital_total' => round((float) $groups->sum('digital_total'), 2),
                'credit_total' => round((float) $groups->sum('credit_total'), 2),
                'groups_count' => $groups->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        if (! Gate::allows('cash.close')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'driver_id' => 'required|integer|exists:users,id',
            'route_id' => 'nullable|integer|exists:routes,id',
            'closure_date' => 'nullable|date',
            'denominations' => 'required|array',
            'denominations.bill_100k' => 'nullable|integer|min:0',
            'denominations.bill_50k' => 'nullable|integer|min:0',
            'denominations.bill_20k' => 'nullable|integer|min:0',
            'denominations.bill_10k' => 'nullable|integer|min:0',
            'denominations.bill_5k' => 'nullable|integer|min:0',
            'denominations.bill_2k' => 'nullable|integer|min:0',
            'denominations.coins' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $den = [
            'bill_100k' => (int) ($data['denominations']['bill_100k'] ?? 0),
            'bill_50k' => (int) ($data['denominations']['bill_50k'] ?? 0),
            'bill_20k' => (int) ($data['denominations']['bill_20k'] ?? 0),
            'bill_10k' => (int) ($data['denominations']['bill_10k'] ?? 0),
            'bill_5k' => (int) ($data['denominations']['bill_5k'] ?? 0),
            'bill_2k' => (int) ($data['denominations']['bill_2k'] ?? 0),
            'coins' => round((float) ($data['denominations']['coins'] ?? 0), 2),
        ];

        $countedCash = round(
            ($den['bill_100k'] * 100000)
            + ($den['bill_50k'] * 50000)
            + ($den['bill_20k'] * 20000)
            + ($den['bill_10k'] * 10000)
            + ($den['bill_5k'] * 5000)
            + ($den['bill_2k'] * 2000)
            + $den['coins'],
            2
        );

        $driver = User::findOrFail((int) $data['driver_id']);
        $routeId = ! empty($data['route_id']) ? (int) $data['route_id'] : null;
        $userId = Auth::id();

        return DB::transaction(function () use ($driver, $routeId, $data, $den, $countedCash, $userId) {
            if ($routeId !== null && CashClosure::where('route_id', $routeId)->lockForUpdate()->exists()) {
                return response()->json([
                    'error' => 'ROUTE_ALREADY_CLOSED',
                    'message' => 'Esta ruta ya tiene un acta de cierre de caja registrada.',
                ], 422);
            }

            $ordersToClose = Order::where('driver_id', $driver->id)
                ->when(
                    $routeId !== null,
                    fn ($q) => $q->where('route_id', $routeId),
                    fn ($q) => $q->whereNull('route_id')
                )
                ->where('status', '!=', 'cancelled')
                ->whereNull('cash_closure_id')
                ->where(function ($q) {
                    $q->where('status', 'delivered')
                        ->orWhereIn('payment_status', ['confirmed', 'completed']);
                })
                ->lockForUpdate()
                ->get();

            if ($ordersToClose->isEmpty()) {
                return response()->json([
                    'error' => 'NO_PENDING_CASH_CLOSURE',
                    'message' => 'No hay pedidos entregados o cobrados pendientes de liquidación para este conductor/ruta.',
                ], 422);
            }

            $expectedCash = round((float) $ordersToClose->where('payment_method', 'cash')->sum('amount'), 2);
            $difference = round($countedCash - $expectedCash, 2);

            $closure = CashClosure::create([
                'route_id' => $routeId,
                'driver_id' => $driver->id,
                'closure_date' => $data['closure_date'] ?? now()->toDateString(),
                'expected_cash' => $expectedCash,
                'counted_cash' => $countedCash,
                'difference' => $difference,
                'denominations' => $den,
                'notes' => $data['notes'] ?? null,
                'closed_by' => $userId,
                'closed_at' => now(),
            ]);

            $orderIds = $ordersToClose->pluck('id')->all();

            foreach ($ordersToClose as $order) {
                $order->cash_closure_id = $closure->id;
                if ($order->payment_method === 'cash' && $order->payment_status === 'confirmed') {
                    $order->payment_status = 'completed';
                }
                $order->save();
            }

            Payment::whereIn('order_id', $orderIds)
                ->whereNull('cash_closure_id')
                ->update([
                    'cash_closure_id' => $closure->id,
                    'status' => Payment::STATUS_VERIFIED,
                ]);

            AuditLogService::log('cash_closure.created', 'CashClosure', $closure->id, null, [
                'driver_id' => $driver->id,
                'route_id' => $routeId,
                'expected_cash' => $expectedCash,
                'counted_cash' => $countedCash,
                'difference' => $difference,
                'orders_count' => count($orderIds),
            ]);

            $closure->load([
                'driver:id,name,phone,vehicle',
                'route:id,route_code,delivery_zone,destination',
                'closedBy:id,name,role',
            ]);

            return response()->json([
                'message' => "Acta de cierre de caja #{$closure->id} registrada ({$driver->name}). Diferencia: $" . number_format($difference, 0, ',', '.') . ' COP.',
                'closure' => $closure,
            ], 201);
        });
    }
}
```

### backend/app/Http/Controllers/ClientController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $query = Client::query()->orderBy('business_name', 'asc');

        if ($request->filled('search')) {
            $s = trim((string) $request->search);
            $query->where(function ($q) use ($s) {
                $q->where('business_name', 'like', "%{$s}%")
                    ->orWhere('tax_id', 'like', "%{$s}%")
                    ->orWhere('phone_whatsapp', 'like', "%{$s}%")
                    ->orWhere('address', 'like', "%{$s}%");
            });
        }

        if ($request->filled('delivery_zone')) {
            $query->where('delivery_zone', $request->delivery_zone);
        }

        if ($request->filled('client_type')) {
            $query->where('client_type', $request->client_type);
        }

        if ($request->boolean('only_active', false)) {
            $query->where('is_active', true);
        }

        return response()->json([
            'clients' => $query->get(),
            'zones' => Client::ZONES,
            'types' => Client::TYPES,
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->canWrite('create')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'business_name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:clients,tax_id',
            'client_type' => 'nullable|in:' . implode(',', Client::TYPES),
            'delivery_zone' => 'nullable|string|max:60',
            'address' => 'required|string|max:220',
            'phone_whatsapp' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'credit_limit' => 'nullable|numeric|min:0',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'is_active' => 'nullable|boolean',
        ]);

        $client = Client::create([
            'business_name' => trim($data['business_name']),
            'tax_id' => ! empty($data['tax_id']) ? trim($data['tax_id']) : null,
            'client_type' => $data['client_type'] ?? 'restaurant',
            'delivery_zone' => ! empty($data['delivery_zone']) ? trim($data['delivery_zone']) : 'Centro',
            'address' => trim($data['address']),
            'phone_whatsapp' => ! empty($data['phone_whatsapp']) ? trim($data['phone_whatsapp']) : null,
            'email' => ! empty($data['email']) ? trim($data['email']) : null,
            'credit_limit' => (float) ($data['credit_limit'] ?? 0),
            'credit_days' => (int) ($data['credit_days'] ?? 0),
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json([
            'client' => $client,
            'message' => "Cliente B2B «{$client->business_name}» registrado correctamente.",
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $this->canWrite('update')) {
            return $this->forbidden();
        }

        $client = Client::findOrFail($id);

        $data = $request->validate([
            'business_name' => 'sometimes|required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:clients,tax_id,' . $client->id,
            'client_type' => 'nullable|in:' . implode(',', Client::TYPES),
            'delivery_zone' => 'nullable|string|max:60',
            'address' => 'sometimes|required|string|max:220',
            'phone_whatsapp' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'credit_limit' => 'nullable|numeric|min:0',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'is_active' => 'nullable|boolean',
        ]);

        foreach (['business_name', 'tax_id', 'delivery_zone', 'address', 'phone_whatsapp', 'email'] as $strField) {
            if (array_key_exists($strField, $data)) {
                $val = $data[$strField];
                $data[$strField] = ($val !== null && trim((string) $val) !== '') ? trim((string) $val) : null;
            }
        }

        $client->fill($data)->save();

        return response()->json([
            'client' => $client->fresh(),
            'message' => "Cliente B2B «{$client->business_name}» actualizado correctamente.",
        ]);
    }

    public function destroy($id)
    {
        if (! $this->canWrite('delete')) {
            return $this->forbidden();
        }

        $client = Client::findOrFail($id);
        $client->delete();

        return response()->json([
            'message' => "Cliente B2B «{$client->business_name}» archivado correctamente.",
        ]);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasReadModuleAccess('orders_delivery')
            || $user->hasReadModuleAccess('reports_simulations')
            || $user->hasAbility('clients.read');
    }

    protected function canWrite(string $action): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return in_array($user->role, ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO'], true)
            && ($user->hasPermission($action) || $user->hasAbility("clients.{$action}"));
    }
}
```

### backend/app/Http/Controllers/Controller.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller as BaseController;
use Illuminate\Support\Facades\Auth;

class Controller extends BaseController
{
    // Control de registro y roles: funciones base que heredan los controladores para comprobar el rol y los permisos del modulo antes de responder el JSON
    protected function checkRole(string ...$roles): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) return false;
        return in_array($user->role, $roles);
    }

    protected function checkModule(string $module): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) return false;
        return $user->hasModuleAccess($module);
    }

    protected function forbidden(): \Illuminate\Http\JsonResponse
    {
        return response()->json(['error' => '403 Forbidden: Insufficient permissions'], 403);
    }
}
```

### backend/app/Http/Controllers/DashboardController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\Recipe;
use App\Models\User;
use App\Services\InventoryValuationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        $now = now();
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return $this->forbidden();
        }

        $valuation = InventoryValuationService::getValuation();
        $totalInventory = $valuation['available_kg'];
        $totalInventoryValue = $valuation['available_value'];
        $quarantinedInventoryValue = $valuation['quarantined_value'];

        $criticalBatches = Batch::where('expiration_date', '<', $now)->count();
        $warningBatches = Batch::where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))
            ->count();
        $optimalBatches = Batch::where('expiration_date', '>', $now->copy()->addDays(7))->count();

        // total_waste_kg: inventory_movements tipo waste es fuente única (storeFloorWaste ya registra en Kardex)
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $totalWaste = (float) InventoryMovement::where('type', 'waste')
            ->whereBetween('occurred_at', [$startOfMonth, $endOfMonth])
            ->sum('quantity');

        $totalBatches = Batch::count();
        $totalIngredients = Ingredient::count();
        $totalRecipes = Recipe::count();

        $pendingOrders = Order::where('payment_status', 'pending')->count();
        $completedOrders = Order::where('payment_status', 'completed')->count();
        $inTransitOrders = Order::where('status', 'in_transit')->count();
        $totalRevenue = (float) Order::where('payment_status', 'completed')->sum('amount');
        $totalCollected = (float) Order::where('payment_status', 'completed')->sum('amount');

        $expiringThisWeek = Batch::with('ingredient')
            ->where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))
            ->orderBy('expiration_date', 'asc')
            ->take(5)
            ->get();

        $pendingUsers = User::where('status', User::STATUS_PENDING)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'role_label' => $u->role_label,
                'requested_role' => $u->requested_role,
                'created_at' => $u->created_at?->toIso8601String(),
            ]);
        $pendingUsersCount = $pendingUsers->count();

        $modules = $user->role_permissions['modules'] ?? [];

        return response()->json([
            'user' => [
                'role' => $user->role,
                'role_label' => $user->role_label,
                'modules' => $modules,
            ],
            'kpis' => [
                'total_inventory_kg' => round($totalInventory, 2),
                'inventory_unit_breakdown' => $valuation['unit_breakdown'] ?? [],
                'total_inventory_value' => round($totalInventoryValue, 2),
                'quarantined_inventory_value' => round($quarantinedInventoryValue, 2),
                'total_batches' => $totalBatches,
                'total_ingredients' => $totalIngredients,
                'total_recipes' => $totalRecipes,
                'critical_batches' => $criticalBatches,
                'warning_batches' => $warningBatches,
                'optimal_batches' => $optimalBatches,
                'total_waste_kg' => round($totalWaste, 2),
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'in_transit_orders' => $inTransitOrders,
                'total_revenue' => round($totalRevenue, 2),
                'total_collected' => round($totalCollected, 2),
                'pending_users_count' => $pendingUsersCount,
            ],
            'pending_users' => $pendingUsers,
            'alerts' => [
                'expiring_this_week' => $expiringThisWeek,
            ],
            'fefo_matrix' => [
                ['type' => 'Óptimo', 'count' => $optimalBatches, 'color' => '#CCFF00'],
                ['type' => 'Próximo a vencer', 'count' => $warningBatches, 'color' => '#F09163'],
                ['type' => 'Crítico', 'count' => $criticalBatches, 'color' => '#FF0000'],
            ],
        ]);
    }
}
```

### backend/app/Http/Controllers/LogisticsController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\DeliveryIncident;
use App\Models\DeliveryReturn;
use App\Models\DriverLocation;
use App\Models\Order;
use App\Models\Route as DeliveryRoute;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\OrderReturnService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class LogisticsController extends Controller
{
    private const DEFAULT_DEPOT = [
        'label' => 'Planta Principal - Medellín',
        'lat' => 6.24420000,
        'lng' => -75.58120000,
    ];

    private const AVG_SPEED_KMH = 55;

    private const ROAD_FACTOR = 1.35;

    public function routes(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $query = DeliveryRoute::with([
            'driver',
            'incidents' => fn ($q) => $q->where('status', DeliveryIncident::STATUS_OPEN),
            'orders.items.ingredient',
            'orders.returns',
        ])
            ->withCount('orders')
            ->withCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')])
            ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
            ->orderBy('delivery_zone')
            ->orderBy('scheduled_date');

        if ($user->isTransportista()) {
            $query->where('driver_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('delivery_zone')) {
            $query->where('delivery_zone', $request->delivery_zone);
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn ($qq) => $qq
                ->where('route_code', 'like', "%{$s}%")
                ->orWhere('destination', 'like', "%{$s}%")
                ->orWhere('delivery_zone', 'like', "%{$s}%"));
        }

        $routes = $query->get()->map(fn ($r) => $this->routePayload($r));

        $zonesSummary = $routes->groupBy('delivery_zone')->map(function ($group, $zone) {
            return [
                'delivery_zone' => $zone,
                'routes_count' => $group->count(),
                'stops_count' => $group->sum('stops_count'),
                'delivered_count' => $group->sum('delivered_count'),
                'active_sos_count' => $group->filter(fn ($r) => $r['active_sos'] !== null)->count(),
            ];
        })->values();

        return response()->json([
            'routes' => $routes,
            'zones_summary' => $zonesSummary,
            'summary' => [
                'total' => $routes->count(),
                'active' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_IN_PROGRESS)->count(),
                'pending' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_PENDING)->count(),
                'completed' => $routes->filter(fn ($r) => $r['status'] === DeliveryRoute::STATUS_COMPLETED)->count(),
                'open_incidents' => $routes->sum(fn ($r) => (int) $r['open_incidents']),
                'active_sos' => $routes->filter(fn ($r) => $r['active_sos'] !== null)->count(),
            ],
        ]);
    }

    public function routeDetail($id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $route = DeliveryRoute::with([
            'driver',
            'incidents' => fn ($q) => $q->where('status', DeliveryIncident::STATUS_OPEN),
            'orders.items.ingredient',
            'orders.returns',
        ])
            ->withCount('orders')
            ->withCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')])
            ->findOrFail($id);

        $user = Auth::guard('sanctum')->user();

        if ($user->isTransportista() && (int) $route->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        return response()->json(['route' => $this->routePayload($route)]);
    }

    public function storeRoute(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_ids' => 'required|array|min:1',
            'order_ids.*' => 'integer|exists:orders,id',
            'driver_id' => 'required|integer|exists:users,id',
            'delivery_zone' => 'nullable|string|max:60',
            'scheduled_date' => 'required|date',
            'origin_label' => 'nullable|string|max:255',
            'origin_lat' => 'nullable|numeric|between:-90,90',
            'origin_lng' => 'nullable|numeric|between:-180,180',
        ]);

        $driver = User::findOrFail($data['driver_id']);

        if ($driver->role !== User::ROLE_TRANSPORTISTA) {
            return response()->json([
                'error' => 'DRIVER_NOT_TRANSPORTISTA',
                'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
            ], 422);
        }

        $orders = Order::whereIn('id', $data['order_ids'])->get();

        $blocked = $orders->filter(fn ($o) => $o->route_id !== null || ! in_array($o->status, ['pending', 'assigned'], true));

        if ($blocked->isNotEmpty()) {
            return response()->json([
                'error' => 'ORDERS_NOT_AVAILABLE',
                'message' => 'Algunos pedidos ya tienen ruta o no están en estado pendiente.',
                'orders' => $blocked->map(fn ($o) => [
                    'id' => $o->id,
                    'client_name' => $o->client_name,
                    'status' => $o->status,
                    'route_id' => $o->route_id,
                ])->values(),
            ], 422);
        }

        return DB::transaction(function () use ($data, $orders, $driver) {
            $origin = [
                'label' => $data['origin_label'] ?? self::DEFAULT_DEPOT['label'],
                'lat' => $data['origin_lat'] ?? self::DEFAULT_DEPOT['lat'],
                'lng' => $data['origin_lng'] ?? self::DEFAULT_DEPOT['lng'],
            ];

            $destinations = $orders->pluck('destination')->unique()->values();
            $deliveryZone = ! empty($data['delivery_zone'])
                ? trim((string) $data['delivery_zone'])
                : ($orders->pluck('delivery_zone')->filter()->first() ?: 'Centro');

            $route = DeliveryRoute::create([
                'driver_id' => $driver->id,
                'route_code' => $this->nextRouteCode(),
                'destination' => $this->composeDestination($destinations),
                'delivery_zone' => $deliveryZone,
                'origin_label' => $origin['label'],
                'origin_lat' => $origin['lat'],
                'origin_lng' => $origin['lng'],
                'status' => DeliveryRoute::STATUS_IN_PROGRESS,
                'scheduled_date' => $data['scheduled_date'],
            ]);

            $orders->each(function ($order) use ($route, $driver) {
                $order->update([
                    'route_id' => $route->id,
                    'driver_id' => $driver->id,
                    'status' => 'assigned',
                ]);
            });

            $path = array_merge(
                [['latitude' => (float) $origin['lat'], 'longitude' => (float) $origin['lng']]],
                $orders->map(fn ($o) => [
                    'latitude' => $o->latitude !== null ? (float) $o->latitude : (float) $origin['lat'],
                    'longitude' => $o->longitude !== null ? (float) $o->longitude : (float) $origin['lng'],
                ])->all()
            );

            $distance = 0.0;
            for ($i = 0; $i < count($path) - 1; $i++) {
                $distance += $this->haversineKm($path[$i], $path[$i + 1]);
            }
            $distance *= self::ROAD_FACTOR;

            $route->update([
                'distance_km' => round($distance, 2),
                'duration_min' => $distance > 0 ? round(($distance / self::AVG_SPEED_KMH) * 60, 1) : 0,
            ]);

            $route->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])
                ->loadCount('orders')
                ->loadCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')]);

            return response()->json([
                'message' => "Ruta {$route->route_code} (Zona {$deliveryZone}) creada y conductor asignado",
                'route' => $this->routePayload($route),
            ], 201);
        });
    }

    public function updateRoute(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $request->validate([
            'status' => 'sometimes|nullable|in:pending,in_progress,completed',
            'delivery_zone' => 'sometimes|nullable|string|max:60',
            'scheduled_date' => 'sometimes|nullable|date',
            'driver_id' => 'sometimes|nullable|integer|exists:users,id',
        ]);

        $route = DeliveryRoute::with(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])->findOrFail($id);

        if ($request->filled('status')) {
            $route->status = $request->status;
            if ($request->status === DeliveryRoute::STATUS_COMPLETED && ! $route->closed_at) {
                $route->closed_at = now();
            }
        }

        if ($request->filled('delivery_zone')) {
            $route->delivery_zone = trim((string) $request->delivery_zone);
        }

        if ($request->filled('scheduled_date')) {
            $route->scheduled_date = $request->scheduled_date;
        }

        if ($request->filled('driver_id')) {
            $driver = User::findOrFail($request->driver_id);

            if ($driver->role !== User::ROLE_TRANSPORTISTA) {
                return response()->json([
                    'error' => 'DRIVER_NOT_TRANSPORTISTA',
                    'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
                ], 422);
            }

            $route->driver_id = $driver->id;
            Order::where('route_id', $route->id)->update(['driver_id' => $driver->id]);
        }

        $route->save();
        $route->refresh()->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns']);

        return response()->json([
            'message' => 'Ruta actualizada',
            'route' => $this->routePayload($route),
        ]);
    }

    public function recordReturn(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'return_type' => 'nullable|in:partial,full_reject',
            'reason' => 'required|string|max:200',
            'disposition' => 'nullable|in:quarantine,restock,waste',
            'items' => 'nullable|array',
            'items.*.order_item_id' => 'required_with:items|integer|exists:order_items,id',
            'items.*.quantity_returned' => 'required_with:items|numeric|min:0.0001',
            'items.*.disposition' => 'nullable|in:quarantine,restock,waste',
            'items.*.batch_id' => 'nullable|integer|exists:batches,id',
            'items.*.reason' => 'nullable|string|max:200',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($id, $data, $userId) {
            $order = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($id);

            if ($order->status === 'cancelled') {
                return response()->json([
                    'message' => "El pedido #PED-{$order->id} ya se encuentra cancelado.",
                ], 422);
            }

            $result = OrderReturnService::apply($order, $data, $userId);
            if ($result instanceof \Illuminate\Http\JsonResponse) {
                return $result;
            }

            $order->refresh()->load(['items.ingredient', 'items.lots.batch', 'returns', 'client', 'route']);

            AuditLogService::log('delivery.return_recorded', 'Order', $order->id, null, [
                'return_type' => $data['return_type'] ?? 'partial',
                'reason' => $data['reason'],
                'new_amount' => (float) $order->amount,
                'status' => $order->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => $result['message'],
                'order' => $order,
                'returns' => $result['returns'],
            ]);
        });
    }

    public function closeRoute(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'outcomes' => 'nullable|array',
            'outcomes.*.order_id' => 'required_with:outcomes|integer|exists:orders,id',
            'outcomes.*.outcome' => 'required_with:outcomes|in:delivered_full,partial_return,full_reject',
            'outcomes.*.reason' => 'nullable|string|max:200',
            'outcomes.*.disposition' => 'nullable|in:quarantine,restock,waste',
            'outcomes.*.items' => 'nullable|array',
            'notes' => 'nullable|string|max:500',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($id, $data, $userId) {
            $route = DeliveryRoute::with(['driver', 'orders.items.ingredient', 'orders.items.lots.batch', 'orders.returns'])
                ->lockForUpdate()
                ->findOrFail($id);

            $outcomesByOrder = collect($data['outcomes'] ?? [])->keyBy('order_id');
            $processedReturns = [];

            foreach ($route->orders as $order) {
                $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                    ->lockForUpdate()
                    ->find($order->id);

                if (! $lockedOrder) {
                    continue;
                }

                $outcomeSpec = $outcomesByOrder->get($lockedOrder->id);

                if ($outcomeSpec && in_array($outcomeSpec['outcome'], ['partial_return', 'full_reject'], true)) {
                    $retResult = OrderReturnService::apply($lockedOrder, [
                        'return_type' => $outcomeSpec['outcome'] === 'full_reject' ? 'full_reject' : 'partial',
                        'reason' => $outcomeSpec['reason'] ?? 'Devolución registrada al cierre de ruta',
                        'disposition' => $outcomeSpec['disposition'] ?? 'quarantine',
                        'items' => $outcomeSpec['items'] ?? [],
                    ], $userId);

                    if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                        return $retResult;
                    }

                    $processedReturns = array_merge($processedReturns, $retResult['returns']);
                } elseif (in_array($lockedOrder->status, ['assigned', 'in_transit', 'pending'], true) || ($outcomeSpec && $outcomeSpec['outcome'] === 'delivered_full')) {
                    foreach ($lockedOrder->items as $item) {
                        $baseQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                        $returnedSum = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
                        $delivered = round(max(0, $baseQty - $returnedSum), 4);
                        $item->quantity_delivered = $delivered;
                        $item->subtotal = round($delivered * (float) $item->unit_price, 2);
                        $item->save();
                    }

                    if ($lockedOrder->items->isNotEmpty()) {
                        $lockedOrder->amount = round((float) $lockedOrder->items()->sum('subtotal'), 2);
                    }
                    $lockedOrder->status = 'delivered';
                    if ($lockedOrder->payment_status === 'pending' && $lockedOrder->payment_method !== 'credit') {
                        $lockedOrder->payment_status = 'completed';
                    }
                    $lockedOrder->save();
                }
            }

            $route->status = DeliveryRoute::STATUS_COMPLETED;
            $route->closed_at = now();
            $route->save();

            $route->refresh()->load(['driver', 'incidents', 'orders.items.ingredient', 'orders.returns'])
                ->loadCount('orders')
                ->loadCount(['orders as delivered_count' => fn ($q) => $q->where('status', 'delivered')]);

            AuditLogService::log('route.closed', 'Route', $route->id, null, [
                'route_code' => $route->route_code,
                'delivery_zone' => $route->delivery_zone,
                'returns_recorded' => count($processedReturns),
                'closed_at' => $route->closed_at?->toIso8601String(),
            ]);

            return response()->json([
                'success' => true,
                'message' => "Ruta {$route->route_code} cerrada exitosamente.",
                'route' => $this->routePayload($route),
                'returns_recorded' => count($processedReturns),
            ]);
        });
    }

    public function drivers()
    {
        if (! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $drivers = User::where('role', User::ROLE_TRANSPORTISTA)
            ->withCount(['routes as active_routes_count' => fn ($q) => $q->where('status', '!=', DeliveryRoute::STATUS_COMPLETED)])
            ->orderBy('name')
            ->get()
            ->map(fn ($d) => [
                'id' => $d->id,
                'name' => $d->name,
                'email' => $d->email,
                'role' => $d->role,
                'phone' => $d->phone,
                'vehicle' => $d->vehicle,
                'photo_url' => $d->photo_url,
                'active_routes' => (int) $d->active_routes_count,
            ]);

        return response()->json(['drivers' => $drivers]);
    }

    public function sendLocation(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'speed_kmh' => 'nullable|numeric|min:0|max:400',
            'heading' => 'nullable|numeric|min:0|max:360',
            'driver_id' => 'nullable|integer|exists:users,id',
        ]);

        $auth = Auth::guard('sanctum')->user();
        $driverId = (int) ($data['driver_id'] ?? $auth->id);

        if ($driverId !== (int) $auth->id && ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $location = DriverLocation::updateOrCreate(
            ['driver_id' => $driverId],
            [
                'latitude' => $data['latitude'],
                'longitude' => $data['longitude'],
                'speed_kmh' => $data['speed_kmh'] ?? null,
                'heading' => $data['heading'] ?? null,
                'recorded_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Ubicación registrada',
            'location' => [
                'latitude' => (float) $location->latitude,
                'longitude' => (float) $location->longitude,
                'recorded_at' => $location->recorded_at->toIso8601String(),
            ],
        ], 201);
    }

    public function incidents(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $query = DeliveryIncident::with(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,amount,payment_method,status,latitude,longitude', 'driver'])
            ->orderByRaw("FIELD(status,'OPEN','RESOLVED')")
            ->orderByDesc('reported_at');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('route_id')) {
            $query->where('route_id', $request->route_id);
        }

        if ($user->isTransportista()) {
            $query->where('driver_id', $user->id);
        }

        $incidents = $query->get();

        return response()->json([
            'incidents' => $incidents->map(fn ($i) => $i->toPanelArray()),
            'summary' => [
                'total' => $incidents->count(),
                'open' => $incidents->filter(fn ($i) => $i->status === DeliveryIncident::STATUS_OPEN)->count(),
                'resolved' => $incidents->filter(fn ($i) => $i->status === DeliveryIncident::STATUS_RESOLVED)->count(),
            ],
        ]);
    }

    public function storeIncident(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_id' => 'required_unless:type,' . DeliveryIncident::TYPE_SOS_ALERT . '|nullable|integer|exists:orders,id',
            'type' => 'required|in:' . implode(',', DeliveryIncident::TYPES),
            'description' => 'nullable|string|max:1000',
            'route_id' => 'nullable|integer|exists:routes,id',
            'driver_id' => 'nullable|integer|exists:users,id',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            'evidence_photo_url' => 'nullable|string|max:255',
        ]);

        $auth = Auth::guard('sanctum')->user();
        $order = ! empty($data['order_id']) ? Order::findOrFail((int) $data['order_id']) : null;

        if ($order && $auth->isTransportista() && (int) $order->driver_id !== (int) $auth->id) {
            return $this->forbidden();
        }

        $driverId = (int) ($data['driver_id'] ?? $order?->driver_id ?? $auth->id);
        $routeId = ! empty($data['route_id']) ? (int) $data['route_id'] : $order?->route_id;

        if ($data['type'] === DeliveryIncident::TYPE_SOS_ALERT && ! $routeId) {
            $routeId = DeliveryRoute::where('driver_id', $driverId)
                ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
                ->orderByDesc('id')
                ->value('id');
        }

        if ($data['type'] !== DeliveryIncident::TYPE_SOS_ALERT && ! $routeId) {
            return response()->json([
                'error' => 'ORDER_WITHOUT_ROUTE',
                'message' => 'El pedido no tiene ruta asignada: no es posible reportar una novedad de campo.',
            ], 422);
        }

        $incident = DB::transaction(function () use ($data, $order, $routeId, $driverId) {
            $created = DeliveryIncident::create([
                'order_id' => $order?->id,
                'route_id' => $routeId,
                'driver_id' => $driverId,
                'type' => $data['type'],
                'description' => $data['description'] ?? null,
                'latitude' => $data['latitude'] ?? null,
                'longitude' => $data['longitude'] ?? null,
                'evidence_photo_url' => $data['evidence_photo_url'] ?? null,
                'status' => DeliveryIncident::STATUS_OPEN,
                'reported_at' => now(),
            ]);

            if (
                $data['type'] === DeliveryIncident::TYPE_SOS_ALERT
                && isset($data['latitude'], $data['longitude'])
                && $data['latitude'] !== null
                && $data['longitude'] !== null
            ) {
                DriverLocation::updateOrCreate(
                    ['driver_id' => $driverId],
                    [
                        'latitude' => $data['latitude'],
                        'longitude' => $data['longitude'],
                        'recorded_at' => now(),
                    ]
                );
            }

            if ($data['type'] === DeliveryIncident::TYPE_SOS_ALERT) {
                AuditLogService::log('driver.sos_alert', 'DeliveryIncident', $created->id, null, [
                    'route_id' => $routeId,
                    'order_id' => $order?->id,
                    'latitude' => $data['latitude'] ?? null,
                    'longitude' => $data['longitude'] ?? null,
                ]);
            }

            return $created;
        });

        $incident->load(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,latitude,longitude', 'driver']);

        return response()->json([
            'message' => $data['type'] === DeliveryIncident::TYPE_SOS_ALERT ? 'Alerta S.O.S. enviada al Centro de Control' : 'Novedad registrada',
            'incident' => $incident->toPanelArray(),
        ], 201);
    }

    public function updateIncident(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->checkRole(User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO)) {
            return $this->forbidden();
        }

        $request->validate([
            'status' => 'sometimes|nullable|in:OPEN,RESOLVED',
            'resolution' => 'nullable|string|max:500',
            'driver_id' => 'sometimes|nullable|integer|exists:users,id',
            'route_id' => 'sometimes|nullable|integer|exists:routes,id',
            'adjusted_amount' => 'sometimes|nullable|numeric|min:0',
        ]);

        $incident = DeliveryIncident::with(['route', 'order', 'driver'])->findOrFail($id);
        $actions = [];

        if ($request->filled('adjusted_amount') && $incident->order) {
            $newAmount = round((float) $request->adjusted_amount, 2);
            $incident->order->amount = $newAmount;
            $incident->order->contingency = true;
            $incident->order->contingency_reason = $request->resolution ?? 'Ajuste financiero autorizado por incidencia en ruta';
            $incident->order->save();
            $actions[] = 'Ajuste financiero aplicado al pedido #' . $incident->order->id . ' ($' . number_format($newAmount, 0, ',', '.') . ' COP)';
        }

        if ($request->filled('driver_id')) {
            $driver = User::findOrFail($request->driver_id);

            if ($driver->role !== User::ROLE_TRANSPORTISTA) {
                return response()->json([
                    'error' => 'DRIVER_NOT_TRANSPORTISTA',
                    'message' => 'El conductor seleccionado no tiene el rol TRANSPORTISTA.',
                ], 422);
            }

            $incident->driver_id = $driver->id;

            if ($incident->route) {
                $incident->route->driver_id = $driver->id;
                $incident->route->save();
                Order::where('route_id', $incident->route_id)->update(['driver_id' => $driver->id]);
            }

            $actions[] = "Conductor reasignado a {$driver->name}";
        }

        if ($request->filled('route_id')) {
            $newRoute = DeliveryRoute::findOrFail($request->route_id);

            if ($incident->order) {
                $incident->order->route_id = $newRoute->id;
                $incident->order->driver_id = $newRoute->driver_id;
                $incident->order->save();
            }

            $incident->route_id = $newRoute->id;
            $incident->driver_id = $newRoute->driver_id;
            $actions[] = "Pedido movido a la ruta {$newRoute->route_code}";
        }

        if ($request->filled('status')) {
            $incident->status = $request->status;

            if ($request->status === DeliveryIncident::STATUS_RESOLVED) {
                $incident->resolved_at = now();
                $incident->resolution = $request->resolution ?? 'Resuelta desde el panel de Logística';
                $actions[] = 'Novedad marcada como resuelta';
            } else {
                $incident->resolved_at = null;
                $incident->resolution = null;
                $actions[] = 'Novedad reabierta';
            }
        }

        $incident->save();
        $incident->refresh()->load(['route:id,route_code,delivery_zone,status', 'order:id,client_name,destination,delivery_zone,amount,payment_method,status,latitude,longitude', 'driver']);

        return response()->json([
            'message' => implode(' · ', $actions) ?: 'Novedad actualizada',
            'incident' => $incident->toPanelArray(),
        ]);
    }

    private function routePayload(DeliveryRoute $route): array
    {
        $stops = $route->stops();
        $total = $route->orders_count ?? $route->orders->count();
        $delivered = $route->delivered_count ?? $route->orders->where('status', 'delivered')->count();

        $openIncidents = $route->relationLoaded('incidents')
            ? $route->incidents->where('status', DeliveryIncident::STATUS_OPEN)
            : $route->incidents()->where('status', DeliveryIncident::STATUS_OPEN)->get();

        // Exponer coordenadas ÚNICAMENTE si existe una incidencia SOS_ALERT abierta con lat/lng reales
        $sosWithCoords = $openIncidents->first(
            fn (DeliveryIncident $inc) => $inc->type === DeliveryIncident::TYPE_SOS_ALERT
                && $inc->latitude !== null
                && $inc->longitude !== null
        );

        $activeSos = $sosWithCoords ? [
            'incident_id' => $sosWithCoords->id,
            'latitude' => (float) $sosWithCoords->latitude,
            'longitude' => (float) $sosWithCoords->longitude,
            'maps_url' => "https://maps.google.com/?q={$sosWithCoords->latitude},{$sosWithCoords->longitude}",
            'description' => $sosWithCoords->description,
            'reported_at' => $sosWithCoords->reported_at?->toIso8601String(),
        ] : null;

        return [
            'id' => $route->id,
            'route_code' => $route->route_code,
            'destination' => $route->destination,
            'delivery_zone' => $route->delivery_zone ?: 'Centro',
            'origin_label' => $route->origin_label,
            'status' => $route->status,
            'status_label' => $route->status_label,
            'scheduled_date' => $route->scheduled_date?->toDateString(),
            'closed_at' => $route->closed_at?->toIso8601String(),
            'distance_km' => $route->distance_km !== null ? (float) $route->distance_km : null,
            'duration_min' => $route->duration_min !== null ? (float) $route->duration_min : null,
            'progress' => $total > 0 ? round(($delivered / $total) * 100, 1) : 0.0,
            'stops_count' => $total,
            'delivered_count' => $delivered,
            'stops' => $stops,
            'driver' => $route->driver ? [
                'id' => $route->driver->id,
                'name' => $route->driver->name,
                'email' => $route->driver->email,
                'phone' => $route->driver->phone,
                'vehicle' => $route->driver->vehicle,
                'photo_url' => $route->driver->photo_url,
            ] : null,
            'active_sos' => $activeSos,
            'open_incidents' => $openIncidents->count(),
            'created_at' => $route->created_at?->toIso8601String(),
        ];
    }

    private function haversineKm(array $a, array $b): float
    {
        $earthRadiusKm = 6371.0;
        $dLat = deg2rad((float) $b['latitude'] - (float) $a['latitude']);
        $dLng = deg2rad((float) $b['longitude'] - (float) $a['longitude']);
        $lat1 = deg2rad((float) $a['latitude']);
        $lat2 = deg2rad((float) $b['latitude']);

        $h = sin($dLat / 2) ** 2 + cos($lat1) * cos($lat2) * sin($dLng / 2) ** 2;

        return 2 * $earthRadiusKm * asin(min(1.0, sqrt($h)));
    }

    private function nextRouteCode(): string
    {
        $last = 0;

        foreach (DeliveryRoute::pluck('route_code') as $code) {
            if (preg_match('/(\d+)$/', (string) $code, $m)) {
                $last = max($last, (int) $m[1]);
            }
        }

        return 'RTE-' . str_pad((string) ($last + 1), 3, '0', STR_PAD_LEFT);
    }

    private function composeDestination($destinations): string
    {
        $destinations = collect($destinations)->filter()->unique()->values();

        if ($destinations->isEmpty()) {
            return 'Ruta de entrega';
        }

        if ($destinations->count() <= 2) {
            return $destinations->implode(' → ');
        }

        return $destinations->first() . ' → +' . ($destinations->count() - 1) . ' paradas';
    }
}
```

### backend/app/Http/Controllers/MicroCostController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Recipe;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\ProductionLotConsumption;
use App\Models\ProductionOrder;
use App\Models\FloorWaste;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\InventoryMovementService;
use App\Services\UnitConversionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class MicroCostController extends Controller
{
    // Llenado de CRUDs (index / recipes - Listar): consulta todas las recetas con sus insumos asociados y devuelve el JSON al cliente
    public function recipes(Request $request)
    {
        if (! $this->checkModule('recipes_production') && ! $this->checkModule('reports_simulations')) {
            return $this->forbidden();
        }

        $recipes = Recipe::with('ingredients')->get();

        $recipes->each(function ($recipe) {
            $recipe->append(['stock_check']);
        });

        return response()->json(['recipes' => $recipes]);
    }

    // Llenado de CRUDs (show / stockCheck - Ver detalle): consulta una receta especifica y verifica si hay stock suficiente de sus insumos
    public function stockCheck($recipeId)
    {
        if (! $this->checkModule('recipes_production')) {
            return $this->forbidden();
        }

        $recipe = Recipe::with('ingredients')->findOrFail($recipeId);
        $check = $this->computeStockCheck($recipe);

        return response()->json([
            'recipe_id' => $recipe->id,
            'recipe_name' => $recipe->name,
            ...$check,
        ]);
    }

    // Llenado de CRUDs (store / storeRecipe - Crear): valida la receta y sus insumos, guarda en recipes y recipe_ingredient y retorna el JSON creado
    public function storeRecipe(Request $request)
    {
        if (! $this->checkModule('recipes_production') || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'waste_percentage' => 'required|numeric|between:0,100',
            'base_yield_kg' => 'nullable|numeric|min:0.0001',
            'shelf_life_days' => 'nullable|integer|min:1|max:3650',
            'waste_tolerance_pct' => 'nullable|numeric|between:0,100',
            'output_ingredient_id' => 'nullable|exists:ingredients,id',
            'ingredients' => 'required|array|min:1',
            'ingredients.*.ingredient_id' => 'required|exists:ingredients,id',
            'ingredients.*.quantity' => 'required|numeric|min:0.0001',
            'ingredients.*.unit' => 'required|in:kg,g,litro,ml,unidad',
        ]);

        $syncData = [];
        $computedMassKg = 0.0;
        $computedFallback = 0.0;

        foreach ($data['ingredients'] as $ing) {
            $ingredientModel = Ingredient::findOrFail($ing['ingredient_id']);
            $qty = (float) $ing['quantity'];
            $unit = (string) $ing['unit'];

            // Valida compatibilidad de unidades (lanza ValidationException 422 si son incompatibles)
            UnitConversionService::convert($qty, $unit, (string) $ingredientModel->unit);

            $mass = UnitConversionService::toMassKg($qty, $unit);
            if ($mass !== null) {
                $computedMassKg += $mass;
            }
            $computedFallback += $qty;

            $unitCost = isset($ing['unit_cost']) && $ing['unit_cost'] > 0
                ? (float) $ing['unit_cost']
                : (float) ($ingredientModel->cost_per_unit ?? 0);

            $syncData[$ing['ingredient_id']] = [
                'quantity' => $qty,
                'unit' => $unit,
                'unit_cost' => $unitCost,
            ];
        }

        $baseYield = isset($data['base_yield_kg']) && (float) $data['base_yield_kg'] > 0
            ? (float) $data['base_yield_kg']
            : ($computedMassKg > 0 ? round($computedMassKg, 4) : max(round($computedFallback, 4), 1.0));

        $recipe = DB::transaction(function () use ($data, $baseYield, $syncData) {
            $recipe = Recipe::create([
                'name' => trim($data['name']),
                'waste_percentage' => (float) $data['waste_percentage'],
                'base_yield_kg' => $baseYield,
                'shelf_life_days' => isset($data['shelf_life_days']) ? (int) $data['shelf_life_days'] : 15,
                'waste_tolerance_pct' => isset($data['waste_tolerance_pct']) ? (float) $data['waste_tolerance_pct'] : 3.00,
                'output_ingredient_id' => $data['output_ingredient_id'] ?? null,
            ]);

            $recipe->ingredients()->sync($syncData);

            return $recipe;
        });

        $recipe->load(['ingredients', 'outputIngredient']);
        $recipe->append(['stock_check']);

        return response()->json([
            'recipe' => $recipe,
            'message' => 'Receta guardada exitosamente con BOM y ficha técnica integrada',
        ], 201);
    }

    // Llenado de CRUDs (update / updateRecipe - Actualizar): actualiza los datos de la receta y sincroniza sus insumos en la tabla pivote
    public function updateRecipe(Request $request, $id)
    {
        if (! $this->checkModule('recipes_production') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'waste_percentage' => 'sometimes|numeric|between:0,100',
            'base_yield_kg' => 'sometimes|numeric|min:0.0001',
            'shelf_life_days' => 'sometimes|integer|min:1|max:3650',
            'waste_tolerance_pct' => 'sometimes|numeric|between:0,100',
            'output_ingredient_id' => 'nullable|exists:ingredients,id',
            'ingredients' => 'sometimes|array|min:1',
            'ingredients.*.ingredient_id' => 'required_with:ingredients|exists:ingredients,id',
            'ingredients.*.quantity' => 'required_with:ingredients|numeric|min:0.0001',
            'ingredients.*.unit' => 'required_with:ingredients|in:kg,g,litro,ml,unidad',
        ]);

        $syncData = null;
        if ($request->has('ingredients')) {
            $syncData = [];
            foreach ($data['ingredients'] as $ing) {
                $ingredientModel = Ingredient::findOrFail($ing['ingredient_id']);
                $qty = (float) $ing['quantity'];
                $unit = (string) $ing['unit'];

                UnitConversionService::convert($qty, $unit, (string) $ingredientModel->unit);

                $unitCost = isset($ing['unit_cost']) && $ing['unit_cost'] > 0
                    ? (float) $ing['unit_cost']
                    : (float) ($ingredientModel->cost_per_unit ?? 0);

                $syncData[$ing['ingredient_id']] = [
                    'quantity' => $qty,
                    'unit' => $unit,
                    'unit_cost' => $unitCost,
                ];
            }
        }

        $recipe = DB::transaction(function () use ($id, $request, $syncData) {
            $recipe = Recipe::with('ingredients')->findOrFail($id);
            $recipe->fill($request->only([
                'name',
                'waste_percentage',
                'base_yield_kg',
                'shelf_life_days',
                'waste_tolerance_pct',
                'output_ingredient_id',
            ]));
            $recipe->save();

            if ($syncData !== null) {
                $recipe->ingredients()->sync($syncData);
            }

            return $recipe;
        });

        $recipe->load(['ingredients', 'outputIngredient']);
        $recipe->append(['stock_check']);

        return response()->json(['recipe' => $recipe, 'message' => 'Receta actualizada']);
    }

    // Llenado de CRUDs (destroy / destroyRecipe - Eliminar): busca la receta por id, la desactiva en softDeletes y registra auditoria
    public function destroyRecipe($id)
    {
        if (! $this->checkModule('recipes_production') || (! Gate::allows('recipes.deactivate') && ! $this->canDelete())) {
            return $this->forbidden();
        }

        $recipe = Recipe::findOrFail($id);
        $oldName = $recipe->name;
        $recipe->delete();

        AuditLogService::log('recipe.deactivated', 'Recipe', (int) $id, ['name' => $oldName], ['deleted' => true]);

        return response()->json(['message' => 'Receta desactivada correctamente']);
    }

    public function simulateScale(Request $request)
    {
        if (! $this->checkModule('recipes_production')) {
            return $this->forbidden();
        }

        $request->validate([
            'recipe_id' => 'required|exists:recipes,id',
            'quantity_kg' => 'required|numeric|min:0.001',
        ]);

        $recipe = Recipe::with('ingredients')->findOrFail($request->recipe_id);
        $today = now()->toDateString();

        $baseYield = (float) $recipe->base_yield_kg > 0
            ? (float) $recipe->base_yield_kg
            : max((float) $recipe->ingredients->sum('pivot.quantity'), 0.001);

        $scaleFactor = (float) $request->quantity_kg / $baseYield;
        $baseTotalCost = 0.0;

        $ingredientDetails = $recipe->ingredients->map(function ($ingredient) use ($scaleFactor, $today, &$baseTotalCost) {
            $pivotQty = (float) $ingredient->pivot->quantity;
            $fromUnit = (string) ($ingredient->pivot->unit ?: $ingredient->unit);
            $baseUnit = (string) $ingredient->unit;

            try {
                $baseQtyInBaseUnit = UnitConversionService::convert($pivotQty, $fromUnit, $baseUnit);
            } catch (ValidationException $e) {
                $baseQtyInBaseUnit = $pivotQty;
            }

            $unitCost = (float) ($ingredient->pivot->unit_cost ?: $ingredient->cost_per_unit);
            $baseTotalCost += ($baseQtyInBaseUnit * $unitCost);

            $scaledQuantity = round($baseQtyInBaseUnit * $scaleFactor, 4);
            $scaledCost = $unitCost * $scaledQuantity;

            $available = (float) Batch::where('ingredient_id', $ingredient->id)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->sum('quantity');

            return [
                'ingredient_id' => $ingredient->id,
                'name' => $ingredient->name,
                'unit' => $baseUnit,
                'base_quantity' => $baseQtyInBaseUnit,
                'scaled_quantity' => $scaledQuantity,
                'unit_cost' => $unitCost,
                'scaled_cost' => round($scaledCost, 2),
                'available_in_stock' => round($available, 4),
                'has_stock' => $available >= $scaledQuantity,
            ];
        });

        $wasteAmount = $baseTotalCost * $scaleFactor * ((float) $recipe->waste_percentage / 100);
        $totalCost = ($baseTotalCost * $scaleFactor) + $wasteAmount;
        $costPerKg = $totalCost / (float) $request->quantity_kg;

        $missing = $ingredientDetails->filter(fn ($i) => ! $i['has_stock'])->values();

        return response()->json([
            'recipe_id' => $recipe->id,
            'recipe_name' => $recipe->name,
            'base_yield_kg' => $baseYield,
            'target_quantity_kg' => (float) $request->quantity_kg,
            'scale_factor' => round($scaleFactor, 4),
            'ingredients' => $ingredientDetails,
            'base_total_cost' => round($baseTotalCost, 2),
            'total_waste_cost' => round($wasteAmount, 2),
            'total_cost' => round($totalCost, 2),
            'cost_per_kg' => round($costPerKg, 2),
            'margin' => round($totalCost * 0.30, 2),
            'selling_price' => round($totalCost * 1.30, 2),
            'stock_status' => $missing->isEmpty() ? 'sufficient' : 'insufficient',
            'has_stock' => $missing->isEmpty(),
            'missing' => $missing,
        ]);
    }

    public function ingredients(Request $request)
    {
        if (! $this->checkModule('recipes_production') && ! $this->checkReadModule('recipes_production')) {
            return $this->forbidden();
        }

        $today = now()->toDateString();

        $ingredients = Ingredient::withSum('batches as total_stock', 'quantity')
            ->withSum(['batches as available_stock' => fn ($q) => $q
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)], 'quantity')
            ->orderBy('name')
            ->get();

        return response()->json(['ingredients' => $ingredients]);
    }

    protected function computeStockCheck(Recipe $recipe): array
    {
        $today = now()->toDateString();

        $items = $recipe->ingredients->map(function ($ingredient) use ($today) {
            $pivotQty = (float) $ingredient->pivot->quantity;
            $fromUnit = (string) ($ingredient->pivot->unit ?: $ingredient->unit);

            try {
                $required = UnitConversionService::convert($pivotQty, $fromUnit, (string) $ingredient->unit);
            } catch (ValidationException $e) {
                $required = $pivotQty;
            }

            $available = (float) Batch::where('ingredient_id', $ingredient->id)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->sum('quantity');

            $diff = round($available - $required, 4);

            return [
                'ingredient_id' => $ingredient->id,
                'name' => $ingredient->name,
                'unit' => $ingredient->unit,
                'required' => $required,
                'available' => round($available, 4),
                'difference' => $diff,
                'enough' => $diff >= 0,
                'missing_quantity' => $diff < 0 ? round(abs($diff), 4) : 0,
            ];
        })->values();

        $missing = $items->filter(fn ($i) => ! $i['enough'])->values();
        $sufficient = $missing->isEmpty();

        return [
            'sufficient' => $sufficient,
            'status' => $sufficient ? 'sufficient' : 'insufficient',
            'label' => $sufficient ? 'Insumos Suficientes' : 'Insumos Insuficientes',
            'items' => $items,
            'missing' => $missing,
        ];
    }

    public function productionOrders(Request $request)
    {
        if (! $this->checkModule('recipes_production') && ! $this->checkModule('reports_simulations')) {
            return $this->forbidden();
        }

        $query = ProductionOrder::with([
            'recipe.ingredients',
            'supervisor',
            'outputBatch.ingredient',
            'lotConsumptions.rawBatch',
            'lotConsumptions.ingredient',
        ])->orderBy('created_at', 'desc');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        return response()->json([
            'orders' => $query->get(),
        ]);
    }

    public function createProductionOrder(Request $request)
    {
        if (! $this->checkModule('recipes_production') || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $request->validate([
            'recipe_id' => 'required|exists:recipes,id',
            'target_quantity' => 'required|numeric|min:0.01',
            'notes' => 'nullable|string|max:1000',
        ]);

        return DB::transaction(function () use ($request) {
            $recipe = Recipe::with('ingredients')->findOrFail($request->recipe_id);
            $today = now()->toDateString();

            $baseYield = (float) $recipe->base_yield_kg > 0
                ? (float) $recipe->base_yield_kg
                : max((float) $recipe->ingredients->sum('pivot.quantity'), 0.001);

            $scaleFactor = (float) $request->target_quantity / $baseYield;

            $requirements = [];
            $shortages = [];

            foreach ($recipe->ingredients as $ingredient) {
                $pivotQty = (float) $ingredient->pivot->quantity * $scaleFactor;
                $fromUnit = (string) ($ingredient->pivot->unit ?: $ingredient->unit);
                $requiredQty = UnitConversionService::convert($pivotQty, $fromUnit, (string) $ingredient->unit);

                $batches = Batch::where('ingredient_id', $ingredient->id)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiration_date', 'asc')
                    ->orderBy('id', 'asc')
                    ->lockForUpdate()
                    ->get();

                $available = round((float) $batches->sum('quantity'), 4);

                if ($available < $requiredQty) {
                    $missingQty = round($requiredQty - $available, 4);
                    $shortages[] = [
                        'ingredient_id' => $ingredient->id,
                        'name' => $ingredient->name,
                        'unit' => $ingredient->unit,
                        'required' => $requiredQty,
                        'available' => $available,
                        'missing' => $missingQty,
                    ];
                }

                $requirements[] = [
                    'ingredient' => $ingredient,
                    'required_qty' => $requiredQty,
                    'available_before' => $available,
                    'batches' => $batches,
                ];
            }

            if (! empty($shortages)) {
                $summaryText = collect($shortages)
                    ->map(fn ($s) => "{$s['name']} (faltan {$s['missing']} {$s['unit']})")
                    ->implode(', ');

                return response()->json([
                    'error' => 'INSUFFICIENT_STOCK',
                    'message' => "No es posible iniciar la tanda: stock apto insuficiente en {$summaryText}.",
                    'shortages' => $shortages,
                ], 422);
            }

            $datePrefix = 'OP-' . date('Ymd');
            $todayCount = ProductionOrder::where('order_code', 'like', "{$datePrefix}%")->count() + 1;
            do {
                $orderCode = $datePrefix . '-' . str_pad((string) $todayCount, 3, '0', STR_PAD_LEFT);
                $todayCount++;
            } while (ProductionOrder::where('order_code', $orderCode)->exists());

            $order = ProductionOrder::create([
                'order_code' => $orderCode,
                'recipe_id' => $recipe->id,
                'supervisor_id' => Auth::id(),
                'target_quantity' => (float) $request->target_quantity,
                'target_unit' => 'kg',
                'theoretical_cost' => 0,
                'status' => 'in_progress',
                'bom_snapshot' => [],
                'notes' => $request->notes,
                'started_at' => now(),
            ]);

            $bomSnapshot = [];
            $totalWipCost = 0.0;

            foreach ($requirements as $req) {
                $ingredient = $req['ingredient'];
                $remainingToDeduct = (float) $req['required_qty'];
                $lineRealCost = 0.0;
                $lotsUsed = [];

                foreach ($req['batches'] as $batch) {
                    if ($remainingToDeduct <= 0.00001) {
                        break;
                    }

                    $deduct = round(min((float) $batch->quantity, $remainingToDeduct), 4);
                    if ($deduct <= 0) {
                        continue;
                    }

                    $lotCost = (float) $batch->unit_cost;
                    $batch->quantity = round((float) $batch->quantity - $deduct, 4);
                    $batch->save();

                    $remainingToDeduct = round($remainingToDeduct - $deduct, 4);

                    ProductionLotConsumption::create([
                        'production_order_id' => $order->id,
                        'raw_batch_id' => $batch->id,
                        'ingredient_id' => $ingredient->id,
                        'quantity_used' => $deduct,
                        'unit_cost' => $lotCost,
                    ]);

                    InventoryMovementService::record(
                        $batch,
                        'out_wip',
                        $deduct,
                        'ProductionOrder',
                        $order->id,
                        "Tránsito a WIP - Orden {$order->order_code}"
                    );

                    $lineRealCost += round($deduct * $lotCost, 2);
                    $lotsUsed[] = [
                        'batch_id' => $batch->id,
                        'batch_code' => $batch->batch_code,
                        'quantity' => $deduct,
                        'unit_cost' => $lotCost,
                    ];
                }

                $totalWipCost += $lineRealCost;
                $avgUnitCost = $req['required_qty'] > 0
                    ? round($lineRealCost / $req['required_qty'], 2)
                    : (float) $ingredient->cost_per_unit;

                $bomSnapshot[] = [
                    'ingredient_id' => $ingredient->id,
                    'name' => $ingredient->name,
                    'unit' => $ingredient->unit,
                    'base_quantity' => (float) $ingredient->pivot->quantity,
                    'theoretical_quantity' => $req['required_qty'],
                    'unit_cost' => $avgUnitCost,
                    'theoretical_subtotal' => round($lineRealCost, 2),
                    'available_in_stock' => $req['available_before'],
                    'has_stock' => true,
                    'lots_used' => $lotsUsed,
                ];
            }

            $order->bom_snapshot = $bomSnapshot;
            $order->theoretical_cost = round($totalWipCost, 2);
            $order->save();

            $order->load([
                'recipe.ingredients',
                'supervisor',
                'lotConsumptions.rawBatch',
                'lotConsumptions.ingredient',
            ]);

            return response()->json([
                'order' => $order,
                'message' => "Tanda {$order->order_code} iniciada: materia prima descontada por FEFO a Inventario en Proceso (WIP).",
            ], 201);
        });
    }

    public function showProductionOrder($id)
    {
        $order = ProductionOrder::with([
            'recipe.ingredients',
            'supervisor',
            'outputBatch.ingredient',
            'lotConsumptions.rawBatch',
            'lotConsumptions.ingredient',
        ])->findOrFail($id);

        return response()->json(['order' => $order]);
    }

    public function closeProductionOrder(Request $request, $id)
    {
        if (! $this->checkModule('recipes_production') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $request->validate([
            'actual_quantity' => 'required|numeric|min:0.01',
            'physical_waste_kg' => 'required|numeric|min:0',
            'notes' => 'nullable|string|max:1000',
        ]);

        return DB::transaction(function () use ($request, $id) {
            $order = ProductionOrder::with(['recipe', 'lotConsumptions.ingredient', 'lotConsumptions.rawBatch'])
                ->where('id', $id)
                ->where('status', 'in_progress')
                ->lockForUpdate()
                ->firstOrFail();

            $inputTotalKg = 0.0;
            $totalRealCost = 0.0;
            $processedConsumedItems = [];

            if ($order->lotConsumptions->isNotEmpty()) {
                foreach ($order->lotConsumptions as $c) {
                    $qtyUsed = (float) $c->quantity_used;
                    $unitCost = (float) $c->unit_cost;
                    $subtotal = round($qtyUsed * $unitCost, 2);
                    $totalRealCost += $subtotal;

                    $massKg = UnitConversionService::toMassKg($qtyUsed, $c->ingredient?->unit ?? 'kg');
                    if ($massKg !== null) {
                        $inputTotalKg += $massKg;
                    }

                    $processedConsumedItems[] = [
                        'ingredient_id' => $c->ingredient_id,
                        'raw_batch_id' => $c->raw_batch_id,
                        'batch_code' => $c->rawBatch?->batch_code,
                        'name' => $c->ingredient?->name ?? 'Insumo',
                        'unit' => $c->ingredient?->unit ?? 'kg',
                        'actual_quantity' => $qtyUsed,
                        'unit_cost' => $unitCost,
                        'real_subtotal' => $subtotal,
                    ];
                }
            } else {
                // Respaldo seguro para tandas emitidas antes de Fase 2A
                foreach (($order->bom_snapshot ?? []) as $snap) {
                    $qty = (float) ($snap['theoretical_quantity'] ?? 0);
                    $unitCost = (float) ($snap['unit_cost'] ?? 0);
                    $subtotal = round($qty * $unitCost, 2);
                    $totalRealCost += $subtotal;

                    $massKg = UnitConversionService::toMassKg($qty, $snap['unit'] ?? 'kg');
                    if ($massKg !== null) {
                        $inputTotalKg += $massKg;
                    }

                    $processedConsumedItems[] = [
                        'ingredient_id' => $snap['ingredient_id'] ?? null,
                        'name' => $snap['name'] ?? 'Insumo',
                        'unit' => $snap['unit'] ?? 'kg',
                        'actual_quantity' => $qty,
                        'unit_cost' => $unitCost,
                        'real_subtotal' => $subtotal,
                    ];
                }
            }

            if ($inputTotalKg <= 0) {
                $inputTotalKg = (float) $order->target_quantity;
            }
            $inputTotalKg = round($inputTotalKg, 4);

            $actualYieldKg = round((float) $request->actual_quantity, 4);
            $physicalWasteKg = round((float) $request->physical_waste_kg, 4);
            $maxAllowedKg = round($inputTotalKg * 1.15, 4);

            if (($actualYieldKg + $physicalWasteKg) > $maxAllowedKg) {
                return response()->json([
                    'error' => 'MASS_BALANCE_EXCEEDED',
                    'message' => "Error en Balance de Masas: Producto Terminado ({$actualYieldKg} kg) + Merma Física ({$physicalWasteKg} kg) supera el máximo permitido del 115% ({$maxAllowedKg} kg) respecto a la entrada WIP ({$inputTotalKg} kg).",
                ], 422);
            }

            $invisibleWasteKg = max(0.0, round($inputTotalKg - $actualYieldKg - $physicalWasteKg, 4));
            $totalRealCost = round($totalRealCost, 2);
            $realUnitCost = $actualYieldKg > 0 ? round($totalRealCost / $actualYieldKg, 2) : 0.0;

            $ptItem = $order->recipe?->output_ingredient_id
                ? Ingredient::find($order->recipe->output_ingredient_id)
                : null;

            $ptName = 'PT - ' . $order->recipe->name;
            if (! $ptItem) {
                $ptItem = Ingredient::where('name', $ptName)->first();
            }

            if (! $ptItem) {
                $nextNum = (int) Ingredient::withTrashed()->max('id') + 1;
                do {
                    $sku = 'SKU-PT-' . str_pad((string) $nextNum, 3, '0', STR_PAD_LEFT);
                    $nextNum++;
                } while (Ingredient::withTrashed()->where('sku', $sku)->exists());

                $ptItem = Ingredient::create([
                    'sku' => $sku,
                    'name' => $ptName,
                    'item_type' => 'finished_good',
                    'unit' => $order->target_unit ?: 'kg',
                    'measurement_mode' => 'weight',
                    'cost_per_unit' => $realUnitCost,
                    'min_stock' => 50,
                ]);
            }

            if ($order->recipe && ! $order->recipe->output_ingredient_id) {
                $order->recipe->output_ingredient_id = $ptItem->id;
                $order->recipe->save();
            }

            $shelfLifeDays = (int) ($order->recipe?->shelf_life_days ?: 15);
            $batchPrefix = 'BCH-PT-' . strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $order->recipe->name), 0, 3));
            $baseBatchCode = $batchPrefix . '-' . now()->format('YmdHis');
            $outputBatchCode = $baseBatchCode;
            $seq = 1;
            while (Batch::where('batch_code', $outputBatchCode)->exists()) {
                $outputBatchCode = $baseBatchCode . '-' . $seq;
                $seq++;
            }

            do {
                $qrHash = 'QR-' . strtoupper(Str::random(10));
            } while (Batch::where('qr_code_hash', $qrHash)->exists());

            $ptExpirationDate = now()->addDays($shelfLifeDays);
            $outputBatch = Batch::create([
                'ingredient_id' => $ptItem->id,
                'batch_code' => $outputBatchCode,
                'supplier_name' => 'Planta de Producción Interna (Orden ' . $order->order_code . ')',
                'qr_code_hash' => $qrHash,
                'storage_zone' => 'Refrigerado',
                'quantity' => $actualYieldKg,
                'initial_quantity' => $actualYieldKg,
                'expiration_date' => $ptExpirationDate->toDateString(),
                'status' => Batch::fefoStatusFor($ptExpirationDate),
                'received_at' => now(),
                'unit_cost' => $realUnitCost,
            ]);

            InventoryMovementService::record(
                $outputBatch,
                'in_pt',
                $actualYieldKg,
                'ProductionOrder',
                $order->id,
                "Alta Producto Terminado - Orden {$order->order_code}"
            );

            if ($physicalWasteKg > 0) {
                $avgInputKgCost = $inputTotalKg > 0 ? round($totalRealCost / $inputTotalKg, 2) : $realUnitCost;
                InventoryMovement::create([
                    'batch_id' => $outputBatch->id,
                    'ingredient_id' => $ptItem->id,
                    'type' => 'waste',
                    'quantity' => $physicalWasteKg,
                    'unit_cost' => $avgInputKgCost,
                    'total_cost' => round($physicalWasteKg * $avgInputKgCost, 2),
                    'reference_type' => 'ProductionOrder',
                    'reference_id' => $order->id,
                    'user_id' => Auth::id(),
                    'notes' => "Merma física en proceso ({$order->order_code}) · Merma invisible calculada: {$invisibleWasteKg} kg",
                    'occurred_at' => now(),
                ]);
            }

            $order->actual_quantity = $actualYieldKg;
            $order->physical_waste_kg = $physicalWasteKg;
            $order->invisible_waste_kg = $invisibleWasteKg;
            $order->real_cost = $totalRealCost;
            $order->real_unit_cost = $realUnitCost;
            $order->status = 'completed';
            $order->output_batch_id = $outputBatch->id;
            $order->consumed_items = $processedConsumedItems;
            $order->completed_at = now();
            if ($request->filled('notes')) {
                $order->notes = ($order->notes ? $order->notes . "\n" : '') . 'Cierre: ' . $request->notes;
            }
            $order->save();

            $order->load([
                'recipe.ingredients',
                'supervisor',
                'outputBatch.ingredient',
                'lotConsumptions.rawBatch',
                'lotConsumptions.ingredient',
            ]);

            AuditLogService::log('production.closed', 'ProductionOrder', $order->id, ['status' => 'in_progress'], [
                'order_code' => $order->order_code,
                'actual_quantity' => $actualYieldKg,
                'physical_waste_kg' => $physicalWasteKg,
                'invisible_waste_kg' => $invisibleWasteKg,
                'real_cost' => $totalRealCost,
                'output_batch_id' => $outputBatch->id,
            ]);

            return response()->json([
                'order' => $order,
                'mass_balance' => [
                    'input_total_kg' => $inputTotalKg,
                    'actual_quantity' => $actualYieldKg,
                    'physical_waste_kg' => $physicalWasteKg,
                    'invisible_waste_kg' => $invisibleWasteKg,
                    'real_cost' => $totalRealCost,
                    'real_unit_cost' => $realUnitCost,
                ],
                'message' => "Tanda {$order->order_code} cerrada por Balance de Masas. Alta PT: {$actualYieldKg} kg ({$outputBatchCode}) a " . number_format($realUnitCost, 0, ',', '.') . " COP/kg · Merma invisible: {$invisibleWasteKg} kg.",
            ]);
        });
    }

    public function getFloorWastes(Request $request)
    {
        if (! $this->checkModule('recipes_production') && ! $this->checkModule('reports_simulations')) {
            return $this->forbidden();
        }

        $wastes = FloorWaste::with(['ingredient', 'user'])
            ->orderBy('created_at', 'desc')
            ->limit(100)
            ->get();

        $todayTotalCost = FloorWaste::whereDate('created_at', today())->sum('total_cost');
        $todayQuantity = FloorWaste::whereDate('created_at', today())->sum('quantity');

        return response()->json([
            'wastes' => $wastes,
            'summary' => [
                'today_total_cost' => (float) $todayTotalCost,
                'today_quantity' => (float) $todayQuantity,
            ],
        ]);
    }

    public function storeFloorWaste(Request $request)
    {
        if (! $this->checkModule('recipes_production') || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $request->validate([
            'wastes' => 'required|array|min:1',
            'wastes.*.ingredient_id' => 'required|exists:ingredients,id',
            'wastes.*.quantity' => 'required|numeric|min:0.001',
            'wastes.*.reason' => 'required|string|max:255',
        ]);

        return DB::transaction(function () use ($request) {
            $createdWastes = [];
            $totalCostWrittenOff = 0.0;

            foreach ($request->wastes as $w) {
                $ingId = $w['ingredient_id'];
                $qty = (float) $w['quantity'];
                $ingredient = Ingredient::lockForUpdate()->findOrFail($ingId);
                $unitCost = (float) $ingredient->cost_per_unit;
                $itemCost = round($qty * $unitCost, 2);
                $totalCostWrittenOff += $itemCost;

                $record = FloorWaste::create([
                    'user_id' => Auth::id(),
                    'ingredient_id' => $ingId,
                    'quantity' => $qty,
                    'unit' => $w['unit'] ?? $ingredient->unit,
                    'unit_cost' => $unitCost,
                    'total_cost' => $itemCost,
                    'reason' => $w['reason'],
                    'notes' => $w['notes'] ?? null,
                ]);

                $remaining = $qty;
                $batches = Batch::where('ingredient_id', $ingId)
                    ->where('is_quarantined', false)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiration_date', 'asc')
                    ->lockForUpdate()
                    ->get();

                foreach ($batches as $b) {
                    if ($remaining <= 0) break;
                    $deduct = min((float) $b->quantity, $remaining);
                    $b->quantity = (float) $b->quantity - $deduct;
                    $b->save();
                    $remaining -= $deduct;

                    InventoryMovementService::record($b, 'waste', $deduct, 'FloorWaste', $record->id, $w['reason']);
                }

                $createdWastes[] = $record;
            }

            return response()->json([
                'message' => "Se aplicaron " . count($createdWastes) . " bajas de merma correctamente por un total de " . number_format($totalCostWrittenOff, 0, ',', '.') . " COP.",
                'total_cost' => $totalCostWrittenOff,
                'items_count' => count($createdWastes),
            ], 201);
        });
    }

    protected function checkModule(string $module): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasModuleAccess($module);
    }

    protected function checkReadModule(string $module): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasReadModuleAccess($module);
    }

    protected function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && in_array('create', $user->role_permissions['can'] ?? []);
    }

    protected function canUpdate(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && in_array('update', $user->role_permissions['can'] ?? []);
    }

    protected function canDelete(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && in_array('delete', $user->role_permissions['can'] ?? []);
    }
}
```

### backend/app/Http/Controllers/MicroDeliveryController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\DeliveryIncident;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Route as DeliveryRoute;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\OrderReturnService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MicroDeliveryController extends Controller
{
    public function orders(Request $request)
    {
        if (! $this->canViewOrders()) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $baseQuery = Order::query()
            ->where('status', '!=', 'cancelled')
            ->when($user && $user->isTransportista(), fn ($q) => $q->where('driver_id', $user->id))
            ->when($request->route_id, fn ($q) => $q->where('route_id', $request->route_id))
            ->when($request->driver_id, fn ($q) => $q->where('driver_id', $request->driver_id))
            ->when($request->payment_method, fn ($q) => $q->where('payment_method', $request->payment_method))
            ->when($request->status, fn ($q) => $q->where('payment_status', $request->status))
            ->when($request->boolean('unclosed_only'), fn ($q) => $q->whereNull('cash_closure_id'));

        $orders = (clone $baseQuery)
            ->with(['route:id,route_code,delivery_zone', 'driver:id,name,vehicle', 'client:id,business_name'])
            ->orderByDesc('id')
            ->paginate(20);

        $summary = [
            'total' => (clone $baseQuery)->count(),
            'cash_total' => round((float) (clone $baseQuery)->where('payment_method', 'cash')->sum('amount'), 2),
            'digital_total' => round((float) (clone $baseQuery)->whereIn('payment_method', ['qr', 'transfer'])->sum('amount'), 2),
            'credit_total' => round((float) (clone $baseQuery)->where('payment_method', 'credit')->sum('amount'), 2),
            'collected' => round((float) (clone $baseQuery)->where('payment_status', 'completed')->sum('amount'), 2),
            'pending' => round((float) (clone $baseQuery)->where('payment_status', 'pending')->sum('amount'), 2),
            'confirmed' => round((float) (clone $baseQuery)->where('payment_status', 'confirmed')->sum('amount'), 2),
        ];

        return response()->json([
            'orders' => $orders->items(),
            'meta' => [
                'total' => $orders->total(),
                'pages' => $orders->lastPage(),
                'current_page' => $orders->currentPage(),
            ],
            'summary' => $summary,
        ]);
    }

    public function updatePayment(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_id' => 'required|integer|exists:orders,id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'received_amount' => 'required|numeric|min:0',
            'reference' => 'nullable|string|max:120',
            'proof_url' => 'nullable|string|max:255',
            'signature_url' => 'nullable|string|max:255',
            'client_event_id' => 'nullable|string|max:100',
            'contingency' => 'sometimes|boolean',
            'contingency_reason' => 'nullable|string|max:500',
        ]);

        if (! empty($data['client_event_id'])) {
            $existingPayment = Payment::with('order')
                ->where('client_event_id', trim((string) $data['client_event_id']))
                ->first();

            if ($existingPayment) {
                return response()->json([
                    'order' => $existingPayment->order,
                    'payment' => $existingPayment,
                    'idempotent_hit' => true,
                    'change_due' => (float) $existingPayment->change_due,
                    'message' => 'Pago ya sincronizado previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $data['order_id']);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        if (! empty($data['contingency'])) {
            if (! $this->canBypass()) {
                return $this->forbidden();
            }
            if (empty($data['contingency_reason'])) {
                return response()->json(['message' => 'El motivo de contingencia es obligatorio'], 422);
            }
        }

        return DB::transaction(function () use ($data, $order, $user) {
            $lockedOrder = Order::lockForUpdate()->findOrFail($order->id);

            $received = round((float) $data['received_amount'], 2);
            $changeDue = round(max(0, $received - (float) $lockedOrder->amount), 2);

            $lockedOrder->payment_method = $data['payment_method'];
            $lockedOrder->received_amount = $received;
            $lockedOrder->change_due = $changeDue;
            $lockedOrder->payment_status = $data['payment_method'] === 'credit' ? 'pending' : 'confirmed';

            if (! empty($data['reference'])) {
                $lockedOrder->bank_reference = trim((string) $data['reference']);
            }
            if (! empty($data['proof_url'])) {
                $lockedOrder->transfer_proof_url = trim((string) $data['proof_url']);
            }
            if (! empty($data['signature_url'])) {
                $lockedOrder->signature_url = trim((string) $data['signature_url']);
            }
            if (! empty($data['contingency'])) {
                $lockedOrder->contingency = true;
                $lockedOrder->contingency_reason = trim((string) $data['contingency_reason']);
            }
            $lockedOrder->save();

            $payment = Payment::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $lockedOrder->route_id,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'method' => $data['payment_method'],
                'amount' => (float) $lockedOrder->amount,
                'received_amount' => $received,
                'change_due' => $changeDue,
                'reference' => ! empty($data['reference']) ? trim((string) $data['reference']) : null,
                'proof_url' => ! empty($data['proof_url']) ? trim((string) $data['proof_url']) : null,
                'signature_url' => ! empty($data['signature_url']) ? trim((string) $data['signature_url']) : null,
                'client_event_id' => ! empty($data['client_event_id']) ? trim((string) $data['client_event_id']) : null,
                'status' => Payment::STATUS_RECORDED,
                'recorded_by' => $user->id,
                'paid_at' => now(),
            ]);

            if (! empty($data['contingency'])) {
                AuditLogService::log('payment.contingency_recorded', 'Payment', $payment->id, null, [
                    'order_id' => $lockedOrder->id,
                    'method' => $data['payment_method'],
                    'amount' => (float) $lockedOrder->amount,
                    'reason' => $lockedOrder->contingency_reason,
                ]);
            }

            return response()->json([
                'order' => $lockedOrder->fresh(),
                'payment' => $payment,
                'message' => $lockedOrder->contingency ? 'Pago registrado por contingencia' : 'Pago registrado exitosamente',
                'change_due' => $changeDue,
            ]);
        });
    }

    public function completeDelivery(Request $request, $id)
    {
        if (! $this->checkAbility('driver.deliveries') && ! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $id);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        if (is_string($request->input('returns'))) {
            $decoded = json_decode($request->input('returns'), true);
            if (is_array($decoded)) {
                $request->merge(['returns' => $decoded]);
            }
        }

        $data = $request->validate([
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'received_amount' => 'nullable|numeric|min:0',
            'reference' => 'nullable|string|max:120',
            'client_event_id' => 'nullable|string|max:100',
            'pod_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'transfer_proof' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'signature_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'signature_base64' => 'nullable|string',
            'returns' => 'nullable|array',
            'returns.*.order_item_id' => 'required|integer|exists:order_items,id',
            'returns.*.quantity_returned' => 'required|numeric|min:0.0001',
            'returns.*.reason' => 'nullable|string|max:200',
            'returns.*.disposition' => 'nullable|in:quarantine,restock,waste',
        ]);

        if (! empty($data['client_event_id'])) {
            $eventId = trim((string) $data['client_event_id']);
            $existingPayment = Payment::with('order.items.ingredient', 'order.returns')
                ->where('client_event_id', $eventId)
                ->first();

            if ($existingPayment) {
                return response()->json([
                    'order' => $existingPayment->order,
                    'payment' => $existingPayment,
                    'returns' => $existingPayment->order?->returns ?? [],
                    'idempotent_hit' => true,
                    'change_due' => (float) $existingPayment->change_due,
                    'message' => 'Entrega ya sincronizada previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        return DB::transaction(function () use ($request, $data, $order, $user) {
            $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($order->id);

            $podUrl = $lockedOrder->pod_photo_url;
            if ($request->hasFile('pod_photo')) {
                $path = $request->file('pod_photo')->store('pod', 'public');
                $podUrl = Storage::url($path);
            }

            $proofUrl = $lockedOrder->transfer_proof_url;
            if ($request->hasFile('transfer_proof')) {
                $path = $request->file('transfer_proof')->store('proofs', 'public');
                $proofUrl = Storage::url($path);
            }

            $signatureUrl = $lockedOrder->signature_url;
            if ($request->hasFile('signature_file')) {
                $path = $request->file('signature_file')->store('signatures', 'public');
                $signatureUrl = Storage::url($path);
            } elseif (! empty($data['signature_base64'])) {
                $storedSig = $this->storeBase64Signature($data['signature_base64'], $lockedOrder->id);
                if ($storedSig) {
                    $signatureUrl = $storedSig;
                }
            }

            $createdReturns = [];
            $returnsInput = $data['returns'] ?? [];

            if (! empty($returnsInput)) {
                $retResult = OrderReturnService::apply($lockedOrder, [
                    'return_type' => 'partial',
                    'reason' => $returnsInput[0]['reason'] ?? 'Devolución parcial registrada en entrega',
                    'disposition' => $returnsInput[0]['disposition'] ?? 'quarantine',
                    'items' => $returnsInput,
                ], $user->id);

                if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                    return $retResult;
                }

                $createdReturns = $retResult['returns'];
                $lockedOrder->refresh();
            } else {
                foreach ($lockedOrder->items as $item) {
                    $deliveredQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                    $item->quantity_delivered = round($deliveredQty, 4);
                    $item->subtotal = round($deliveredQty * (float) $item->unit_price, 2);
                    $item->save();
                }

                if ($lockedOrder->items->isNotEmpty()) {
                    $lockedOrder->amount = round((float) $lockedOrder->items()->sum('subtotal'), 2);
                }
                $lockedOrder->status = 'delivered';
            }

            $orderAmount = round((float) $lockedOrder->amount, 2);
            $received = isset($data['received_amount']) && $data['received_amount'] !== null
                ? round((float) $data['received_amount'], 2)
                : ($data['payment_method'] === 'credit' ? 0.00 : $orderAmount);
            $changeDue = round(max(0, $received - $orderAmount), 2);

            $lockedOrder->payment_method = $data['payment_method'];
            $lockedOrder->received_amount = $received;
            $lockedOrder->change_due = $changeDue;
            $lockedOrder->pod_photo_url = $podUrl;
            $lockedOrder->transfer_proof_url = $proofUrl;
            $lockedOrder->signature_url = $signatureUrl;

            if (! empty($data['reference'])) {
                $lockedOrder->bank_reference = trim((string) $data['reference']);
            }

            if ($lockedOrder->status !== 'cancelled') {
                $lockedOrder->payment_status = $data['payment_method'] === 'credit' ? 'pending' : 'confirmed';
            }
            $lockedOrder->save();

            $payment = Payment::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $lockedOrder->route_id,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'method' => $data['payment_method'],
                'amount' => $orderAmount,
                'received_amount' => $received,
                'change_due' => $changeDue,
                'reference' => ! empty($data['reference']) ? trim((string) $data['reference']) : null,
                'proof_url' => $proofUrl,
                'signature_url' => $signatureUrl,
                'client_event_id' => ! empty($data['client_event_id']) ? trim((string) $data['client_event_id']) : null,
                'status' => Payment::STATUS_RECORDED,
                'recorded_by' => $user->id,
                'paid_at' => now(),
            ]);

            AuditLogService::log('driver.delivery_completed', 'Order', $lockedOrder->id, null, [
                'payment_id' => $payment->id,
                'payment_method' => $data['payment_method'],
                'amount' => $orderAmount,
                'returns_count' => count($createdReturns),
                'client_event_id' => $data['client_event_id'] ?? null,
            ]);

            $freshOrder = $lockedOrder->fresh(['items.ingredient', 'returns', 'client', 'route']);

            return response()->json([
                'order' => $freshOrder,
                'payment' => $payment,
                'returns' => $createdReturns,
                'change_due' => $changeDue,
                'message' => count($createdReturns) > 0
                    ? "Entrega completada con devolución parcial en #PED-{$lockedOrder->id}."
                    : "Entrega POD y recaudo confirmados para #PED-{$lockedOrder->id}.",
            ], 200);
        });
    }

    public function rejectDelivery(Request $request, $id)
    {
        if (! $this->checkAbility('driver.deliveries') && ! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $id);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'reason' => 'required|string|max:200',
            'disposition' => 'nullable|in:quarantine,restock,waste',
            'pod_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'client_event_id' => 'nullable|string|max:100',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        if (! empty($data['client_event_id'])) {
            $eventId = trim((string) $data['client_event_id']);
            $existingLog = AuditLog::where('action', 'driver.delivery_rejected')
                ->where('model_id', $order->id)
                ->orderByDesc('id')
                ->take(10)
                ->get()
                ->first(fn (AuditLog $l) => ($l->new_values['client_event_id'] ?? null) === $eventId);

            if ($existingLog) {
                return response()->json([
                    'order' => $order->load(['items.ingredient', 'returns']),
                    'idempotent_hit' => true,
                    'message' => 'Rechazo ya sincronizado previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        return DB::transaction(function () use ($request, $data, $order, $user) {
            $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($order->id);

            $podUrl = $lockedOrder->pod_photo_url;
            if ($request->hasFile('pod_photo')) {
                $path = $request->file('pod_photo')->store('pod', 'public');
                $podUrl = Storage::url($path);
                $lockedOrder->pod_photo_url = $podUrl;
                $lockedOrder->save();
            }

            $retResult = OrderReturnService::apply($lockedOrder, [
                'return_type' => 'full_reject',
                'reason' => $data['reason'],
                'disposition' => $data['disposition'] ?? 'quarantine',
            ], $user->id);

            if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                return $retResult;
            }

            $routeId = $lockedOrder->route_id ?: DeliveryRoute::where('driver_id', $lockedOrder->driver_id ?? $user->id)
                ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
                ->orderByDesc('id')
                ->value('id');

            $incident = DeliveryIncident::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $routeId,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'type' => DeliveryIncident::TYPE_CLIENT_REJECTED,
                'description' => $data['reason'],
                'latitude' => $data['latitude'] ?? null,
                'longitude' => $data['longitude'] ?? null,
                'evidence_photo_url' => $podUrl,
                'status' => DeliveryIncident::STATUS_OPEN,
                'reported_at' => now(),
            ]);

            AuditLogService::log('driver.delivery_rejected', 'Order', $lockedOrder->id, null, [
                'incident_id' => $incident->id,
                'reason' => $data['reason'],
                'disposition' => $data['disposition'] ?? 'quarantine',
                'client_event_id' => $data['client_event_id'] ?? null,
            ]);

            return response()->json([
                'order' => $lockedOrder->fresh(['items.ingredient', 'returns', 'client', 'route']),
                'incident' => $incident->toPanelArray(),
                'returns' => $retResult['returns'],
                'message' => $retResult['message'],
            ], 200);
        });
    }

    private function storeBase64Signature(string $raw, int $orderId): ?string
    {
        $ext = 'png';
        $payload = trim($raw);

        if (preg_match('/^data:image\/(png|svg\+xml|jpeg|jpg|webp);base64,(.+)$/is', $payload, $m)) {
            $mimeSubtype = strtolower($m[1]);
            $ext = match ($mimeSubtype) {
                'svg+xml' => 'svg',
                'jpeg', 'jpg' => 'jpg',
                'webp' => 'webp',
                default => 'png',
            };
            $payload = $m[2];
        }

        $binary = base64_decode($payload, true);
        if ($binary === false || strlen($binary) === 0 || strlen($binary) > 4 * 1024 * 1024) {
            return null;
        }

        $filename = 'signatures/sig-order-' . $orderId . '-' . Str::random(8) . '.' . $ext;
        Storage::disk('public')->put($filename, $binary);

        return Storage::url($filename);
    }

    public function drivers()
    {
        if (! $this->checkModule('orders_delivery') && ! $this->checkAbility('cash.read')) {
            return $this->forbidden();
        }
        $drivers = User::where('role', User::ROLE_TRANSPORTISTA)
            ->orWhere('role', User::ROLE_SUPERVISOR_LOGISTICO)
            ->orWhere('role', User::ROLE_ADMINISTRADOR)
            ->get();
        return response()->json(['drivers' => $drivers]);
    }

    protected function canViewOrders(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && ($user->hasModuleAccess('orders_delivery') || $user->hasAbility('cash.read'));
    }

    protected function checkAbility(string $ability): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && $user->hasAbility($ability);
    }

    public function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('create', $user->role_permissions['can'] ?? [], true);
    }

    public function canUpdate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('update', $user->role_permissions['can'] ?? [], true);
    }

    public function canBypass(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }
        return in_array($user->role, [
            User::ROLE_ADMINISTRADOR,
            User::ROLE_SUPERVISOR_LOGISTICO,
            User::ROLE_SUPERVISOR_PRODUCCION,
        ], true);
    }
}
```

### backend/app/Http/Controllers/MicroStockController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Supplier;
use App\Models\TareStandard;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\InventoryMovementService;
use App\Services\InventoryValuationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MicroStockController extends Controller
{

    // Llenado de CRUDs (index - Listar): consulta los lotes ordenados por fecha de vencimiento (FEFO) con su insumo y devuelve el JSON paginado
    public function index(Request $request)
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        $query = Batch::with('ingredient')
            ->orderBy('expiration_date', 'asc');

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->has('ingredient_id') && $request->ingredient_id) {
            $query->where('ingredient_id', $request->ingredient_id);
        }

        if ($request->filled('supplier_name')) {
            $query->where('supplier_name', 'like', '%' . $request->supplier_name . '%');
        }

        if ($request->filled('storage_zone')) {
            $query->where('storage_zone', $request->storage_zone);
        }

        if ($request->has('quarantined') && $request->quarantined !== '' && $request->quarantined !== null) {
            $query->where('is_quarantined', filter_var($request->quarantined, FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn($qq) => $qq
                ->where('batch_code', 'like', "%{$s}%")
                ->orWhere('qr_code_hash', 'like', "%{$s}%")
                ->orWhere('supplier_name', 'like', "%{$s}%"));
        }

        $batches = $query->paginate(20);

        $batches->getCollection()->transform(function ($batch) {
            $batch->status = Batch::fefoStatusFor($batch->expiration_date);
            return $batch;
        });

        return response()->json([
            'batches' => $batches->items(),
            'meta' => [
                'total' => $batches->total(),
                'current_page' => $batches->currentPage(),
                'pages' => $batches->lastPage(),
            ],
            'summary' => $this->stockSummary(),
        ]);
    }

    public function qrScan(Request $request)
    {
        if (! $this->hasStockWriteAccess()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'qr_code_hash' => 'required|string|max:255',
            'batch_code' => 'required|string|max:255',
            'ingredient_id' => 'required|integer|exists:ingredients,id',
            'supplier_name' => 'required|string|max:255',
            'quantity' => 'required|numeric|min:0.0001',
            'expiration_date' => 'required|date',
        ]);

        $duplicated = Batch::where('qr_code_hash', $data['qr_code_hash'])->first();

        if ($duplicated) {
            return response()->json([
                'error' => 'QR_DUPLICADO',
                'message' => "El código QR ya está registrado en el lote {$duplicated->batch_code}.",
                'batch' => $duplicated->load('ingredient'),
            ], 409);
        }

        $batch = DB::transaction(function () use ($data) {
            $ingredient = Ingredient::find($data['ingredient_id']);
            $b = Batch::create([
                'ingredient_id' => $data['ingredient_id'],
                'batch_code' => $data['batch_code'],
                'supplier_name' => $data['supplier_name'],
                'qr_code_hash' => $data['qr_code_hash'],
                'quantity' => $data['quantity'],
                'initial_quantity' => $data['quantity'],
                'expiration_date' => $data['expiration_date'],
                'status' => Batch::fefoStatusFor($data['expiration_date']),
                'received_at' => now(),
                'unit_cost' => $ingredient ? $ingredient->cost_per_unit : null,
            ]);

            InventoryMovementService::record($b, 'in', (float) $b->quantity, 'QrScan', $b->id);

            return $b;
        });

        $batch->load('ingredient');

        return response()->json([
            'message' => 'Lote registrado exitosamente desde QR',
            'batch' => $batch,
            'summary' => $this->stockSummary(),
            'alerts' => $this->alertsPayload(),
        ], 201);
    }

    // Llenado de CRUDs (store - Crear): valida los datos del lote recibidos del cliente, crea el registro en batches y retorna el JSON con el lote creado
    public function store(Request $request)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $request->validate([
            'ingredient_id' => 'required|exists:ingredients,id',
            'batch_code' => 'required|string|max:255',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'supplier_name' => 'nullable|string|max:255',
            'supplier_batch_code' => 'nullable|string|max:100',
            'quantity' => 'required|numeric|min:0.0001',
            'expiration_date' => 'required|date',
            'received_at' => 'nullable|date',
        ]);

        if (Batch::where('batch_code', $request->batch_code)->exists()) {
            return response()->json(['message' => 'El código de lote ya existe'], 422);
        }

        $batch = DB::transaction(function () use ($request) {
            $ingredient = Ingredient::find($request->ingredient_id);
            $supplierInfo = $this->resolveSupplier(
                $request->filled('supplier_id') ? (int) $request->supplier_id : null,
                $request->supplier_name
            );

            $b = Batch::create([
                'ingredient_id' => $request->ingredient_id,
                'supplier_id' => $supplierInfo['supplier_id'],
                'batch_code' => $request->batch_code,
                'supplier_name' => $supplierInfo['supplier_name'],
                'supplier_batch_code' => $request->supplier_batch_code,
                'qr_code_hash' => $this->generateUniqueQrHash(),
                'quantity' => $request->quantity,
                'initial_quantity' => $request->quantity,
                'expiration_date' => $request->expiration_date,
                'status' => Batch::fefoStatusFor($request->expiration_date),
                'received_at' => $request->received_at ?: now(),
                'unit_cost' => $ingredient ? $ingredient->cost_per_unit : null,
            ]);

            InventoryMovementService::record($b, 'in', (float) $b->quantity, 'ManualEntry', $b->id);

            return $b;
        });

        $batch->load('ingredient');

        return response()->json(['batch' => $batch, 'summary' => $this->stockSummary()], 201);
    }

    public function alerts()
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        return response()->json($this->alertsPayload());
    }

    public function ingredientStock()
    {
        if (! $this->hasStockReadAccess()) {
            return $this->forbidden();
        }

        $ingredients = Ingredient::with(['batches' => function ($query) {
            $query->orderBy('expiration_date', 'asc');
        }])->get();

        return response()->json(['ingredients' => $ingredients]);
    }

    public function inventorySummary(Request $request)
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        $now = now()->startOfDay();

        $ingredients = Ingredient::with(['batches' => function ($query) {
            $query->orderBy('expiration_date', 'asc');
        }])
        ->orderBy('name', 'asc')
        ->get();

        $data = $ingredients->map(function (Ingredient $ingredient) use ($now) {
            $costPerUnit = (float) $ingredient->cost_per_unit;
            $allBatches = $ingredient->batches;
            $minStock = (float) $ingredient->min_stock;

            $stockAvailable = 0.0;
            $valueAvailable = 0.0;
            $stockQuarantined = 0.0;
            $valueQuarantined = 0.0;

            $formattedBatches = $allBatches->map(function (Batch $batch) use ($now, $costPerUnit, $ingredient, &$stockAvailable, &$valueAvailable, &$stockQuarantined, &$valueQuarantined) {
                $batchQty = (float) $batch->quantity;
                $batchUnitCost = (float) ($batch->unit_cost ?? $costPerUnit);
                $batchValue = round($batchQty * $batchUnitCost, 2);

                $expDate = $batch->expiration_date ? Carbon::parse($batch->expiration_date)->startOfDay() : null;
                $daysToExpire = $expDate ? (int) $now->diffInDays($expDate, false) : 9999;
                $isQuarantined = (bool) $batch->is_quarantined;
                $isExpired = $expDate !== null && $expDate->lt($now);

                if (! $isQuarantined && ! $isExpired && $batchQty > 0) {
                    $stockAvailable += $batchQty;
                    $valueAvailable += $batchQty * $batchUnitCost;
                } elseif (($isQuarantined || $isExpired) && $batchQty > 0) {
                    $stockQuarantined += $batchQty;
                    $valueQuarantined += $batchQty * $batchUnitCost;
                }

                $hasAlert = false;
                $alertColor = null;
                $alertLabel = null;
                $lotStatus = 'optimal';

                if ($isQuarantined) {
                    $hasAlert = true;
                    $alertColor = 'red';
                    $alertLabel = 'En Cuarentena';
                    $lotStatus = 'quarantined';
                } elseif ($daysToExpire < 0) {
                    $hasAlert = true;
                    $alertColor = 'red';
                    $alertLabel = 'Venció hace ' . abs($daysToExpire) . 'd';
                    $lotStatus = 'critical';
                } elseif ($daysToExpire === 0) {
                    $hasAlert = true;
                    $alertColor = 'red';
                    $alertLabel = 'Vence HOY';
                    $lotStatus = 'critical';
                } elseif ($daysToExpire <= 7) {
                    $hasAlert = true;
                    $alertColor = 'amber';
                    $alertLabel = 'Vence en ' . $daysToExpire . 'd';
                    $lotStatus = 'warning';
                } else {
                    $lotStatus = 'optimal';
                    $hasAlert = false;
                    $alertColor = null;
                    $alertLabel = null;
                }

                return [
                    'id' => $batch->id,
                    'batch_code' => $batch->batch_code,
                    'qr_code_hash' => $batch->qr_code_hash ?: $batch->batch_code,
                    'supplier_name' => $batch->supplier_name ?: 'Proveedor Directo',
                    'ingredient' => [
                        'id' => $ingredient->id,
                        'name' => $ingredient->name,
                        'unit' => $ingredient->unit,
                    ],
                    'storage_zone' => $batch->storage_zone ?: 'Sin zona',
                    'quantity' => $batchQty,
                    'unit' => $ingredient->unit,
                    'cost_per_unit' => $batchUnitCost,
                    'value' => $batchValue,
                    'expiration_date' => $batch->expiration_date?->toDateString(),
                    'expiration_date_human' => $batch->expiration_date ? Carbon::parse($batch->expiration_date)->format('d/m/Y') : '-',
                    'days_to_expire' => $daysToExpire,
                    'status' => $lotStatus,
                    'is_quarantined' => $isQuarantined,
                    'quarantine_reason' => $batch->quarantine_reason,
                    'has_alert' => $hasAlert,
                    'alert_color' => $alertColor,
                    'alert_label' => $alertLabel,
                ];
            });

            $hasExpiredOrQuarantine = $formattedBatches->contains(fn ($b) => $b['is_quarantined'] || $b['days_to_expire'] <= 0);
            $hasExpiringSoon = $formattedBatches->contains(fn ($b) => ! $b['is_quarantined'] && $b['days_to_expire'] > 0 && $b['days_to_expire'] <= 7);

            $stockAvailable = round($stockAvailable, 4);
            $valueAvailable = round($valueAvailable, 2);
            $stockQuarantined = round($stockQuarantined, 4);
            $valueQuarantined = round($valueQuarantined, 2);

            if ($stockAvailable <= 0) {
                $globalStatus = 'rupture';
                $globalStatusLabel = 'Agotado';
                $globalStatusBadge = 'red';
            } elseif ($hasExpiredOrQuarantine) {
                $globalStatus = 'critical';
                $globalStatusLabel = 'Crítico / En Riesgo';
                $globalStatusBadge = 'red';
            } elseif ($hasExpiringSoon) {
                $globalStatus = 'warning';
                $globalStatusLabel = 'Por Vencer';
                $globalStatusBadge = 'amber';
            } elseif ($minStock > 0 && $stockAvailable <= $minStock) {
                $globalStatus = 'low';
                $globalStatusLabel = 'Bajo Stock';
                $globalStatusBadge = 'amber';
            } else {
                $globalStatus = 'ok';
                $globalStatusLabel = 'Óptimo';
                $globalStatusBadge = 'emerald';
            }

            return [
                'id' => $ingredient->id,
                'sku' => $ingredient->sku,
                'name' => $ingredient->name,
                'item_type' => $ingredient->item_type ?? 'raw_material',
                'unit' => $ingredient->unit,
                'measurement_mode' => $ingredient->measurement_mode ?? 'weight',
                'allergens' => $ingredient->allergens,
                'storage_conditions' => $ingredient->storage_conditions,
                'technical_specs' => $ingredient->technical_specs,
                'cost_per_unit' => $costPerUnit,
                'stock_available' => $stockAvailable,
                'value_available' => $valueAvailable,
                'stock_quarantined' => $stockQuarantined,
                'value_quarantined' => $valueQuarantined,
                'stock_total' => $stockAvailable,
                'total_value' => $valueAvailable,
                'min_stock' => $minStock,
                'batches_count' => $formattedBatches->count(),
                'global_status' => $globalStatus,
                'global_status_label' => $globalStatusLabel,
                'global_status_badge' => $globalStatusBadge,
                'batches' => $formattedBatches->values()->all(),
            ];
        });

        return response()->json([
            'ingredients' => $data,
            'summary' => $this->stockSummary(),
        ]);
    }

    public function tareStandards()
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        $standards = TareStandard::where('is_active', true)
            ->orderBy('weight_kg', 'asc')
            ->get();

        return response()->json(['tare_standards' => $standards]);
    }

    public function purchaseOrdersList()
    {
        if (! $this->hasStockReadAccess()) {
            return $this->forbidden();
        }

        $orders = PurchaseOrder::with(['items.ingredient', 'supplier'])
            ->orderByDesc('id')
            ->get()
            ->map(fn (PurchaseOrder $po) => $this->formatPurchaseOrderPayload($po));

        return response()->json(['purchase_orders' => $orders]);
    }

    public function storePurchaseOrder(Request $request)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        if (is_string($request->input('items'))) {
            $decoded = json_decode($request->input('items'), true);
            if (is_array($decoded)) {
                $request->merge(['items' => $decoded]);
            }
        }

        $data = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'expected_date' => 'required|date',
            'invoice_number' => 'nullable|string|max:80',
            'notes' => 'nullable|string|max:1000',
            'invoice_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'items' => 'required|array|min:1',
            'items.*.ingredient_id' => 'required|exists:ingredients,id',
            'items.*.expected_quantity' => 'required|numeric|min:0.0001',
        ]);

        $supplier = Supplier::findOrFail($data['supplier_id']);

        $po = DB::transaction(function () use ($request, $data, $supplier) {
            $prefix = 'OC-' . now()->format('Ymd') . '-';
            $seq = PurchaseOrder::where('code', 'like', $prefix . '%')->count() + 1;
            do {
                $code = $prefix . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
                $seq++;
            } while (PurchaseOrder::where('code', $code)->exists());

            $invoicePath = null;
            if ($request->hasFile('invoice_file')) {
                $invoicePath = $request->file('invoice_file')->store('invoices', 'public');
            }

            $po = PurchaseOrder::create([
                'code' => $code,
                'supplier_id' => $supplier->id,
                'supplier_name' => $supplier->name,
                'invoice_number' => $data['invoice_number'] ?? null,
                'invoice_file_path' => $invoicePath,
                'notes' => $data['notes'] ?? null,
                'expected_date' => $data['expected_date'],
                'status' => 'pending',
            ]);

            foreach ($data['items'] as $item) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'ingredient_id' => $item['ingredient_id'],
                    'expected_quantity' => (float) $item['expected_quantity'],
                ]);
            }

            return $po;
        });

        return response()->json([
            'purchase_order' => $this->formatPurchaseOrderPayload($po),
            'message' => "Orden de Compra {$po->code} creada correctamente.",
        ], 201);
    }

    public function uploadPurchaseOrderInvoice(Request $request, $id)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $po = PurchaseOrder::findOrFail($id);

        $data = $request->validate([
            'invoice_file' => 'required|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'invoice_number' => 'nullable|string|max:80',
        ]);

        $newPath = $request->file('invoice_file')->store('invoices', 'public');

        if ($po->invoice_file_path && Storage::disk('public')->exists($po->invoice_file_path)) {
            Storage::disk('public')->delete($po->invoice_file_path);
        }

        $po->invoice_file_path = $newPath;
        if (! empty($data['invoice_number'])) {
            $po->invoice_number = $data['invoice_number'];
        }
        $po->save();

        return response()->json([
            'purchase_order' => $this->formatPurchaseOrderPayload($po),
            'message' => "Factura adjuntada a la orden {$po->code}.",
        ]);
    }

    public function downloadPurchaseOrderInvoice(Request $request, $id)
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        $po = PurchaseOrder::findOrFail($id);

        if (! $po->invoice_file_path || ! Storage::disk('public')->exists($po->invoice_file_path)) {
            return response()->json(['message' => 'Esta orden de compra no tiene factura adjunta.'], 404);
        }

        return Storage::disk('public')->response($po->invoice_file_path);
    }

    protected function formatPurchaseOrderPayload(PurchaseOrder $po): array
    {
        $po->loadMissing('items.ingredient', 'supplier');

        $totalExpectedValue = $po->items->sum(function ($it) {
            return (float) $it->expected_quantity * (float) ($it->ingredient?->cost_per_unit ?? 0);
        });

        return [
            'id' => $po->id,
            'code' => $po->code,
            'supplier_id' => $po->supplier_id,
            'supplier_name' => $po->supplier?->name ?? $po->supplier_name,
            'invoice_number' => $po->invoice_number,
            'invoice_file_path' => $po->invoice_file_path,
            'has_invoice' => ! empty($po->invoice_file_path),
            'notes' => $po->notes,
            'expected_date' => $po->expected_date?->toDateString(),
            'expected_date_human' => $po->expected_date ? Carbon::parse($po->expected_date)->format('d/m/Y') : '-',
            'status' => $po->status,
            'items_count' => $po->items->count(),
            'total_expected_value' => round($totalExpectedValue, 2),
            'items' => $po->items->map(function ($it) {
                return [
                    'id' => $it->id,
                    'ingredient_id' => $it->ingredient_id,
                    'ingredient_name' => $it->ingredient?->name ?? 'Insumo',
                    'unit' => $it->ingredient?->unit ?? 'kg',
                    'cost_per_unit' => (float) ($it->ingredient?->cost_per_unit ?? 0),
                    'expected_quantity' => (float) $it->expected_quantity,
                    'is_variable_weight' => (bool) ($it->ingredient?->is_variable_weight ?? false),
                    'expected_value' => round((float) $it->expected_quantity * (float) ($it->ingredient?->cost_per_unit ?? 0), 2),
                ];
            })->values()->all(),
        ];
    }

    public function purchaseOrder(string $code)
    {
        if (! $this->hasStockReadAccess()) {
            return $this->forbidden();
        }

        $order = PurchaseOrder::with('items.ingredient')
            ->where('code', $code)
            ->first();

        if (! $order) {
            return response()->json([
                'found' => false,
                'message' => "No se encontró la orden de compra {$code}.",
            ], 404);
        }

        $received = Batch::with('ingredient')
            ->where('purchase_order_code', $code)
            ->get();

        return response()->json([
            'found' => true,
            'purchase_order' => $order,
            'received' => $received,
        ]);
    }

    public function block(Request $request, string $id)
    {
        if (! $this->hasStockWriteAccess()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'is_quarantined' => 'required|boolean',
            'quarantine_reason' => 'nullable|string|max:500',
        ]);

        if ($data['is_quarantined'] && ! Gate::allows('inventory.quarantine')) {
            return $this->forbidden();
        }

        if (! $data['is_quarantined'] && ! Gate::allows('quality.release')) {
            return response()->json([
                'error' => '403 Forbidden',
                'message' => 'Solo Administración / Control de Calidad puede liberar un lote desde cuarentena.',
            ], 403);
        }

        if ($data['is_quarantined'] && empty($data['quarantine_reason'])) {
            return response()->json([
                'message' => 'Debes indicar el motivo de la cuarentena.',
            ], 422);
        }

        $batch = Batch::findOrFail($id);

        if (! $data['is_quarantined'] && Carbon::parse($batch->expiration_date)->lt(now()->startOfDay())) {
            return response()->json([
                'message' => 'Acción denegada: Un lote vencido no puede ser liberado de cuarentena por riesgo sanitario legal.',
            ], 422);
        }

        $oldValues = [
            'is_quarantined' => (bool) $batch->is_quarantined,
            'quarantine_reason' => $batch->quarantine_reason,
        ];

        $batch->is_quarantined = $data['is_quarantined'];
        $batch->quarantine_reason = $data['is_quarantined'] ? $data['quarantine_reason'] : null;
        $batch->quality_status = $data['is_quarantined'] ? 'quarantined' : 'approved';
        $batch->save();

        if ($batch->is_quarantined && (float) $batch->quantity > 0) {
            InventoryMovementService::record($batch, 'waste', (float) $batch->quantity, 'BatchQuarantine', $batch->id, $batch->quarantine_reason);
        }

        AuditLogService::log(
            $batch->is_quarantined ? 'batch.quarantined' : 'batch.released',
            'Batch',
            $batch->id,
            $oldValues,
            [
                'batch_code' => $batch->batch_code,
                'is_quarantined' => (bool) $batch->is_quarantined,
                'quarantine_reason' => $batch->quarantine_reason,
            ]
        );

        return response()->json([
            'batch' => $batch->load('ingredient'),
            'summary' => $this->stockSummary(),
            'message' => $data['is_quarantined'] ? 'Lote bloqueado en cuarentena' : 'Lote liberado',
        ]);
    }

    public function entry(Request $request)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'ingredient_id' => 'required|exists:ingredients,id',
            'batch_code' => 'required|string|max:255',
            'supplier_id' => 'nullable|exists:suppliers,id',
            'supplier_name' => 'nullable|string|max:255',
            'supplier_batch_code' => 'nullable|string|max:100',
            'quantity' => 'required|numeric|min:0.0001',
            'expiration_date' => 'required|date',
            'storage_zone' => 'required|string|max:255',
            'purchase_order_code' => 'nullable|string|max:255',
            'temperature' => 'nullable|numeric',
            'temperature_notes' => 'nullable|string|max:1000',
            'gross_weight' => 'nullable|numeric|min:0',
            'tare_weight' => 'nullable|numeric|min:0',
            'quality_checklist' => 'required|array',
            'quality_checklist.temperature' => 'nullable|boolean',
            'quality_checklist.packaging' => 'required|boolean',
            'quality_checklist.labeling' => 'required|boolean',
            'quality_checklist.sanitary_registry' => 'required|boolean',
        ]);

        $requiredChecks = array_intersect_key($data['quality_checklist'], array_flip(['packaging', 'labeling', 'sanitary_registry']));
        $failed = array_keys(array_filter($requiredChecks, fn ($ok) => ! $ok));

        if (! empty($failed)) {
            return response()->json([
                'error' => 'QUALITY_REJECTED',
                'message' => 'La recepción fue rechazada: no pasó el control de calidad sanitaria.',
                'failed_checks' => $failed,
            ], 422);
        }

        $ingredient = Ingredient::find($data['ingredient_id']);
        if ($ingredient && $ingredient->is_variable_weight) {
            $gross = isset($data['gross_weight']) ? (float) $data['gross_weight'] : null;
            $tare = isset($data['tare_weight']) ? (float) $data['tare_weight'] : 0;
            if ($gross !== null) {
                $net = round(max(0, $gross - $tare), 4);
                if ($net <= 0) {
                    return response()->json([
                        'message' => 'El peso neto (bruto − tara) debe ser mayor a cero.',
                    ], 422);
                }
                $data['quantity'] = $net;
            }
        }

        if (Batch::where('batch_code', $data['batch_code'])->exists()) {
            return response()->json(['message' => 'El código de lote ya existe'], 422);
        }

        $batch = DB::transaction(function () use ($data, $ingredient) {
            $supplierInfo = $this->resolveSupplier(
                isset($data['supplier_id']) ? (int) $data['supplier_id'] : null,
                $data['supplier_name'] ?? null
            );

            $batch = Batch::create([
                'ingredient_id' => $data['ingredient_id'],
                'supplier_id' => $supplierInfo['supplier_id'],
                'batch_code' => $data['batch_code'],
                'supplier_name' => $supplierInfo['supplier_name'],
                'supplier_batch_code' => $data['supplier_batch_code'] ?? null,
                'qr_code_hash' => $this->generateUniqueQrHash(),
                'storage_zone' => $data['storage_zone'],
                'quantity' => $data['quantity'],
                'initial_quantity' => $data['quantity'],
                'expiration_date' => $data['expiration_date'],
                'status' => Batch::fefoStatusFor($data['expiration_date']),
                'quality_status' => 'approved',
                'purchase_order_code' => $data['purchase_order_code'] ?? null,
                'received_at' => now(),
                'unit_cost' => $ingredient ? $ingredient->cost_per_unit : null,
                'gross_weight' => isset($data['gross_weight']) ? (float) $data['gross_weight'] : null,
                'tare_weight' => isset($data['tare_weight']) ? (float) $data['tare_weight'] : null,
            ]);

            if (! empty($data['purchase_order_code'])) {
                PurchaseOrder::where('code', $data['purchase_order_code'])
                    ->update(['status' => 'partial']);
            }

            InventoryMovementService::record($batch, 'in', (float) $batch->quantity, 'EntryForm', $batch->id);

            return $batch;
        });

        return response()->json([
            'batch' => $batch->load('ingredient'),
            'message' => 'Stock entry recorded',
            'summary' => $this->stockSummary(),
        ], 201);
    }

    public function receptionMatch(Request $request)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'purchase_order_code' => 'required|string|exists:purchase_orders,code',
            'storage_zone' => 'required|string|max:50',
            'temperature' => 'nullable|numeric',
            'temperature_notes' => 'nullable|string|max:500',
            'quality_checklist' => 'required|array',
            'quality_checklist.packaging' => 'required|boolean',
            'quality_checklist.labeling' => 'required|boolean',
            'quality_checklist.sanitary_registry' => 'required|boolean',
            'items' => 'required|array|min:1',
            'items.*.ingredient_id' => 'required|integer|exists:ingredients,id',
            'items.*.expected_quantity' => 'required|numeric|min:0',
            'items.*.received_quantity' => 'required|numeric|min:0',
            'items.*.expiration_date' => 'required|date',
            'items.*.gross_weight' => 'nullable|numeric',
            'items.*.tare_weight' => 'nullable|numeric',
            'items.*.batch_code' => 'nullable|string|max:100',
            'items.*.supplier_batch_code' => 'nullable|string|max:100',
        ]);

        $requiredChecks = array_intersect_key($data['quality_checklist'], array_flip(['packaging', 'labeling', 'sanitary_registry']));
        $failedChecks = array_keys(array_filter($requiredChecks, fn ($ok) => ! $ok));
        if (! empty($failedChecks)) {
            return response()->json([
                'error' => 'QUALITY_REJECTED',
                'message' => 'La recepción fue rechazada: no pasó el control sanitario BPM.',
                'failed_checks' => $failedChecks,
            ], 422);
        }

        $po = PurchaseOrder::with(['items.ingredient', 'supplier'])->where('code', $data['purchase_order_code'])->firstOrFail();

        $supplierInfo = $this->resolveSupplier($po->supplier_id, $po->supplier_name);
        if (! $po->supplier_id && $supplierInfo['supplier_id']) {
            $po->supplier_id = $supplierInfo['supplier_id'];
        }

        $batchesCreated = [];
        $deviations = [];
        $totalLossValue = 0;

        DB::beginTransaction();
        try {
            foreach ($data['items'] as $itemData) {
                $ingredient = Ingredient::findOrFail($itemData['ingredient_id']);
                $expected = (float) $itemData['expected_quantity'];

                $hasGross = isset($itemData['gross_weight']) && $itemData['gross_weight'] !== null && $itemData['gross_weight'] !== '';
                if ($hasGross) {
                    $received = round(max(0, (float)$itemData['gross_weight'] - (float)($itemData['tare_weight'] ?? 0)), 4);
                } else {
                    $received = (float) $itemData['received_quantity'];
                }

                $diff = round($received - $expected, 4);

                $dateSlug = Carbon::parse($itemData['expiration_date'])->format('Ymd');
                $codePrefix = 'LOT-' . preg_replace('/[^A-Za-z0-9]/', '', $po->code);
                $batchCode = ! empty($itemData['batch_code'])
                    ? $itemData['batch_code']
                    : $codePrefix . '-' . $ingredient->id . '-' . $dateSlug;

                $counter = 1;
                $originalCode = $batchCode;
                while (Batch::where('batch_code', $batchCode)->exists()) {
                    $batchCode = $originalCode . '-' . $counter;
                    $counter++;
                }

                $batch = null;
                if ($received > 0) {
                    $batch = Batch::create([
                        'ingredient_id' => $ingredient->id,
                        'supplier_id' => $supplierInfo['supplier_id'],
                        'batch_code' => $batchCode,
                        'supplier_name' => $supplierInfo['supplier_name'] ?: $po->supplier_name,
                        'supplier_batch_code' => $itemData['supplier_batch_code'] ?? null,
                        'qr_code_hash' => $this->generateUniqueQrHash(),
                        'storage_zone' => $data['storage_zone'],
                        'quantity' => $received,
                        'initial_quantity' => $received,
                        'expiration_date' => $itemData['expiration_date'],
                        'status' => Batch::fefoStatusFor($itemData['expiration_date']),
                        'quality_status' => 'approved',
                        'purchase_order_code' => $po->code,
                        'received_at' => now(),
                        'unit_cost' => $ingredient->cost_per_unit,
                        'gross_weight' => isset($itemData['gross_weight']) ? (float)$itemData['gross_weight'] : null,
                        'tare_weight' => isset($itemData['tare_weight']) ? (float)$itemData['tare_weight'] : null,
                    ]);
                    $batchesCreated[] = $batch;

                    InventoryMovementService::record($batch, 'in', $received, 'PurchaseOrder', $po->id);
                }

                $costPerUnit = (float) $ingredient->cost_per_unit;
                $diffValue = round($diff * $costPerUnit, 2);

                if ($diff < 0) {
                    $totalLossValue += abs($diffValue);
                }

                $deviations[] = [
                    'ingredient_id' => $ingredient->id,
                    'ingredient' => $ingredient->name,
                    'unit' => $ingredient->unit,
                    'expected' => $expected,
                    'received' => $received,
                    'difference' => $diff,
                    'difference_value' => $diffValue,
                    'status' => $diff === 0.0 ? 'exact' : ($diff < 0 ? 'loss' : 'surplus'),
                    'batch_code' => $received > 0 ? $batchCode : null,
                ];
            }

            $hasShortage = collect($deviations)->contains(fn ($d) => $d['difference'] < 0);
            $po->status = $hasShortage ? 'partial' : 'received';
            $po->save();

            DB::commit();

            AuditLogService::log('purchase_order.received', 'PurchaseOrder', $po->id, null, [
                'code' => $po->code,
                'status' => $po->status,
                'storage_zone' => $data['storage_zone'],
                'batches_created' => count($batchesCreated),
                'total_loss_value' => round($totalLossValue, 2),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Error al registrar la recepción: ' . $e->getMessage(),
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => "Recepción de la Orden {$po->code} completada exitosamente.",
            'purchase_order_code' => $po->code,
            'status' => $po->status,
            'batches_created_count' => count($batchesCreated),
            'deviations' => $deviations,
            'total_loss_value' => $totalLossValue,
            'summary' => $this->stockSummary(),
        ], 201);
    }

    public function exit(Request $request)
    {
        if (! $this->hasStockWriteAccess() || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $request->validate([
            'batch_id' => 'required|exists:batches,id',
            'quantity' => 'required|numeric|min:0.0001',
        ]);

        return DB::transaction(function () use ($request) {
            $batch = Batch::lockForUpdate()->findOrFail($request->batch_id);

            if ($batch->is_quarantined || Carbon::parse($batch->expiration_date)->lt(now()->startOfDay())) {
                return response()->json([
                    'error' => 'BATCH_LOCKED',
                    'message' => 'Lote bloqueado: no se puede despachar stock de un lote en cuarentena o vencido.',
                ], 422);
            }

            if ($batch->quantity < $request->quantity) {
                return response()->json(['error' => 'Insufficient quantity'], 400);
            }

            $deductQty = (float) $request->quantity;
            $batch->quantity = round((float) $batch->quantity - $deductQty, 4);
            if ($batch->quantity <= 0) {
                $batch->status = 'critical';
            }
            $batch->save();

            InventoryMovementService::record($batch, 'out_sale', $deductQty, 'ManualExit', $batch->id);

            return response()->json([
                'batch' => $batch,
                'message' => 'Stock exit recorded',
                'summary' => $this->stockSummary(),
            ]);
        });
    }

    public function movements(Request $request)
    {
        if (! $this->hasStockReadAccess() && ! $this->hasReportsAccess()) {
            return $this->forbidden();
        }

        $from = $request->filled('from')
            ? Carbon::parse($request->from)->startOfDay()
            : now()->subDays(180)->startOfDay();
        $to = $request->filled('to')
            ? Carbon::parse($request->to)->endOfDay()
            : now()->endOfDay();
        $type = $request->get('type', 'all');

        $query = InventoryMovement::with(['batch.ingredient', 'ingredient', 'user'])
            ->whereBetween('occurred_at', [$from, $to])
            ->orderBy('occurred_at', 'desc');

        if ($type === 'entradas') {
            $query->whereIn('type', ['in', 'in_pt']);
        } elseif ($type === 'salidas') {
            $query->whereIn('type', ['out_sale', 'out_wip']);
        } elseif ($type === 'mermas') {
            $query->where('type', 'waste');
        }

        $typeMap = [
            'in' => 'entrada',
            'in_pt' => 'entrada',
            'out_sale' => 'salida',
            'out_wip' => 'salida',
            'waste' => 'merma',
            'adjustment' => 'ajuste',
        ];

        $movements = $query->get()->map(function ($m) use ($typeMap) {
            $batch = $m->batch;
            $ingredient = $m->ingredient ?: $batch?->ingredient;

            $reference = $m->reference_type
                ? ($m->reference_type . ($m->reference_id ? ' #' . $m->reference_id : ''))
                : ($batch?->purchase_order_code ?: $batch?->supplier_name);

            return [
                'id' => $m->id,
                'type' => $typeMap[$m->type] ?? $m->type,
                'raw_type' => $m->type,
                'occurred_at' => $m->occurred_at ? Carbon::parse($m->occurred_at)->toIso8601String() : $m->created_at->toIso8601String(),
                'batch_code' => $batch?->batch_code ?? 'N/A',
                'ingredient' => $ingredient?->name ?? '-',
                'unit' => $ingredient?->unit ?? '',
                'quantity' => round((float) $m->quantity, 4),
                'reference' => $reference,
                'notes' => $m->notes ?: ($m->type === 'in' ? 'Recepción de mercancía' : ($m->type === 'waste' ? 'Merma / cuarentena' : 'Movimiento de stock')),
                'storage_zone' => $batch?->storage_zone,
                'supplier_name' => $batch?->supplier_name,
            ];
        });

        return response()->json(['movements' => $movements]);
    }

    protected function movementRow(Batch $batch, string $type, Carbon $when, float $quantity, ?string $reference, string $notes): array
    {
        return [
            'id' => $type . '-' . $batch->id,
            'type' => $type,
            'occurred_at' => $when->toIso8601String(),
            'batch_code' => $batch->batch_code,
            'ingredient' => $batch->ingredient->name ?? '-',
            'unit' => $batch->ingredient->unit ?? '',
            'quantity' => round($quantity, 4),
            'reference' => $reference,
            'notes' => $notes,
            'storage_zone' => $batch->storage_zone,
            'supplier_name' => $batch->supplier_name,
        ];
    }

    protected function hasStockReadAccess(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasReadModuleAccess('inventory_stock');
    }

    protected function hasStockWriteAccess(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasModuleAccess('inventory_stock');
    }

    protected function hasReportsAccess(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasModuleAccess('reports_simulations');
    }

    protected function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && in_array('create', $user->role_permissions['can'] ?? []);
    }

    protected function stockSummary(): array
    {
        $now = now();

        $available = Batch::where('is_quarantined', false);

        $totalQuantity = (float) (clone $available)->sum('quantity');
        $totalInitial = (float) (clone $available)->sum('initial_quantity');
        $availableCount = (clone $available)->count();

        $valuation = InventoryValuationService::getValuation();
        $totalInventoryValue = $valuation['available_value'];

        $optimal = Batch::where('expiration_date', '>', $now->copy()->addDays(7))->count();
        $warning = Batch::where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))->count();
        $critical = Batch::where('expiration_date', '<', $now)->count();
        $totalBatches = Batch::count();

        $freshnessIndex = $totalBatches > 0 ? round(($optimal / $totalBatches) * 100, 1) : 0.0;
        $consumed = max($totalInitial - $totalQuantity, 0);

        $ingredientStatus = Ingredient::with(['batches' => fn ($q) => $q->where('is_quarantined', false)])
            ->get()
            ->map(function (Ingredient $ingredient) {
                $stock = (float) $ingredient->batches->sum('quantity');
                $min = (float) $ingredient->min_stock;
                $costPerUnit = (float) $ingredient->cost_per_unit;
                $totalVal = round((float) $ingredient->batches->sum(fn ($b) => (float) $b->quantity * (float) ($b->unit_cost ?? $costPerUnit)), 2);

                return [
                    'id' => $ingredient->id,
                    'name' => $ingredient->name,
                    'unit' => $ingredient->unit,
                    'cost_per_unit' => $costPerUnit,
                    'total_value' => $totalVal,
                    'available' => round($stock, 2),
                    'min_stock' => round($min, 2),
                    'coverage' => $min > 0 ? (int) round(min(($stock / $min) * 100, 999)) : null,
                    'status' => $stock <= 0 ? 'rupture' : ($min > 0 && $stock <= $min ? 'low' : 'ok'),
                ];
            });

        $topIngredients = DB::table('recipe_ingredient')
            ->join('ingredients', 'ingredients.id', '=', 'recipe_ingredient.ingredient_id')
            ->groupBy('ingredients.id', 'ingredients.name', 'ingredients.unit')
            ->select('ingredients.name', 'ingredients.unit', DB::raw('SUM(recipe_ingredient.quantity) as demand'), DB::raw('COUNT(*) as usage_count'))
            ->orderByDesc('demand')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'name' => $row->name,
                'unit' => $row->unit,
                'usage_count' => (int) $row->usage_count,
                'demand' => round((float) $row->demand, 2),
            ])
            ->all();

        $availableBatches = (clone $available)->get();
        $avgAge = $availableBatches->count() > 0
            ? (int) round($availableBatches->avg(fn ($b) => $now->diffInDays($b->received_at)))
            : 0;

        $zones = $this->zoneOccupancy();
        $unitBreakdown = $valuation['unit_breakdown'] ?? [];

        return [
            'total' => $totalBatches,
            'available_batches' => $availableCount,
            'optimal' => $optimal,
            'warning' => $warning,
            'critical' => $critical,
            'quarantined' => Batch::where('is_quarantined', true)->count(),
            'total_quantity' => round($totalQuantity, 2),
            'total_inventory_value' => round($totalInventoryValue, 2),
            'ingredient_valuations' => $ingredientStatus->values(),
            'active_zones_count' => count($zones),
            'unit_breakdown' => $unitBreakdown,
            'suppliers' => Batch::whereNotNull('supplier_name')->distinct()->count('supplier_name'),
            'zones' => $zones,
            'low_stock' => $ingredientStatus->where('status', 'low')->values(),
            'rupture' => $ingredientStatus->where('status', 'rupture')->values(),
            'top_ingredients' => $topIngredients,
            'freshness_index' => $freshnessIndex,
            'avg_age_days' => $avgAge,
            'rotation_index' => $totalInitial > 0 ? round(($consumed / $totalInitial) * 100, 1) : 0.0,
        ];
    }

    protected function zoneOccupancy(): array
    {
        return Batch::with('ingredient')
            ->where('is_quarantined', false)
            ->whereNotNull('storage_zone')
            ->where('quantity', '>', 0)
            ->orderBy('storage_zone')
            ->get()
            ->groupBy('storage_zone')
            ->map(function ($group, $zone) {
                $units = $group->groupBy(fn (Batch $b) => strtolower(trim((string) ($b->ingredient?->unit ?? 'unid'))))
                    ->map(fn ($uGroup, $unit) => [
                        'unit' => $unit,
                        'quantity' => round((float) $uGroup->sum('quantity'), 2),
                    ])
                    ->values()
                    ->all();

                return [
                    'zone' => $zone,
                    'batches' => $group->count(),
                    'units' => $units,
                ];
            })
            ->values()
            ->all();
    }

    protected function alertsPayload(): array
    {
        $now = now();

        $critical = Batch::with('ingredient')->where('expiration_date', '<', $now)
            ->orderBy('expiration_date', 'asc')->get();

        $warning = Batch::with('ingredient')->where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))
            ->orderBy('expiration_date', 'asc')->get();

        return [
            'critical_count' => $critical->count(),
            'warning_count' => $warning->count(),
            'critical_batches' => $critical,
            'warning_batches' => $warning,
        ];
    }

    protected function generateUniqueQrHash(): string
    {
        do {
            $hash = 'QR-' . strtoupper(Str::random(10));
        } while (Batch::where('qr_code_hash', $hash)->exists());

        return $hash;
    }

    protected function resolveSupplier(?int $supplierId, ?string $supplierName): array
    {
        if ($supplierId) {
            $sup = Supplier::find($supplierId);
            if ($sup) {
                return ['supplier_id' => $sup->id, 'supplier_name' => $sup->name];
            }
        }

        $trimmed = trim((string) $supplierName);
        if ($trimmed !== '') {
            $sup = Supplier::where('name', $trimmed)->first();
            return [
                'supplier_id' => $sup?->id,
                'supplier_name' => $sup?->name ?? $trimmed,
            ];
        }

        return ['supplier_id' => null, 'supplier_name' => null];
    }
}
```

### backend/app/Http/Controllers/OrderController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Client;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Route;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $mine = $user && $user->role === User::ROLE_TRANSPORTISTA;
        $base = fn () => $mine ? Order::where('driver_id', $user->id) : Order::query();

        $orders = $base()
            ->with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch', 'returns'])
            ->when($request->status, fn ($q) => $q->where('status', $request->status))
            ->when($request->payment_status, fn ($q) => $q->where('payment_status', $request->payment_status))
            ->when($request->route_id, fn ($q) => $q->where('route_id', $request->route_id))
            ->when($request->delivery_zone, fn ($q) => $q->where('delivery_zone', $request->delivery_zone))
            ->when($request->source_channel, fn ($q) => $q->where('source_channel', $request->source_channel))
            ->when($request->search, function ($q) use ($request) {
                $s = $request->search;
                $q->where(fn ($qq) => $qq->where('client_name', 'like', "%{$s}%")
                    ->orWhere('destination', 'like', "%{$s}%")
                    ->orWhere('delivery_zone', 'like', "%{$s}%")
                    ->orWhere('external_order_id', 'like', "%{$s}%"));
            })
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json([
            'orders' => $orders->items(),
            'meta' => [
                'total' => $orders->total(),
                'pages' => $orders->lastPage(),
                'current_page' => $orders->currentPage(),
            ],
            'summary' => [
                'total' => $base()->count(),
                'pending' => $base()->where('status', 'pending')->count(),
                'assigned' => $base()->where('status', 'assigned')->count(),
                'in_transit' => $base()->where('status', 'in_transit')->count(),
                'delivered' => $base()->where('status', 'delivered')->count(),
                'cancelled' => $base()->where('status', 'cancelled')->count(),
                'total_amount' => round((float) $base()->where('status', '!=', 'cancelled')->sum('amount'), 2),
            ],
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canCreate()) {
            return $this->forbidden();
        }

        $idempotencyKey = $request->filled('idempotency_key')
            ? trim((string) $request->input('idempotency_key'))
            : null;

        if ($idempotencyKey !== null) {
            $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                return response()->json([
                    'order' => $existing,
                    'idempotent_hit' => true,
                    'message' => 'Pedido recuperado por idempotencia sin generar duplicados.',
                ], 200);
            }
        }

        $data = $request->validate([
            'client_id' => 'required|integer|exists:clients,id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'source_channel' => 'nullable|in:web_admin,b2b_portal,whatsapp',
            'idempotency_key' => 'nullable|string|max:120',
            'external_order_id' => 'nullable|string|max:100',
            'destination' => 'nullable|string|max:220',
            'delivery_zone' => 'nullable|string|max:60',
            'route_id' => 'nullable|integer|exists:routes,id',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'items' => 'required|array|min:1',
            'items.*.ingredient_id' => 'required|integer|exists:ingredients,id',
            'items.*.quantity' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        return $this->createOrderWithItemsTransaction([
            'client_id' => (int) $data['client_id'],
            'payment_method' => $data['payment_method'],
            'source_channel' => $data['source_channel'] ?? 'web_admin',
            'idempotency_key' => $idempotencyKey,
            'external_order_id' => ! empty($data['external_order_id']) ? trim((string) $data['external_order_id']) : null,
            'destination' => $data['destination'] ?? null,
            'delivery_zone' => $data['delivery_zone'] ?? null,
            'route_id' => ! empty($data['route_id']) ? (int) $data['route_id'] : null,
            'credit_days' => $data['credit_days'] ?? null,
        ], $data['items']);
    }

    /**
     * Endpoint de ingesta externa idempotente para plataformas B2B o adaptador WhatsApp.
     */
    public function ingestExternalOrder(Request $request)
    {
        if (! $this->isAuthorizedExternalIngestion($request)) {
            return response()->json([
                'error' => 'UNAUTHORIZED_INTEGRATION',
                'message' => 'Se requiere header X-Integration-Key válido o token Sanctum autorizado.',
            ], 401);
        }

        $data = $request->validate([
            'external_order_id' => 'required|string|max:100',
            'source_channel' => 'required|in:b2b_portal,whatsapp',
            'client_tax_id' => 'nullable|string|max:40|required_without:client_phone',
            'client_phone' => 'nullable|string|max:40|required_without:client_tax_id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'destination' => 'nullable|string|max:220',
            'delivery_zone' => 'nullable|string|max:60',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'items' => 'required|array|min:1',
            'items.*.sku' => 'required|string|max:60',
            'items.*.quantity' => 'required|numeric|min:0.0001',
            'items.*.unit_price' => 'required|numeric|min:0',
        ]);

        $externalOrderId = trim($data['external_order_id']);
        $idempotencyKey = 'ext:' . $externalOrderId;

        $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
            ->where(function ($q) use ($externalOrderId, $idempotencyKey) {
                $q->where('external_order_id', $externalOrderId)
                    ->orWhere('idempotency_key', $idempotencyKey);
            })
            ->first();

        if ($existing) {
            return response()->json([
                'order' => $existing,
                'idempotent_hit' => true,
                'message' => "Orden externa {$externalOrderId} ya registrada previamente (idempotencia garantizada).",
            ], 200);
        }

        $client = $this->resolveClientForExternalOrder(
            $data['client_tax_id'] ?? null,
            $data['client_phone'] ?? null
        );

        if (! $client) {
            return response()->json([
                'error' => 'CLIENT_NOT_FOUND',
                'message' => 'No existe ningún cliente B2B activo con el NIT o teléfono WhatsApp suministrado.',
            ], 422);
        }

        $skus = collect($data['items'])->pluck('sku')->map(fn ($s) => trim((string) $s))->unique()->values();
        $ingredientsBySku = Ingredient::whereIn('sku', $skus)->get()->keyBy('sku');

        $missingSkus = $skus->filter(fn ($sku) => ! $ingredientsBySku->has($sku))->values()->all();
        if (! empty($missingSkus)) {
            return response()->json([
                'error' => 'SKU_NOT_FOUND',
                'missing_skus' => $missingSkus,
                'message' => 'SKU no encontrado en el catálogo maestro: ' . implode(', ', $missingSkus),
            ], 422);
        }

        $itemsPayload = array_map(function ($item) use ($ingredientsBySku) {
            $sku = trim((string) $item['sku']);
            return [
                'ingredient_id' => $ingredientsBySku->get($sku)->id,
                'quantity' => (float) $item['quantity'],
                'unit_price' => (float) $item['unit_price'],
            ];
        }, $data['items']);

        return $this->createOrderWithItemsTransaction([
            'client_id' => $client->id,
            'payment_method' => $data['payment_method'],
            'source_channel' => $data['source_channel'],
            'idempotency_key' => $idempotencyKey,
            'external_order_id' => $externalOrderId,
            'destination' => $data['destination'] ?? null,
            'delivery_zone' => $data['delivery_zone'] ?? null,
            'route_id' => null,
            'credit_days' => $data['credit_days'] ?? null,
        ], $itemsPayload);
    }

    public function show($id)
    {
        if (! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $order = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch', 'returns'])
            ->findOrFail($id);

        $user = Auth::guard('sanctum')->user();

        if ($user->role === User::ROLE_TRANSPORTISTA && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        return response()->json(['order' => $order]);
    }

    public function update(Request $request, $id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $order = Order::findOrFail($id);

        $data = $request->validate([
            'client_name' => 'sometimes|string|max:255',
            'destination' => 'sometimes|string|max:255',
            'delivery_zone' => 'sometimes|nullable|string|max:60',
            'amount' => 'sometimes|numeric|min:0',
            'payment_method' => 'sometimes|in:cash,qr,transfer,credit',
            'status' => 'sometimes|in:pending,assigned,in_transit,delivered,cancelled',
            'route_id' => 'nullable|exists:routes,id',
        ]);

        if (array_key_exists('route_id', $data)) {
            if ($data['route_id']) {
                $route = Route::find($data['route_id']);
                if ($route->status === Route::STATUS_COMPLETED) {
                    return response()->json(['message' => 'No se puede asignar a una ruta ya cerrada/completada.'], 422);
                }
                $order->route_id = $route->id;
                $order->driver_id = $route->driver_id;
                if ($order->status === 'pending') {
                    $order->status = 'assigned';
                }
            } else {
                $order->route_id = null;
                $order->driver_id = null;
                if ($order->status === 'assigned') {
                    $order->status = 'pending';
                }
            }
            unset($data['route_id']);
        }

        if (isset($data['status']) && $data['status'] === 'delivered' && ! $order->route_id) {
            return response()->json(['message' => 'Asigna una ruta antes de marcar como entregado'], 422);
        }

        $order->fill($data);
        $order->save();
        $order->load(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch']);

        return response()->json(['order' => $order, 'message' => 'Pedido actualizado exitosamente']);
    }

    public function destroy($id)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canDelete()) {
            return $this->forbidden();
        }

        $order = Order::findOrFail($id);

        if (in_array($order->status, ['delivered', 'in_transit'], true)) {
            return response()->json(['message' => 'No se puede eliminar un pedido en tránsito o entregado'], 422);
        }

        $order->delete();

        return response()->json(['message' => 'Pedido eliminado exitosamente']);
    }

    public function bulkRelease(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_ids' => 'required|array|min:1',
            'order_ids.*' => 'integer|exists:orders,id',
            'route_id' => 'required|integer|exists:routes,id',
        ]);

        return DB::transaction(function () use ($data) {
            $route = Route::with('driver')->lockForUpdate()->findOrFail($data['route_id']);

            if (! in_array($route->status, [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS], true)) {
                return response()->json([
                    'error' => 'ROUTE_NOT_ACTIVE',
                    'message' => "La ruta {$route->route_code} ya fue cerrada ({$route->status_label}) y no admite nuevas liberaciones.",
                ], 422);
            }

            $pendingOrders = Order::whereIn('id', $data['order_ids'])
                ->where('status', 'pending')
                ->lockForUpdate()
                ->get();

            $skippedCount = count(array_unique($data['order_ids'])) - $pendingOrders->count();

            if ($pendingOrders->isEmpty()) {
                return response()->json([
                    'error' => 'NO_PENDING_ORDERS',
                    'message' => 'Ninguno de los pedidos seleccionados está en estado pendiente para liberar a picking.',
                ], 422);
            }

            $releasedIds = [];
            foreach ($pendingOrders as $order) {
                $order->route_id = $route->id;
                $order->driver_id = $route->driver_id;
                $order->status = 'assigned';
                $order->save();
                $releasedIds[] = $order->id;
            }

            $count = count($releasedIds);
            $extra = $skippedCount > 0
                ? " ({$skippedCount} pedido(s) omitidos por no estar en estado pendiente)."
                : '';

            return response()->json([
                'success' => true,
                'message' => "{$count} pedido(s) asignados a la ruta {$route->route_code} y liberados para picking en bodega.{$extra}",
                'count' => $count,
                'skipped_count' => max(0, $skippedCount),
                'released_ids' => $releasedIds,
                'route' => $route,
            ]);
        });
    }

    private function createOrderWithItemsTransaction(array $meta, array $itemsPayload)
    {
        return DB::transaction(function () use ($meta, $itemsPayload) {
            if (! empty($meta['idempotency_key'])) {
                $existing = Order::with(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch'])
                    ->where('idempotency_key', $meta['idempotency_key'])
                    ->lockForUpdate()
                    ->first();

                if ($existing) {
                    return response()->json([
                        'order' => $existing,
                        'idempotent_hit' => true,
                        'message' => 'Pedido recuperado por idempotencia sin generar duplicados.',
                    ], 200);
                }
            }

            $client = Client::findOrFail($meta['client_id']);
            if (! $client->is_active) {
                return response()->json([
                    'error' => 'CLIENT_INACTIVE',
                    'message' => "El cliente «{$client->business_name}» está inactivo y no admite nuevos pedidos.",
                ], 422);
            }

            $route = null;
            if (! empty($meta['route_id'])) {
                $route = Route::lockForUpdate()->find($meta['route_id']);
                if (! $route || ! in_array($route->status, [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS], true)) {
                    return response()->json([
                        'message' => 'La ruta seleccionada no existe o ya fue completada.',
                    ], 422);
                }
            }

            // Consolidar cantidades requeridas por producto para validar stock apto real bajo lockForUpdate
            $requiredByIngredient = [];
            foreach ($itemsPayload as $item) {
                $ingId = (int) $item['ingredient_id'];
                $qty = (float) $item['quantity'];
                $requiredByIngredient[$ingId] = round(($requiredByIngredient[$ingId] ?? 0.0) + $qty, 4);
            }

            ksort($requiredByIngredient);
            $ingredientIds = array_keys($requiredByIngredient);
            $ingredients = Ingredient::whereIn('id', $ingredientIds)->get()->keyBy('id');

            $today = now()->toDateString();
            $shortages = [];

            foreach ($requiredByIngredient as $ingId => $requiredQty) {
                $ing = $ingredients->get($ingId);
                $availableQty = (float) Batch::where('ingredient_id', $ingId)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->lockForUpdate()
                    ->sum('quantity');

                if (round($availableQty, 4) + 0.00001 < round($requiredQty, 4)) {
                    $shortages[] = [
                        'ingredient_id' => $ingId,
                        'sku' => $ing?->sku,
                        'name' => $ing?->name ?? "Producto #{$ingId}",
                        'unit' => $ing?->unit ?? 'unid',
                        'required' => round($requiredQty, 4),
                        'available' => round($availableQty, 4),
                        'shortage' => round(max(0, $requiredQty - $availableQty), 4),
                    ];
                }
            }

            if (! empty($shortages)) {
                $details = implode('; ', array_map(
                    fn ($s) => "{$s['name']}: requerido {$s['required']} {$s['unit']}, disponible apto {$s['available']} {$s['unit']}",
                    $shortages
                ));

                return response()->json([
                    'error' => 'INSUFFICIENT_APT_STOCK',
                    'message' => "Stock apto insuficiente (FEFO/cuarentena): {$details}.",
                    'shortages' => $shortages,
                ], 422);
            }

            $totalAmount = 0.0;
            $preparedLines = [];
            foreach ($itemsPayload as $item) {
                $ingId = (int) $item['ingredient_id'];
                $ing = $ingredients->get($ingId);
                $qty = round((float) $item['quantity'], 4);
                $unitPrice = round((float) $item['unit_price'], 2);
                $subtotal = round($qty * $unitPrice, 2);
                $totalAmount += $subtotal;

                $preparedLines[] = [
                    'ingredient_id' => $ingId,
                    'quantity_ordered' => $qty,
                    'quantity_dispatched' => 0,
                    'quantity_delivered' => 0,
                    'unit_price' => $unitPrice,
                    'unit_cost_snapshot' => round((float) ($ing?->cost_per_unit ?? 0), 2),
                    'subtotal' => $subtotal,
                ];
            }

            $destination = ! empty($meta['destination'])
                ? trim((string) $meta['destination'])
                : $client->address;

            $deliveryZone = ! empty($meta['delivery_zone'])
                ? trim((string) $meta['delivery_zone'])
                : ($client->delivery_zone ?: 'Centro');

            $creditDays = $meta['credit_days'] !== null
                ? (int) $meta['credit_days']
                : ($meta['payment_method'] === 'credit' ? (int) ($client->credit_days ?: 30) : 0);

            $order = Order::create([
                'client_id' => $client->id,
                'client_name' => $client->business_name,
                'destination' => $destination,
                'delivery_zone' => $deliveryZone,
                'source_channel' => $meta['source_channel'] ?? 'web_admin',
                'external_order_id' => $meta['external_order_id'] ?? null,
                'idempotency_key' => $meta['idempotency_key'] ?? null,
                'amount' => round($totalAmount, 2),
                'payment_method' => $meta['payment_method'],
                'credit_days' => $creditDays,
                'route_id' => $route?->id,
                'driver_id' => $route?->driver_id,
                'status' => $route ? 'assigned' : 'pending',
                'payment_status' => 'pending',
                'otp_code' => $this->generateOtp(),
            ]);

            foreach ($preparedLines as $line) {
                OrderItem::create(array_merge($line, ['order_id' => $order->id]));
            }

            $order->load(['route', 'driver', 'client', 'items.ingredient', 'items.lots.batch']);

            return response()->json([
                'order' => $order,
                'message' => "Pedido #PED-{$order->id} creado para «{$client->business_name}» (Zona {$deliveryZone}).",
            ], 201);
        });
    }

    private function isAuthorizedExternalIngestion(Request $request): bool
    {
        $providedKey = trim((string) $request->header('X-Integration-Key', ''));
        $expectedKey = trim((string) (config('services.integration_api_key') ?: env('INTEGRATION_API_KEY', '')));

        if ($expectedKey !== '' && $providedKey !== '' && hash_equals($expectedKey, $providedKey)) {
            return true;
        }

        $user = Auth::guard('sanctum')->user();
        if ($user && $user->hasModuleAccess('orders_delivery') && $user->hasPermission('create')) {
            return true;
        }

        return false;
    }

    private function resolveClientForExternalOrder(?string $taxId, ?string $phone): ?Client
    {
        if (! empty($taxId)) {
            $cleanTax = trim($taxId);
            $byTax = Client::where('tax_id', $cleanTax)->where('is_active', true)->first();
            if ($byTax) {
                return $byTax;
            }
        }

        if (! empty($phone)) {
            $cleanPhone = trim($phone);
            $byExact = Client::where('phone_whatsapp', $cleanPhone)->where('is_active', true)->first();
            if ($byExact) {
                return $byExact;
            }

            $digits = preg_replace('/\D+/', '', $cleanPhone);
            if ($digits !== '') {
                $candidates = Client::where('is_active', true)->whereNotNull('phone_whatsapp')->get();
                foreach ($candidates as $c) {
                    $cDigits = preg_replace('/\D+/', '', (string) $c->phone_whatsapp);
                    if ($cDigits !== '' && ($cDigits === $digits || str_ends_with($cDigits, $digits) || str_ends_with($digits, $cDigits))) {
                        return $c;
                    }
                }
            }
        }

        return null;
    }

    protected function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('create', $user->role_permissions['can'] ?? []);
    }

    protected function canUpdate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('update', $user->role_permissions['can'] ?? []);
    }

    protected function canDelete(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('delete', $user->role_permissions['can'] ?? []);
    }

    protected function generateOtp(): string
    {
        return str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT);
    }
}
```

### backend/app/Http/Controllers/ProfileController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\CloudinaryService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        return response()->json([
            'profile' => $request->user()->profileArray(),
            'sessions' => $this->sessionsPayload($request),
        ]);
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'identity_document' => ['nullable', 'string', 'max:40'],
            'employee_code' => ['nullable', 'string', 'max:40', 'unique:users,employee_code,' . $user->id],
            'email' => ['required', 'email', 'max:180', 'unique:users,email,' . $user->id],
            'phone' => ['nullable', 'string', 'max:40'],
        ]);

        $user->fill($data)->save();

        return response()->json([
            'message' => 'Información personal actualizada correctamente',
            'profile' => $user->fresh()->profileArray(),
        ]);
    }

    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $user = $request->user();
        $file = $request->file('photo');

        // Subir a Cloudinary (igual que en adminSena)
        $cloudinaryUrl = CloudinaryService::upload($file);

        if ($cloudinaryUrl) {
            $user->forceFill(['photo_url' => $cloudinaryUrl])->save();

            return response()->json([
                'message' => 'Fotografía subida a Cloudinary exitosamente',
                'photo_url' => $cloudinaryUrl,
                'preview' => $cloudinaryUrl,
                'profile' => $user->fresh()->profileArray(),
            ]);
        }

        // Respaldo local si Cloudinary no responde
        $path = $file->store("photos/{$user->id}", 'public');

        if ($user->photo_url && !str_starts_with($user->photo_url, 'http')) {
            Storage::disk('public')->delete($user->photo_url);
        }

        $user->forceFill(['photo_url' => $path])->save();

        $preview = 'data:' . Storage::disk('public')->mimeType($path) . ';base64,'
            . base64_encode(Storage::disk('public')->get($path));

        return response()->json([
            'message' => 'Fotografía actualizada correctamente (local)',
            'photo_url' => $path,
            'preview' => $preview,
            'profile' => $user->fresh()->profileArray(),
        ]);
    }

    public function photo(Request $request)
    {
        $user = $request->user();

        if (! $user->photo_url || ! Storage::disk('public')->exists($user->photo_url)) {
            return response()->json(['message' => 'Sin fotografía'], 404);
        }

        return Storage::disk('public')->response($user->photo_url);
    }

    public function deletePhoto(Request $request)
    {
        $user = $request->user();

        if ($user->photo_url) {
            Storage::disk('public')->delete($user->photo_url);
        }

        $user->forceFill(['photo_url' => null])->save();

        return response()->json([
            'message' => 'Fotografía eliminada',
            'profile' => $user->fresh()->profileArray(),
        ]);
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(10)->mixedCase()->numbers()],
        ]);

        $user = $request->user();

        if (! Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'message' => 'La contraseña actual no es correcta',
                'errors' => ['current_password' => ['La contraseña actual no es correcta']],
            ], 422);
        }

        $user->forceFill(['password' => Hash::make($data['password'])])->save();

        $revoked = $user->tokens()
            ->where('id', '!=', optional($request->user()->currentAccessToken())->id)
            ->delete();

        return response()->json([
            'message' => 'Contraseña actualizada. Se cerraron ' . $revoked . ' sesión(es) externa(s).',
            'revoked' => $revoked,
            'sessions' => $this->sessionsPayload($request),
        ]);
    }

    public function updatePreferences(Request $request)
    {
        $data = $request->validate([
            'locale' => ['nullable', 'in:es,en'],
            'theme' => ['nullable', 'in:light,dark'],
            'notify_email' => ['nullable', 'boolean'],
            'notify_push' => ['nullable', 'boolean'],
            'notify_sound' => ['nullable', 'boolean'],
            'two_factor_enabled' => ['nullable', 'boolean'],
            'two_factor_method' => ['nullable', 'in:AUTHENTICATOR,OTP'],
        ]);

        $user = $request->user();

        if (! empty($data['two_factor_enabled']) && empty($data['two_factor_method'])) {
            $data['two_factor_method'] = 'AUTHENTICATOR';
        }

        $user->fill(array_filter($data, fn ($v) => $v !== null))->save();

        return response()->json([
            'message' => 'Preferencias guardadas correctamente',
            'profile' => $user->fresh()->profileArray(),
        ]);
    }

    public function revokeSessions(Request $request)
    {
        $currentId = optional($request->user()->currentAccessToken())->id;

        $revoked = $request->user()->tokens()->where('id', '!=', $currentId)->delete();

        return response()->json([
            'message' => $revoked . ' sesión(es) externa(s) cerrada(s)',
            'sessions' => $this->sessionsPayload($request),
        ]);
    }

    public function revokeSession(Request $request, $tokenId)
    {
        $user = $request->user();
        $currentId = optional($user->currentAccessToken())->id;

        if ((int) $tokenId === (int) $currentId) {
            return response()->json([
                'message' => 'No puedes revocar tu sesión activa desde esta acción. Usa cerrar sesión.',
            ], 422);
        }

        $token = $user->tokens()->where('id', $tokenId)->first();

        if (! $token) {
            return response()->json([
                'message' => 'Sesión no encontrada o no pertenece a tu cuenta.',
            ], 404);
        }

        $token->delete();

        return response()->json([
            'message' => 'Sesión revocada exitosamente.',
            'sessions' => $this->sessionsPayload($request),
        ]);
    }

    private function sessionsPayload(Request $request): array
    {
        $currentId = optional($request->user()->currentAccessToken())->id;

        return $request->user()->tokens()
            ->orderByDesc('last_used_at')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn ($token) => [
                'id' => $token->id,
                'device' => $token->name,
                'is_current' => (string) $token->id === (string) $currentId,
                'created_at' => optional($token->created_at)->toIso8601String(),
                'last_used_at' => optional($token->last_used_at)->toIso8601String(),
            ])
            ->all();
    }
}
```

### backend/app/Http/Controllers/ReportController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\FloorWaste;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\InventorySnapshot;
use App\Models\Order;
use App\Models\Recipe;
use App\Services\AuditLogService;
use App\Services\InventoryValuationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        return response()->json([
            'available' => ['financial-kpis', 'inventory-valuation', 'bank-reconciliation', 'costs', 'stock', 'orders'],
            'generated_at' => now()->toIso8601String(),
            'generated_by' => $request->user()->only(['id', 'name', 'role']),
        ]);
    }

    public function financialKpis(Request $request)
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $pendingOrders = Order::whereIn('payment_status', ['pending', 'partial'])->get();
        $receivablesTotal = $pendingOrders->sum(fn ($o) => (float)$o->amount - (float)($o->received_amount ?? 0));
        $receivablesCount = $pendingOrders->count();

        $valuation = InventoryValuationService::getValuation();
        $totalInventoryValuation = $valuation['available_value'];

        $salesOrders = Order::where('status', '!=', 'cancelled')
            ->where(function ($q) {
                $q->where('status', 'delivered')
                    ->orWhereIn('payment_status', ['completed', 'confirmed', 'paid']);
            })
            ->whereBetween('created_at', [$startOfMonth, $endOfMonth])
            ->get(['id', 'amount']);

        $grossSales = (float) $salesOrders->sum(fn ($o) => (float) $o->amount);
        $salesOrderIds = $salesOrders->pluck('id')->all();

        $cogs = empty($salesOrderIds) ? 0.0 : (float) DB::table('order_item_lots')
            ->join('order_items', 'order_item_lots.order_item_id', '=', 'order_items.id')
            ->whereIn('order_items.order_id', $salesOrderIds)
            ->selectRaw('COALESCE(SUM(order_item_lots.quantity_dispatched * order_item_lots.unit_cost), 0) as total_cogs')
            ->value('total_cogs');

        $cogs = round($cogs, 2);
        $grossMargin = round($grossSales - $cogs, 2);
        $grossMarginPercentage = $grossSales > 0 ? round(($grossMargin / $grossSales) * 100, 1) : 0.0;

        $floorWasteCost = (float) FloorWaste::whereBetween('created_at', [$startOfMonth, $endOfMonth])->sum('total_cost');
        $floorWasteQty = (float) FloorWaste::whereBetween('created_at', [$startOfMonth, $endOfMonth])->sum('quantity');
        $floorWasteCount = FloorWaste::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();

        $quarantineMovements = InventoryMovement::where('type', 'waste')
            ->where('reference_type', '!=', 'FloorWaste')
            ->whereBetween('occurred_at', [$startOfMonth, $endOfMonth])
            ->get();

        $wasteTotalCost = round($floorWasteCost + (float) $quarantineMovements->sum('total_cost'), 2);
        $wasteTotalQty = round($floorWasteQty + (float) $quarantineMovements->sum('quantity'), 4);
        $wasteRecordsCount = $floorWasteCount + $quarantineMovements->count();

        return response()->json([
            'kpis' => [
                'receivables' => [
                    'title' => 'Cuentas por Cobrar (Cartera)',
                    'total_amount' => $receivablesTotal,
                    'invoices_count' => $receivablesCount,
                    'description' => 'Facturas comerciales y crédito a 30 días pendientes de recaudo',
                ],
                'inventory_valuation' => [
                    'title' => 'Valor Total de Inventario',
                    'total_amount' => $totalInventoryValuation,
                    'description' => 'Activo corriente congelado en materias primas y bodega',
                ],
                'profitability' => [
                    'title' => 'Costo de Ventas (COGS) vs Ventas Brutas',
                    'gross_sales' => $grossSales,
                    'cogs' => $cogs,
                    'gross_margin' => $grossMargin,
                    'margin_percentage' => $grossMarginPercentage,
                    'description' => 'Margen bruto operacional calculado con COGS real por trazabilidad de lotes despachados',
                ],
                'wastes_valuation' => [
                    'title' => 'Mermas Valorizadas del Mes',
                    'total_amount' => $wasteTotalCost,
                    'total_quantity' => $wasteTotalQty,
                    'records_count' => $wasteRecordsCount,
                    'description' => 'Pérdida económica por desperdicio, contaminación o caídas en planta',
                ],
            ],
            'period' => $now->format('F Y'),
            'timestamp' => $now->toIso8601String(),
        ]);
    }

    public function inventoryValuation(Request $request)
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $valuation = InventoryValuationService::getValuation();
        $totalValuation = $valuation['available_value'];

        $ingredients = Ingredient::with(['batches' => fn ($q) => $q->where('is_quarantined', false)])->orderBy('name')->get();
        $totalStock = (float) $ingredients->sum(fn ($i) => (float)$i->batches->sum('quantity'));

        $items = $ingredients->map(function ($ing) use ($totalValuation) {
            $stock = (float)$ing->batches->sum('quantity');
            $cpu = (float)$ing->cost_per_unit;
            $costTotal = (float)$ing->batches->sum(fn ($b) => (float)$b->quantity * (float)($b->unit_cost ?? $cpu));
            $sharePercentage = $totalValuation > 0 ? round(($costTotal / $totalValuation) * 100, 2) : 0;

            return [
                'id' => $ing->id,
                'name' => $ing->name,
                'unit' => $ing->unit,
                'stock' => $stock,
                'unit_cost' => $cpu,
                'total_cost' => round($costTotal, 2),
                'share_percentage' => $sharePercentage,
            ];
        });

        $snapshots = InventorySnapshot::with('closedByUser')
            ->orderByDesc('period')
            ->take(12)
            ->get()
            ->map(fn ($s) => [
                'id' => $s->id,
                'period' => $s->period,
                'total_valuation' => (float)$s->total_valuation,
                'total_stock' => (float)$s->total_stock,
                'status' => $s->status,
                'notes' => $s->notes,
                'closed_by' => $s->closedByUser?->name ?? 'Sistema',
                'created_at' => $s->created_at->format('Y-m-d H:i'),
            ]);

        return response()->json([
            'summary' => [
                'total_valuation' => $totalValuation,
                'total_stock' => $totalStock,
                'items_count' => $items->count(),
            ],
            'items' => $items,
            'snapshots' => $snapshots,
        ]);
    }

    public function closeInventorySnapshot(Request $request)
    {
        if (! $this->checkReports() || ! Gate::allows('inventory.snapshot')) {
            return $this->forbidden();
        }

        $period = $request->input('period', Carbon::now()->format('Y-m'));
        $notes = $request->input('notes', 'Cierre contable mensual y congelación de inventario fiscal.');

        $ingredients = Ingredient::with(['batches' => fn ($q) => $q->where('is_quarantined', false)])->orderBy('name')->get();
        $totalValuation = $ingredients->sum(fn ($i) => (float)$i->batches->sum('quantity') * (float)$i->cost_per_unit);
        $totalStock = $ingredients->sum(fn ($i) => (float)$i->batches->sum('quantity'));

        $valuationData = $ingredients->map(function ($i) {
            $stock = (float)$i->batches->sum('quantity');
            $cpu = (float)$i->cost_per_unit;
            return [
                'id' => $i->id,
                'name' => $i->name,
                'unit' => $i->unit,
                'stock' => $stock,
                'unit_cost' => $cpu,
                'total_cost' => round($stock * $cpu, 2),
            ];
        })->toArray();

        $snapshot = InventorySnapshot::updateOrCreate(
            ['period' => $period],
            [
                'total_valuation' => $totalValuation,
                'total_stock' => $totalStock,
                'valuation_data' => $valuationData,
                'closed_by' => Auth::id() ?? 1,
                'status' => 'frozen',
                'notes' => $notes,
            ]
        );

        AuditLogService::log('inventory.snapshot_closed', 'InventorySnapshot', $snapshot->id, null, [
            'period' => $period,
            'total_valuation' => round((float) $totalValuation, 2),
        ]);

        return response()->json([
            'message' => "El inventario para el periodo {$period} ha sido cerrado y congelado exitosamente.",
            'snapshot' => [
                'id' => $snapshot->id,
                'period' => $snapshot->period,
                'total_valuation' => (float)$snapshot->total_valuation,
                'total_stock' => (float)$snapshot->total_stock,
                'status' => $snapshot->status,
                'closed_by' => Auth::user()?->name ?? 'Deiby Vitonco (Contador)',
                'created_at' => $snapshot->created_at->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function bankReconciliation(Request $request)
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $orders = Order::with('reconciledBy')
            ->where('payment_method', '!=', 'cash')
            ->where('status', '!=', 'cancelled')
            ->orderByDesc('id')
            ->get()
            ->map(function ($o) {
                $grossAmount = (float)$o->amount;
                $fee = (float)($o->bank_fee ?? 0);
                $netAmount = max(0, $grossAmount - $fee);

                return [
                    'id' => $o->id,
                    'client_name' => $o->client_name,
                    'created_at' => $o->created_at->format('Y-m-d H:i'),
                    'payment_method' => $o->payment_method ?? 'transfer',
                    'payment_status' => $o->payment_status,
                    'status' => $o->status,
                    'amount' => $grossAmount,
                    'bank_fee' => $fee,
                    'net_amount' => $netAmount,
                    'bank_name' => $o->bank_name ?: 'Bancolombia',
                    'bank_reference' => $o->bank_reference ?: '',
                    'is_bank_reconciled' => (bool)$o->is_bank_reconciled,
                    'reconciled_at' => $o->reconciled_at ? Carbon::parse($o->reconciled_at)->format('Y-m-d H:i') : null,
                    'reconciled_by_name' => $o->reconciledBy?->name,
                ];
            });

        $totalOrders = $orders->count();
        $reconciledOrders = $orders->where('is_bank_reconciled', true);
        $pendingOrders = $orders->where('is_bank_reconciled', false);

        $summary = [
            'total_orders' => $totalOrders,
            'reconciled_count' => $reconciledOrders->count(),
            'pending_count' => $pendingOrders->count(),
            'total_amount' => $orders->sum('amount'),
            'reconciled_amount' => $reconciledOrders->sum('amount'),
            'pending_amount' => $pendingOrders->sum('amount'),
            'total_bank_fees' => $orders->sum('bank_fee'),
            'total_net_received' => $reconciledOrders->sum('net_amount'),
        ];

        return response()->json([
            'summary' => $summary,
            'orders' => $orders,
        ]);
    }

    public function reconcileOrder(Request $request, $id)
    {
        if (! $this->checkReports() || ! Gate::allows('bank.reconcile')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'is_bank_reconciled' => 'required|boolean',
            'bank_name' => 'required|string|max:100',
            'bank_reference' => 'required_if:is_bank_reconciled,true|nullable|string|max:100',
            'bank_fee' => 'nullable|numeric|min:0',
        ]);

        $order = Order::findOrFail($id);

        $isReconciled = filter_var($data['is_bank_reconciled'], FILTER_VALIDATE_BOOLEAN);
        $bankName = $data['bank_name'];
        $bankReference = $data['bank_reference'] ?? '';
        $bankFee = isset($data['bank_fee']) ? (float)$data['bank_fee'] : 0.0;

        $oldReconciled = (bool) $order->is_bank_reconciled;
        $order->update([
            'is_bank_reconciled' => $isReconciled,
            'bank_name' => $bankName,
            'bank_reference' => $bankReference,
            'bank_fee' => $bankFee,
            'reconciled_at' => $isReconciled ? now() : null,
            'reconciled_by' => $isReconciled ? Auth::id() : null,
        ]);

        AuditLogService::log('bank.order_reconciled', 'Order', $order->id, [
            'is_bank_reconciled' => $oldReconciled,
        ], [
            'is_bank_reconciled' => $isReconciled,
            'bank_name' => $bankName,
            'bank_reference' => $bankReference,
            'bank_fee' => $bankFee,
        ]);

        return response()->json([
            'message' => $isReconciled 
                ? "El recaudo del pedido #{$order->id} por \$" . number_format($order->amount, 0, ',', '.') . " fue confirmado en banco e inmovilizado."
                : "Se desmarcó la conciliación del pedido #{$order->id}.",
            'order' => [
                'id' => $order->id,
                'is_bank_reconciled' => (bool)$order->is_bank_reconciled,
                'bank_name' => $order->bank_name,
                'bank_reference' => $order->bank_reference,
                'bank_fee' => (float)$order->bank_fee,
                'reconciled_at' => $order->reconciled_at ? $order->reconciled_at->toDateTimeString() : null,
                'reconciled_by_name' => Auth::user()?->name,
            ],
        ]);
    }

    public function exportFiltered(Request $request)
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $reportType = $request->query('report_type', 'kardex');
        $from = $request->query('from');
        $to = $request->query('to');
        $period = $request->query('period');

        if ($period && (! $from || ! $to)) {
            $date = Carbon::parse($period . '-01');
            $fromDate = $date->copy()->startOfMonth();
            $toDate = $date->copy()->endOfMonth();
        } else {
            $fromDate = $from ? Carbon::parse($from)->startOfDay() : Carbon::now()->startOfMonth();
            $toDate = $to ? Carbon::parse($to)->endOfDay() : Carbon::now()->endOfDay();
        }

        $rows = match ($reportType) {
            'sales_collections' => $this->buildSalesCollectionsRows($fromDate, $toDate),
            'wastes' => $this->buildWastesRows($fromDate, $toDate),
            default => $this->buildKardexRows($fromDate, $toDate),
        };

        $filename = 'micromaster_' . $reportType . '_' . $fromDate->format('Ymd') . '_' . $toDate->format('Ymd') . '.csv';

        $callback = function () use ($rows) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            foreach ($rows as $row) {
                $sanitizedRow = array_map(fn ($cell) => $this->sanitizeCsvCell($cell), $row);
                fputcsv($out, $sanitizedRow, ';');
            }
            fclose($out);
        };

        return response()->stream($callback, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
        ]);
    }

    private function buildKardexRows(Carbon $from, Carbon $to): array
    {
        $rows = [
            ['LIBRO MAYOR DE INVENTARIOS (KARDEX MOVIMIENTOS REALES)'],
            ['Periodo Contable:', $from->toDateString() . ' al ' . $to->toDateString()],
            ['Moneda:', 'COP (Pesos Colombianos)'],
            ['Generado por:', Auth::user()?->name ?? 'Contabilidad'],
            [],
            [
                'ID Movimiento',
                'Fecha y Hora',
                'Tipo Movimiento',
                'Código Lote',
                'Insumo / Producto',
                'Unidad',
                'Flujo (Entrada / Salida)',
                'Cantidad',
                'Costo Unitario COP',
                'Costo Total COP',
                'Referencia',
                'Notas',
            ]
        ];

        $movements = InventoryMovement::with(['batch', 'ingredient'])
            ->whereBetween('occurred_at', [$from, $to])
            ->orderBy('occurred_at', 'asc')
            ->get();

        $totalInCost = 0.0;
        $totalOutCost = 0.0;

        $typeLabels = [
            'in' => 'Entrada Recepción / Proveedor',
            'in_pt' => 'Entrada Producto Terminado (PT)',
            'out_wip' => 'Salida Producción (WIP)',
            'out_sale' => 'Salida Despacho / Venta',
            'waste' => 'Baja por Merma / Decomiso',
            'adjustment' => 'Ajuste de Inventario',
        ];

        foreach ($movements as $m) {
            $isEntry = in_array($m->type, ['in', 'in_pt'], true);
            $flowType = $isEntry ? 'ENTRADA' : 'SALIDA';
            $qty = (float) $m->quantity;
            $unitCost = (float) ($m->unit_cost ?? $m->ingredient?->cost_per_unit ?? 0);
            $totalCost = (float) ($m->total_cost ?? round($qty * $unitCost, 2));

            if ($isEntry) {
                $totalInCost += $totalCost;
            } else {
                $totalOutCost += $totalCost;
            }

            $rows[] = [
                $m->id,
                $m->occurred_at ? Carbon::parse($m->occurred_at)->format('Y-m-d H:i:s') : $m->created_at->format('Y-m-d H:i:s'),
                $typeLabels[$m->type] ?? strtoupper($m->type),
                $m->batch?->batch_code ?? 'N/A',
                $m->ingredient?->name ?? 'Insumo',
                $m->ingredient?->unit ?? 'kg',
                $flowType,
                number_format($qty, 4, ',', '.'),
                number_format($unitCost, 2, ',', '.'),
                number_format($totalCost, 2, ',', '.'),
                $m->reference_type ? ($m->reference_type . ($m->reference_id ? ' #' . $m->reference_id : '')) : '-',
                $m->notes ?? '-',
            ];
        }

        $rows[] = [];
        $rows[] = [
            'TOTALES:', '', '', '', '', '', '',
            'Total Entradas COP:', number_format($totalInCost, 2, ',', '.'),
            'Total Salidas COP:', number_format($totalOutCost, 2, ',', '.'),
            'Balance Neto COP:', number_format($totalInCost - $totalOutCost, 2, ',', '.')
        ];

        return $rows;
    }

    private function buildSalesCollectionsRows(Carbon $from, Carbon $to): array
    {
        $rows = [
            ['REPORTE DE VENTAS, RECAUDOS Y CONCILIACIÓN BANCARIA'],
            ['Periodo Contable:', $from->toDateString() . ' al ' . $to->toDateString()],
            ['Generado por:', Auth::user()?->name ?? 'Contabilidad'],
            [],
            ['ID Pedido', 'Cliente', 'Fecha', 'Total Facturado COP', 'Método Pago', 'Estado Pago', 'Confirmado Banco', 'Banco', 'Ref. Transf.', 'Comisión Bancaria COP', 'Neto Recaudado COP']
        ];

        $orders = Order::whereBetween('created_at', [$from, $to])->orderByDesc('id')->get();

        $totalSales = 0;
        $totalFees = 0;
        $totalNet = 0;

        foreach ($orders as $o) {
            $amount = (float)$o->amount;
            $fee = (float)($o->bank_fee ?? 0);
            $net = $amount - $fee;

            $totalSales += $amount;
            $totalFees += $fee;
            $totalNet += $net;

            $rows[] = [
                $o->id,
                $o->client_name,
                $o->created_at->format('Y-m-d H:i'),
                number_format($amount, 2, ',', '.'),
                $o->payment_method,
                $o->payment_status,
                $o->is_bank_reconciled ? 'SÍ (CONCILIADO)' : 'PENDIENTE',
                $o->bank_name ?: '-',
                $o->bank_reference ?: '-',
                number_format($fee, 2, ',', '.'),
                number_format($net, 2, ',', '.'),
            ];
        }

        $rows[] = [];
        $rows[] = ['TOTALES:', '', '', number_format($totalSales, 2, ',', '.'), '', '', '', '', '', number_format($totalFees, 2, ',', '.'), number_format($totalNet, 2, ',', '.')];

        return $rows;
    }

    private function buildWastesRows(Carbon $from, Carbon $to): array
    {
        $rows = [
            ['REPORTE DE MERMAS, BAJAS Y GASTOS (DEDUCCIÓN FISCAL DIAN)'],
            ['Periodo Contable:', $from->toDateString() . ' al ' . $to->toDateString()],
            ['Nota Legal:', 'Registro soportado para deducción tributaria por pérdidas en producción y manipulación.'],
            [],
            ['ID Registro', 'Fecha', 'Insumo / Producto', 'Cantidad Merma', 'Unidad', 'Costo Unitario COP', 'Total Pérdida COP', 'Motivo / Causal', 'Registrado Por', 'Notas']
        ];

        $wastes = FloorWaste::with('ingredient', 'user')
            ->whereBetween('created_at', [$from, $to])
            ->orderByDesc('id')
            ->get();

        $totalLoss = 0;

        foreach ($wastes as $w) {
            $cost = (float)$w->total_cost;
            $totalLoss += $cost;

            $rows[] = [
                $w->id,
                $w->created_at->format('Y-m-d H:i'),
                $w->ingredient?->name ?? 'Insumo no especificado',
                number_format((float)$w->quantity, 2, ',', '.'),
                $w->unit,
                number_format((float)$w->unit_cost, 2, ',', '.'),
                number_format($cost, 2, ',', '.'),
                $w->reason,
                $w->user?->name ?? 'Supervisor Planta',
                $w->notes ?? '-',
            ];
        }

        $rows[] = [];
        $rows[] = ['TOTAL PÉRDIDAS POR MERMAS:', '', '', '', '', '', number_format($totalLoss, 2, ',', '.'), 'COP'];

        return $rows;
    }

    protected function sanitizeCsvCell(mixed $val): mixed
    {
        if (is_numeric($val) || is_null($val) || is_bool($val)) {
            return $val;
        }

        $str = (string) $val;
        if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $str;
        }

        return $str;
    }

    public function costs()
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $recipes = Recipe::with('ingredients')->get()->map(fn($r) => [
            'recipe_id' => $r->id,
            'name' => $r->name,
            'waste_percentage' => $r->waste_percentage,
            'total_cost' => $r->total_cost,
            'ingredients_count' => $r->ingredients->count(),
            'stock_status' => $r->stock_check['status'] ?? 'ok',
        ]);

        return response()->json(['costs' => $recipes]);
    }

    public function stock()
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $batches = Batch::with('ingredient')->orderBy('expiration_date')->get()->map(fn($b) => [
            'batch_code' => $b->batch_code,
            'ingredient' => $b->ingredient->name ?? '-',
            'supplier_name' => $b->supplier_name,
            'quantity' => $b->quantity,
            'initial_quantity' => $b->initial_quantity,
            'expiration_date' => $b->expiration_date->toDateString(),
            'status' => Batch::fefoStatusFor($b->expiration_date),
            'received_at' => $b->received_at,
        ]);

        return response()->json(['stock' => $batches]);
    }

    public function orders()
    {
        if (! $this->checkReports()) {
            return $this->forbidden();
        }

        $orders = Order::with('route', 'driver')->orderByDesc('created_at')->get()->map(fn($o) => [
            'id' => $o->id,
            'client_name' => $o->client_name,
            'amount' => $o->amount,
            'payment_status' => $o->payment_status,
            'status' => $o->status,
            'created_at' => $o->created_at,
        ]);

        return response()->json(['orders' => $orders]);
    }

    public function download(Request $request)
    {
        return $this->exportFiltered($request);
    }

    protected function checkReports(): bool
    {
        $user = Auth::guard('sanctum')->user();

        return $user && $user->hasModuleAccess('reports_simulations');
    }
}
```

### backend/app/Http/Controllers/SupplierController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SupplierController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $query = Supplier::query()->orderBy('name', 'asc');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                    ->orWhere('tax_id', 'like', "%{$s}%")
                    ->orWhere('contact_name', 'like', "%{$s}%");
            });
        }

        if ($request->boolean('only_active', false)) {
            $query->where('is_active', true);
        }

        return response()->json([
            'suppliers' => $query->get(),
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->canWrite('create')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:suppliers,tax_id',
            'sanitary_registry' => 'nullable|string|max:100',
            'contact_name' => 'nullable|string|max:120',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:200',
            'is_active' => 'nullable|boolean',
        ]);

        $supplier = Supplier::create([
            'name' => trim($data['name']),
            'tax_id' => $data['tax_id'] ?? null,
            'sanitary_registry' => $data['sanitary_registry'] ?? null,
            'contact_name' => $data['contact_name'] ?? null,
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'address' => $data['address'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json([
            'supplier' => $supplier,
            'message' => "Proveedor «{$supplier->name}» registrado correctamente.",
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $this->canWrite('update')) {
            return $this->forbidden();
        }

        $supplier = Supplier::findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:suppliers,tax_id,' . $supplier->id,
            'sanitary_registry' => 'nullable|string|max:100',
            'contact_name' => 'nullable|string|max:120',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:200',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
        }

        $supplier->fill($data)->save();

        return response()->json([
            'supplier' => $supplier->fresh(),
            'message' => 'Proveedor actualizado correctamente.',
        ]);
    }

    public function destroy($id)
    {
        if (! $this->canWrite('delete')) {
            return $this->forbidden();
        }

        $supplier = Supplier::findOrFail($id);
        $supplier->delete();

        return response()->json([
            'message' => "Proveedor «{$supplier->name}» desactivado/archivado.",
        ]);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasReadModuleAccess('inventory_stock')
            || $user->hasReadModuleAccess('recipes_production')
            || $user->hasReadModuleAccess('reports_simulations');
    }

    protected function canWrite(string $action): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return in_array($user->role, ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO'], true)
            && ($user->hasPermission($action) || $user->hasAbility("suppliers.{$action}"));
    }
}
```

### backend/app/Http/Controllers/TraceabilityController.php

```php
<?php

namespace App\Http\Controllers;

use App\Services\AuditLogService;
use App\Services\TraceabilityService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;

class TraceabilityController extends Controller
{
    public function __construct(private TraceabilityService $traceabilityService)
    {
    }

    public function show($code)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $result = $this->traceabilityService->traceBatchByCode((string) $code);

        if (! $result) {
            return response()->json([
                'error' => 'BATCH_NOT_FOUND',
                'message' => "No se encontró ningún lote ni código QR coincidente con «{$code}».",
            ], 404);
        }

        return response()->json($result);
    }

    public function recall(Request $request, $id)
    {
        if (! Gate::allows('quality.recall')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'reason' => 'required|string|min:5|max:240',
        ]);

        $user = Auth::guard('sanctum')->user();
        $result = $this->traceabilityService->executeRecall(
            (int) $id,
            trim($data['reason']),
            $user?->id
        );

        AuditLogService::log('quality.recall_executed', 'Batch', (int) $id, null, [
            'reason' => trim($data['reason']),
            'quarantined_batches_count' => count($result['quarantined_batches'] ?? []),
            'affected_clients_count' => count($result['affected_clients'] ?? []),
        ]);

        return response()->json($result);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasAbility('traceability.read') || in_array($user->role, [
            'ADMINISTRADOR',
            'SUPERVISOR_LOGISTICO',
            'SUPERVISOR_PRODUCCION',
            'CONTADOR',
        ], true);
    }
}
```

### backend/app/Http/Controllers/WarehouseController.php

```php
<?php

namespace App\Http\Controllers;

use App\Models\ApprovalRequest;
use App\Models\Batch;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItemLot;
use App\Models\PurchaseOrder;
use App\Models\Route as DeliveryRoute;
use App\Models\TareStandard;
use App\Services\InventoryMovementService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class WarehouseController extends Controller
{
    public function hub(Request $request)
    {
        $pendingReceptions = PurchaseOrder::whereIn('status', ['pending', 'partial'])->count();
        $pendingPickings = Order::where('status', 'assigned')->count();
        $pendingAudits = Batch::where('quantity', '>', 0)
            ->where('is_quarantined', false)
            ->distinct('storage_zone')
            ->count('storage_zone');

        return response()->json([
            'success' => true,
            'operator' => [
                'name' => Auth::user()?->name ?? 'Auxiliar de Bodega',
                'dock' => 'Muelle 1 - Principal',
                'shift' => 'Jornada Continua',
            ],
            'counts' => [
                'receptions' => $pendingReceptions,
                'pickings' => $pendingPickings,
                'audits' => $pendingAudits,
            ],
        ]);
    }

    public function approvedOrders(Request $request)
    {
        $orders = Order::with(['items.ingredient', 'client', 'route.driver'])
            ->where('status', 'assigned')
            ->orderBy('id')
            ->get();

        $ingredientIds = $orders->flatMap(fn ($o) => $o->items->pluck('ingredient_id'))
            ->filter()
            ->unique()
            ->values();

        $today = now()->toDateString();
        $aptBatchesByIngredient = Batch::whereIn('ingredient_id', $ingredientIds)
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->get()
            ->groupBy('ingredient_id');

        $payload = $orders->map(function (Order $order) use ($aptBatchesByIngredient) {
            $driver = $order->route?->driver ?? $order->driver;

            $items = $order->items->map(function ($item) use ($aptBatchesByIngredient) {
                $batches = $aptBatchesByIngredient->get($item->ingredient_id, collect());
                $fefoBatch = $batches->first();

                return [
                    'id' => $item->id,
                    'order_item_id' => $item->id,
                    'ingredient_id' => $item->ingredient_id,
                    'product_name' => $item->ingredient?->name ?? "Producto #{$item->ingredient_id}",
                    'sku' => $item->ingredient?->sku,
                    'quantity' => (float) $item->quantity_ordered,
                    'quantity_ordered' => (float) $item->quantity_ordered,
                    'quantity_dispatched' => (float) $item->quantity_dispatched,
                    'unit' => $item->ingredient?->unit ?? 'unid',
                    'location' => $fefoBatch?->storage_zone ?? 'Sin ubicación apta',
                    'storage_zone' => $fefoBatch?->storage_zone,
                    'fefo_suggested_batch' => $fefoBatch ? [
                        'id' => $fefoBatch->id,
                        'batch_code' => $fefoBatch->batch_code,
                        'qr_code_hash' => $fefoBatch->qr_code_hash,
                        'storage_zone' => $fefoBatch->storage_zone,
                        'expiration_date' => $fefoBatch->expiration_date?->toDateString(),
                        'available_quantity' => (float) $fefoBatch->quantity,
                        'unit_cost' => (float) $fefoBatch->unit_cost,
                    ] : null,
                    'available_batches' => $batches->map(fn (Batch $b) => [
                        'id' => $b->id,
                        'batch_code' => $b->batch_code,
                        'storage_zone' => $b->storage_zone,
                        'expiration_date' => $b->expiration_date?->toDateString(),
                        'available_quantity' => (float) $b->quantity,
                        'unit_cost' => (float) $b->unit_cost,
                    ])->values()->all(),
                    'ready' => (float) $item->quantity_dispatched >= (float) $item->quantity_ordered,
                ];
            })->values()->all();

            return [
                'id' => $order->id,
                'order_number' => 'PED-' . $order->id,
                'client_id' => $order->client_id,
                'customer_name' => $order->client?->business_name ?? $order->client_name,
                'destination' => $order->destination,
                'delivery_zone' => $order->delivery_zone ?: ($order->route?->delivery_zone ?: 'Centro'),
                'route_id' => $order->route_id,
                'route_code' => $order->route?->route_code,
                'driver_name' => $driver?->name ?? 'Sin conductor asignado',
                'vehicle' => $driver?->vehicle ?? 'Vehículo por asignar',
                'status' => $order->status,
                'amount' => (float) $order->amount,
                'pallet_ready' => false,
                'items' => $items,
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'orders' => $payload,
        ]);
    }

    public function completeOrderPicking(Request $request)
    {
        $data = $request->validate([
            'order_id' => 'required|integer|exists:orders,id',
            'batch_overrides' => 'nullable|array',
        ]);

        $overrides = $this->normalizeBatchOverrides($data['batch_overrides'] ?? []);
        $userId = Auth::id();
        $today = now()->toDateString();

        return DB::transaction(function () use ($data, $overrides, $userId, $today) {
            $order = Order::with(['items.ingredient', 'route', 'client'])
                ->lockForUpdate()
                ->findOrFail((int) $data['order_id']);

            if ($order->status !== 'assigned') {
                return response()->json([
                    'success' => false,
                    'error' => 'INVALID_ORDER_STATUS',
                    'message' => "El pedido #PED-{$order->id} está en estado «{$order->status}»; solo se pueden alistar pedidos en estado 'assigned'.",
                ], 422);
            }

            $deductions = [];

            foreach ($order->items as $item) {
                $needed = round((float) $item->quantity_ordered, 4);
                if ($needed <= 0) {
                    continue;
                }

                $candidates = Batch::where('ingredient_id', $item->ingredient_id)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiration_date', 'asc')
                    ->orderBy('id', 'asc')
                    ->lockForUpdate()
                    ->get();

                if (isset($overrides[$item->id])) {
                    $overrideBatchId = (int) $overrides[$item->id];
                    $preferred = $candidates->firstWhere('id', $overrideBatchId);

                    if (! $preferred) {
                        return response()->json([
                            'success' => false,
                            'error' => 'INVALID_OVERRIDE_BATCH',
                            'message' => "El lote seleccionado manualmente (#{$overrideBatchId}) para «" . ($item->ingredient?->name ?? 'Producto') . "» no es apto (vencido, en cuarentena, sin stock o de otro SKU).",
                        ], 422);
                    }

                    $candidates = collect([$preferred])->merge(
                        $candidates->reject(fn (Batch $b) => $b->id === $overrideBatchId)
                    )->values();
                }

                $availableTotal = round((float) $candidates->sum('quantity'), 4);
                if ($availableTotal + 0.00001 < $needed) {
                    $ingName = $item->ingredient?->name ?? "Producto #{$item->ingredient_id}";
                    $unit = $item->ingredient?->unit ?? 'unid';

                    return response()->json([
                        'success' => false,
                        'error' => 'INSUFFICIENT_APT_STOCK',
                        'message' => "Stock apto insuficiente en picking para «{$ingName}»: requerido {$needed} {$unit}, disponible {$availableTotal} {$unit}.",
                    ], 422);
                }

                $remaining = $needed;
                $totalCostForItem = 0.0;
                $totalDispatchedForItem = 0.0;

                foreach ($candidates as $batch) {
                    if ($remaining <= 0.00001) {
                        break;
                    }

                    $batchAvail = (float) $batch->quantity;
                    if ($batchAvail <= 0) {
                        continue;
                    }

                    $take = round(min($remaining, $batchAvail), 4);
                    $batch->quantity = round($batchAvail - $take, 4);
                    $batch->save();

                    $unitCost = round((float) $batch->unit_cost, 2);

                    OrderItemLot::create([
                        'order_item_id' => $item->id,
                        'batch_id' => $batch->id,
                        'quantity_dispatched' => $take,
                        'unit_cost' => $unitCost,
                    ]);

                    InventoryMovementService::record(
                        $batch,
                        'out_sale',
                        $take,
                        'Order',
                        $order->id,
                        "Alistamiento FEFO pedido #PED-{$order->id} ({$batch->batch_code})",
                        $userId
                    );

                    $deductions[] = [
                        'order_item_id' => $item->id,
                        'product' => $item->ingredient?->name ?? 'Producto',
                        'sku' => $item->ingredient?->sku,
                        'batch_id' => $batch->id,
                        'batch_code' => $batch->batch_code,
                        'storage_zone' => $batch->storage_zone,
                        'deducted_quantity' => $take,
                        'unit' => $item->ingredient?->unit ?? 'unid',
                        'unit_cost' => $unitCost,
                        'manual_override' => isset($overrides[$item->id]) && (int) $overrides[$item->id] === $batch->id,
                    ];

                    $totalCostForItem += $take * $unitCost;
                    $totalDispatchedForItem = round($totalDispatchedForItem + $take, 4);
                    $remaining = round($remaining - $take, 4);
                }

                $item->quantity_dispatched = $totalDispatchedForItem;
                $item->unit_cost_snapshot = $totalDispatchedForItem > 0
                    ? round($totalCostForItem / $totalDispatchedForItem, 2)
                    : round((float) ($item->ingredient?->cost_per_unit ?? 0), 2);
                $item->save();
            }

            $order->status = 'in_transit';
            $order->save();

            if ($order->route && $order->route->status === DeliveryRoute::STATUS_PENDING) {
                $order->route->status = DeliveryRoute::STATUS_IN_PROGRESS;
                $order->route->save();
            }

            $order->refresh()->load(['items.ingredient', 'items.lots.batch', 'client', 'route.driver']);

            return response()->json([
                'success' => true,
                'message' => "Pedido #PED-{$order->id} alistado en bodega con descuento FEFO real y despachado a ruta.",
                'order' => $order,
                'stock_deductions' => $deductions,
                'ready_for_driver' => true,
            ]);
        });
    }

    public function pickingRoutes(Request $request)
    {
        $routes = DeliveryRoute::with([
            'driver',
            'orders' => fn ($q) => $q->whereIn('status', ['assigned', 'in_transit'])->with(['items.ingredient', 'client']),
        ])
            ->whereIn('status', [DeliveryRoute::STATUS_PENDING, DeliveryRoute::STATUS_IN_PROGRESS])
            ->orderBy('scheduled_date')
            ->get();

        $today = now()->toDateString();

        $payload = $routes->map(function (DeliveryRoute $route) use ($today) {
            $routeItems = [];

            foreach ($route->orders as $order) {
                foreach ($order->items as $item) {
                    $fefoBatch = Batch::where('ingredient_id', $item->ingredient_id)
                        ->where('is_quarantined', false)
                        ->whereDate('expiration_date', '>=', $today)
                        ->where('quantity', '>', 0)
                        ->orderBy('expiration_date', 'asc')
                        ->orderBy('id', 'asc')
                        ->first();

                    $routeItems[] = [
                        'id' => (string) $item->id,
                        'order_id' => $order->id,
                        'order_number' => 'PED-' . $order->id,
                        'customer_name' => $order->client?->business_name ?? $order->client_name,
                        'product_name' => $item->ingredient?->name ?? 'Producto',
                        'sku' => $item->ingredient?->sku,
                        'target_quantity' => (float) $item->quantity_ordered,
                        'picked_quantity' => (float) $item->quantity_dispatched,
                        'unit' => $item->ingredient?->unit ?? 'unid',
                        'location' => [
                            'banner' => $fefoBatch?->storage_zone ?? 'Sin zona',
                        ],
                        'fefo_target_batch' => $fefoBatch?->batch_code,
                        'fefo_target_expiry' => $fefoBatch?->expiration_date?->format('d/m'),
                        'fefo_rule_hint' => $fefoBatch
                            ? "Sacar lote {$fefoBatch->batch_code} (vence {$fefoBatch->expiration_date?->format('d/m')})"
                            : 'Sin lote apto disponible',
                    ];
                }
            }

            return [
                'id' => $route->id,
                'route_code' => $route->route_code,
                'delivery_zone' => $route->delivery_zone ?: 'Centro',
                'driver_name' => $route->driver?->name ?? 'Sin asignar',
                'vehicle' => $route->driver?->vehicle ?? '-',
                'status' => strtoupper($route->status),
                'items' => $routeItems,
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'routes' => $payload,
        ]);
    }

    public function verifyPickingScan(Request $request)
    {
        $data = $request->validate([
            'item_id' => 'required|integer|exists:order_items,id',
            'scanned_code' => 'required|string|max:120',
        ]);

        $item = \App\Models\OrderItem::with('ingredient')->findOrFail((int) $data['item_id']);
        $code = trim($data['scanned_code']);
        $today = now()->toDateString();

        $scannedBatch = Batch::where('batch_code', $code)
            ->orWhere('qr_code_hash', $code)
            ->first();

        if (! $scannedBatch) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE NO ENCONTRADO',
                'message' => "El código «{$code}» no corresponde a ningún lote en el sistema.",
            ], 404);
        }

        if ((int) $scannedBatch->ingredient_id !== (int) $item->ingredient_id) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'SKU INCORRECTO',
                'message' => "El lote {$scannedBatch->batch_code} no pertenece a {$item->ingredient?->name}.",
            ], 422);
        }

        if ($scannedBatch->is_quarantined || $scannedBatch->expiration_date->lt(today()) || (float) $scannedBatch->quantity <= 0) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE NO APTO',
                'message' => "El lote {$scannedBatch->batch_code} está vencido, en cuarentena o agotado.",
            ], 422);
        }

        $earliestBatch = Batch::where('ingredient_id', $item->ingredient_id)
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->first();

        if ($earliestBatch && $scannedBatch->expiration_date->gt($earliestBatch->expiration_date)) {
            return response()->json([
                'success' => false,
                'fefo_error' => true,
                'title' => 'LOTE INCORRECTO (FEFO)',
                'message' => "Debe salir primero el lote {$earliestBatch->batch_code} que vence {$earliestBatch->expiration_date->format('d/m/Y')}.",
                'correct_batch' => $earliestBatch->batch_code,
                'correct_expiry' => $earliestBatch->expiration_date->toDateString(),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'fefo_error' => false,
            'message' => "Lote FEFO {$scannedBatch->batch_code} verificado correctamente.",
            'batch_id' => $scannedBatch->id,
            'batch_code' => $scannedBatch->batch_code,
            'item_id' => $item->id,
            'target_quantity' => (float) $item->quantity_ordered,
        ]);
    }

    public function confirmPickingQuantity(Request $request)
    {
        $data = $request->validate([
            'item_id' => 'required|integer|exists:order_items,id',
            'quantity' => 'required|numeric|min:0.0001',
        ]);

        $item = \App\Models\OrderItem::findOrFail((int) $data['item_id']);
        $qty = round((float) $data['quantity'], 4);

        return response()->json([
            'success' => true,
            'item_id' => $item->id,
            'picked_quantity' => $qty,
            'target_quantity' => (float) $item->quantity_ordered,
            'completed' => $qty >= (float) $item->quantity_ordered,
        ]);
    }

    public function receptionOrders(Request $request)
    {
        $orders = PurchaseOrder::with(['supplier', 'items.ingredient'])
            ->whereIn('status', ['pending', 'partial'])
            ->orderBy('expected_date')
            ->get()
            ->map(fn (PurchaseOrder $po) => [
                'id' => $po->id,
                'order_code' => $po->code,
                'title' => "Orden {$po->code} - " . ($po->supplier?->name ?? $po->supplier_name),
                'supplier_id' => $po->supplier_id,
                'supplier_name' => $po->supplier?->name ?? $po->supplier_name,
                'invoice_number' => $po->invoice_number,
                'expected_date' => $po->expected_date?->toDateString(),
                'status' => strtoupper($po->status),
                'items' => $po->items->map(fn ($i) => [
                    'id' => $i->id,
                    'ingredient_id' => $i->ingredient_id,
                    'name' => $i->ingredient?->name,
                    'sku' => $i->ingredient?->sku,
                    'unit' => $i->ingredient?->unit ?? 'kg',
                    'expected_quantity' => (float) $i->expected_quantity,
                    'received_quantity' => (float) ($i->received_quantity ?? 0),
                ])->values()->all(),
            ])
            ->values()
            ->all();

        $tares = TareStandard::where('is_active', true)->orderBy('name')->get();

        return response()->json([
            'success' => true,
            'orders' => $orders,
            'tare_standards' => $tares,
        ]);
    }

    public function recordReceptionWeigh(Request $request)
    {
        $data = $request->validate([
            'order_code' => 'required|string|exists:purchase_orders,code',
            'gross_weight' => 'required|numeric|min:0.1',
            'crates_count' => 'required|numeric|min:0',
            'tare_per_crate' => 'nullable|numeric|min:0',
        ]);

        $gross = (float) $data['gross_weight'];
        $crates = (int) $data['crates_count'];
        $tarePerCrate = (float) ($data['tare_per_crate'] ?? 1.8);
        $tareTotal = round($crates * $tarePerCrate, 3);
        $netWeight = round(max(0, $gross - $tareTotal), 3);

        return response()->json([
            'success' => true,
            'weigh_record' => [
                'order_code' => $data['order_code'],
                'gross_weight' => $gross,
                'crates_count' => $crates,
                'tare_per_crate' => $tarePerCrate,
                'tare_weight' => $tareTotal,
                'net_weight' => $netWeight,
                'timestamp' => now()->toIso8601String(),
            ],
            'message' => "Pesaje calculado: {$netWeight} kg neto ({$crates} canastillas). Confirma el ingreso mediante cruce de OC.",
        ]);
    }

    public function finishReception(Request $request)
    {
        $data = $request->validate([
            'order_code' => 'required|string|exists:purchase_orders,code',
        ]);

        $po = PurchaseOrder::where('code', $data['order_code'])->firstOrFail();

        return response()->json([
            'success' => true,
            'purchase_order' => $po,
            'message' => "Orden {$po->code} verificada en muelle (estado actual: {$po->status}).",
        ]);
    }

    public function auditLookup(Request $request)
    {
        $code = trim((string) $request->get('code', ''));

        $batch = Batch::with('ingredient')
            ->where('batch_code', $code)
            ->orWhere('qr_code_hash', $code)
            ->first();

        if ($batch) {
            return response()->json([
                'success' => true,
                'product' => [
                    'id' => $batch->ingredient_id,
                    'batch_id' => $batch->id,
                    'batch_code' => $batch->batch_code,
                    'name' => $batch->ingredient?->name ?? 'Producto',
                    'sku' => $batch->ingredient?->sku,
                    'system_stock' => (float) $batch->quantity,
                    'unit' => $batch->ingredient?->unit ?? 'kg',
                    'zone' => $batch->storage_zone,
                    'cost_per_unit' => (float) $batch->unit_cost,
                ],
            ]);
        }

        $ingredient = Ingredient::where('sku', $code)
            ->orWhere('name', 'like', "%{$code}%")
            ->first();

        if (! $ingredient) {
            return response()->json([
                'success' => false,
                'message' => "No se encontró ningún lote o producto para «{$code}».",
            ], 404);
        }

        $stock = (float) Batch::where('ingredient_id', $ingredient->id)
            ->where('is_quarantined', false)
            ->sum('quantity');

        $firstBatch = Batch::where('ingredient_id', $ingredient->id)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date')
            ->first();

        return response()->json([
            'success' => true,
            'product' => [
                'id' => $ingredient->id,
                'batch_id' => $firstBatch?->id,
                'batch_code' => $firstBatch?->batch_code,
                'name' => $ingredient->name,
                'sku' => $ingredient->sku,
                'system_stock' => round($stock, 4),
                'unit' => $ingredient->unit,
                'zone' => $firstBatch?->storage_zone ?? 'A-01',
                'cost_per_unit' => (float) $ingredient->cost_per_unit,
            ],
        ]);
    }

    public function auditAdjust(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'nullable|integer|exists:batches,id',
            'product_id' => 'nullable|integer|exists:ingredients,id',
            'physical_stock' => 'required|numeric|min:0',
            'reason' => 'required|in:AVERIA,VENCIDO,FALTANTE',
            'notes' => 'nullable|string|max:500',
        ]);

        if (empty($data['batch_id']) && empty($data['product_id'])) {
            return response()->json(['success' => false, 'message' => 'Se requiere batch_id o product_id.'], 422);
        }

        $batchQuery = Batch::with('ingredient');
        $batch = ! empty($data['batch_id'])
            ? $batchQuery->findOrFail((int) $data['batch_id'])
            : $batchQuery->where('ingredient_id', (int) $data['product_id'])->orderBy('expiration_date')->first();

        if (! $batch) {
            return response()->json(['success' => false, 'message' => 'No existe lote activo para ajustar.'], 404);
        }

        return $this->performRealBatchAdjustment(
            $batch->id,
            (float) $data['physical_stock'],
            $data['reason'],
            $data['notes'] ?? null
        );
    }

    public function auditZones(Request $request)
    {
        $nature = $request->get('nature');

        $rows = Batch::with('ingredient')
            ->where('quantity', '>', 0)
            ->get()
            ->filter(function (Batch $b) use ($nature) {
                $isPt = $b->ingredient?->item_type === 'finished_good';
                if ($nature === 'INSUMO') {
                    return ! $isPt;
                }
                if ($nature === 'PRODUCTO_TERMINADO') {
                    return $isPt;
                }
                return true;
            })
            ->groupBy('storage_zone');

        $zones = $rows->map(function ($group, $zoneName) {
            $firstIsPt = $group->first()?->ingredient?->item_type === 'finished_good';
            return [
                'id' => $zoneName ?: 'A-01',
                'nature' => $firstIsPt ? 'PRODUCTO_TERMINADO' : 'INSUMO',
                'measurement_mode' => $firstIsPt ? 'UNIT' : 'WEIGHT',
                'name' => $zoneName ?: 'Zona General',
                'batches_count' => $group->count(),
                'products_count' => $group->pluck('ingredient_id')->unique()->count(),
                'status' => 'ACTIVE',
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'nature_filter' => $nature,
            'zones' => $zones,
        ]);
    }

    public function auditPlan(Request $request)
    {
        $nature = $request->get('nature', 'INSUMO');
        $zoneId = $request->get('zone_id');

        $batches = Batch::with('ingredient')
            ->when($zoneId, fn ($q) => $q->where('storage_zone', $zoneId))
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->get()
            ->filter(function (Batch $b) use ($nature) {
                $isPt = $b->ingredient?->item_type === 'finished_good';
                return $nature === 'PRODUCTO_TERMINADO' ? $isPt : ! $isPt;
            });

        $products = $batches->groupBy('ingredient_id')->map(function ($group) {
            $ing = $group->first()->ingredient;
            return [
                'id' => $ing?->id,
                'name' => $ing?->name ?? 'Producto',
                'sku' => $ing?->sku,
                'nature' => $ing?->item_type === 'finished_good' ? 'PRODUCTO_TERMINADO' : 'INSUMO',
                'measurement_mode' => strtoupper((string) ($ing?->measurement_mode ?? 'WEIGHT')),
                'unit' => $ing?->unit ?? 'kg',
                'cost_per_unit' => (float) ($ing?->cost_per_unit ?? 0),
                'batches' => $group->map(fn (Batch $b) => [
                    'id' => $b->id,
                    'batch_code' => $b->batch_code,
                    'expiration_date' => $b->expiration_date?->toDateString(),
                    'expected_quantity' => (float) $b->quantity,
                    'physical_quantity' => (float) $b->quantity,
                    'is_quarantined' => (bool) $b->is_quarantined,
                    'storage_zone' => $b->storage_zone,
                    'status' => 'PENDING',
                ])->values()->all(),
            ];
        })->values()->all();

        return response()->json([
            'success' => true,
            'nature' => $nature,
            'plan' => [
                'zone_id' => $zoneId ?? 'all',
                'zone_name' => $zoneId ? "Zona {$zoneId}" : 'Todas las Zonas',
                'nature' => $nature,
                'status' => 'IN_PROGRESS',
                'products' => $products,
            ],
        ]);
    }

    public function confirmBatch(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'required|integer|exists:batches,id',
        ]);

        $batch = Batch::findOrFail((int) $data['batch_id']);

        return response()->json([
            'success' => true,
            'batch_id' => $batch->id,
            'batch_code' => $batch->batch_code,
            'confirmed_quantity' => (float) $batch->quantity,
            'message' => "Lote {$batch->batch_code} confirmado en piso sin descuadre.",
            'status' => 'CONFIRMED',
        ]);
    }

    public function adjustBatch(Request $request)
    {
        $data = $request->validate([
            'batch_id' => 'required|integer|exists:batches,id',
            'physical_quantity' => 'required|numeric|min:0',
            'reason' => 'required|in:FALTANTE,AVERIA,VENCIDO',
            'notes' => 'nullable|string|max:500',
        ]);

        return $this->performRealBatchAdjustment(
            (int) $data['batch_id'],
            (float) $data['physical_quantity'],
            $data['reason'],
            $data['notes'] ?? null
        );
    }

    public function registerUnlisted(Request $request)
    {
        $data = $request->validate([
            'ingredient_id' => 'required|integer|exists:ingredients,id',
            'batch_code' => 'required|string|max:120|unique:batches,batch_code',
            'physical_quantity' => 'required|numeric|min:0.0001',
            'storage_zone' => 'nullable|string|max:80',
            'expiration_date' => 'nullable|date',
            'supplier_name' => 'nullable|string|max:150',
        ]);

        $userId = Auth::id();

        return DB::transaction(function () use ($data, $userId) {
            $ing = Ingredient::findOrFail((int) $data['ingredient_id']);
            $qty = round((float) $data['physical_quantity'], 4);
            $exp = $data['expiration_date'] ?? now()->addDays(30)->toDateString();

            $batch = Batch::create([
                'ingredient_id' => $ing->id,
                'batch_code' => trim($data['batch_code']),
                'supplier_name' => $data['supplier_name'] ?? 'Conteo Físico Bodega',
                'storage_zone' => $data['storage_zone'] ?? 'A-01',
                'qr_code_hash' => 'QR-AUDIT-' . strtoupper(substr(md5(uniqid((string) $ing->id, true)), 0, 8)),
                'quantity' => $qty,
                'initial_quantity' => $qty,
                'unit_cost' => (float) $ing->cost_per_unit,
                'expiration_date' => $exp,
                'status' => Batch::fefoStatusFor($exp),
                'received_at' => now(),
            ]);

            InventoryMovementService::record(
                $batch,
                'in',
                $qty,
                'WarehouseAudit',
                $batch->id,
                'Alta de lote sobrante encontrado durante auditoría física de bodega',
                $userId
            );

            return response()->json([
                'success' => true,
                'message' => "Lote sobrante {$batch->batch_code} registrado en inventario real.",
                'batch' => $batch->load('ingredient'),
            ], 201);
        });
    }

    public function finalizeZone(Request $request)
    {
        $data = $request->validate([
            'zone_id' => 'required|string|max:80',
        ]);

        $batchesCount = Batch::where('storage_zone', $data['zone_id'])
            ->where('quantity', '>', 0)
            ->count();

        return response()->json([
            'success' => true,
            'zone_id' => $data['zone_id'],
            'audited_batches' => $batchesCount,
            'message' => "Auditoría física de la zona «{$data['zone_id']}» finalizada ({$batchesCount} lotes activos consolidados).",
        ]);
    }

    private function performRealBatchAdjustment(int $batchId, float $physicalQty, string $reason, ?string $notes)
    {
        $reasonLabels = [
            'FALTANTE' => 'Faltante Inexplicable',
            'AVERIA' => 'Avería Física / Roto',
            'VENCIDO' => 'Vencido / Mal Estado',
        ];

        $user = Auth::user();
        $physicalQty = round($physicalQty, 4);

        return DB::transaction(function () use ($batchId, $physicalQty, $reason, $notes, $reasonLabels, $user) {
            $batch = Batch::with('ingredient')->lockForUpdate()->findOrFail($batchId);
            $systemQty = round((float) $batch->quantity, 4);
            $diff = round($physicalQty - $systemQty, 4);

            if (abs($diff) < 0.00001) {
                return response()->json([
                    'success' => true,
                    'system_stock' => $systemQty,
                    'physical_stock' => $physicalQty,
                    'difference' => 0.0,
                    'approval_created' => false,
                    'message' => "Lote {$batch->batch_code} confirmado sin diferencia.",
                    'batch' => $batch,
                ]);
            }

            $batch->quantity = $physicalQty;
            if ($reason === 'VENCIDO') {
                $batch->is_quarantined = true;
                $batch->quarantine_reason = 'Auditoría: Vencido / Mal Estado';
            }
            $batch->save();

            $movementType = ($diff < 0 && in_array($reason, ['AVERIA', 'VENCIDO'], true))
                ? 'waste'
                : 'adjustment';

            $reasonLabel = $reasonLabels[$reason] ?? $reason;
            $noteText = "Ajuste auditoría ({$reasonLabel}): {$systemQty} → {$physicalQty}" . ($notes ? " | {$notes}" : '');

            InventoryMovementService::record(
                $batch,
                $movementType,
                abs($diff),
                'BatchAudit',
                $batch->id,
                $noteText,
                $user?->id
            );

            $approvalRequest = null;
            $lossCost = 0.0;

            if ($diff < 0) {
                $unitCost = (float) $batch->unit_cost;
                $lossCost = round(abs($diff) * $unitCost, 2);

                if ($lossCost > 50000) {
                    $ingName = $batch->ingredient?->name ?? 'Producto';
                    $unit = $batch->ingredient?->unit ?? 'unid';

                    $approvalRequest = ApprovalRequest::create([
                        'event_type' => 'HIGH_VALUE_WASTE',
                        'title' => "Baja/Descuadre Alto Valor: {$reasonLabel} ({$batch->batch_code})",
                        'description' => "Descuadre en {$ingName} ({$batch->batch_code}, zona {$batch->storage_zone}). Sistema: {$systemQty} {$unit} vs Físico: {$physicalQty} {$unit} (Diferencia: {$diff} {$unit}, Pérdida: $" . number_format($lossCost, 0, ',', '.') . " COP)." . ($notes ? " Notas: {$notes}" : ''),
                        'amount' => $lossCost,
                        'severity' => $lossCost >= 150000 ? 'CRITICAL' : 'HIGH',
                        'status' => ApprovalRequest::STATUS_PENDING,
                        'requester_id' => $user?->id,
                        'reference_type' => 'Batch',
                        'reference_id' => $batch->id,
                    ]);
                }
            }

            return response()->json([
                'success' => true,
                'batch' => $batch->fresh('ingredient'),
                'system_stock' => $systemQty,
                'physical_stock' => $physicalQty,
                'difference' => $diff,
                'loss_cost' => $lossCost,
                'reason' => $reason,
                'reason_label' => $reasonLabel,
                'approval_created' => $approvalRequest !== null,
                'approval_request' => $approvalRequest,
                'message' => "Lote {$batch->batch_code} ajustado a {$physicalQty}. Causa: {$reasonLabel}."
                    . ($approvalRequest ? ' Pérdida supera $50.000 COP: solicitud de aprobación creada en Centro de Mando.' : ''),
            ]);
        });
    }

    private function normalizeBatchOverrides(array $raw): array
    {
        $map = [];
        foreach ($raw as $key => $value) {
            if (is_array($value) && isset($value['order_item_id'], $value['batch_id'])) {
                $map[(int) $value['order_item_id']] = (int) $value['batch_id'];
            } elseif (is_numeric($key) && is_numeric($value)) {
                $map[(int) $key] = (int) $value;
            }
        }
        return $map;
    }
}
```

### backend/app/Services/AuditLogService.php

```php
<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

class AuditLogService
{
    public static function log(
        string $action,
        string $modelType,
        ?int $modelId = null,
        ?array $oldValues = null,
        ?array $newValues = null
    ): AuditLog {
        $req = app()->bound('request') ? request() : null;
        $userId = Auth::guard('sanctum')->id() ?? Auth::id();

        return AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'model_type' => $modelType,
            'model_id' => $modelId,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent() ? mb_substr((string) $req->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }
}
```

### backend/app/Services/CloudinaryService.php

```php
<?php

namespace App\Services;

use CURLFile;
use Illuminate\Http\UploadedFile;

class CloudinaryService
{
    /**
     * Sube un archivo a Cloudinary y devuelve la URL segura HTTPS.
     *
     * @param UploadedFile|string $file
     * @return string|null
     */
    public static function upload($file): ?string
    {
        $cloudName = env('CLOUDINARY_CLOUD_NAME');
        $apiKey = env('CLOUDINARY_API_KEY');
        $apiSecret = env('CLOUDINARY_API_SECRET');

        if (!$cloudName || !$apiKey || !$apiSecret) {
            return null;
        }

        $timestamp = time();
        $signature = sha1('timestamp=' . $timestamp . $apiSecret);

        if ($file instanceof UploadedFile) {
            $filePath = $file->getRealPath();
            $mimeType = $file->getMimeType();
            $postName = $file->getClientOriginalName();
            $curlFile = new CURLFile($filePath, $mimeType, $postName);
        } elseif (is_string($file)) {
            $curlFile = new CURLFile($file);
        } else {
            return null;
        }

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, "https://api.cloudinary.com/v1_1/{$cloudName}/image/upload");
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, [
            'file' => $curlFile,
            'timestamp' => $timestamp,
            'api_key' => $apiKey,
            'signature' => $signature,
        ]);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        $response = curl_exec($ch);
        curl_close($ch);

        $data = json_decode($response, true);

        return $data['secure_url'] ?? null;
    }
}
```

### backend/app/Services/InventoryMovementService.php

```php
<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\InventoryMovement;

class InventoryMovementService
{
    /**
     * Registra un movimiento inmutable en el Kardex real de inventario.
     */
    public static function record(
        Batch $batch,
        string $type,
        float $quantity,
        ?string $refType = null,
        ?int $refId = null,
        ?string $notes = null,
        ?int $userId = null
    ): InventoryMovement {
        $qty = round(abs($quantity), 4);
        $unitCost = (float) $batch->unit_cost;
        $totalCost = round($qty * $unitCost, 2);

        return InventoryMovement::create([
            'batch_id' => $batch->id,
            'ingredient_id' => $batch->ingredient_id,
            'type' => $type,
            'quantity' => $qty,
            'unit_cost' => $unitCost,
            'total_cost' => $totalCost,
            'reference_type' => $refType,
            'reference_id' => $refId,
            'user_id' => $userId ?? auth()->id(),
            'notes' => $notes,
            'occurred_at' => now(),
        ]);
    }
}
```

### backend/app/Services/InventoryValuationService.php

```php
<?php

namespace App\Services;

use App\Models\Batch;
use Illuminate\Support\Facades\DB;

class InventoryValuationService
{
    /**
     * Calcula la valorización oficial del inventario separando apto/disponible y bloqueado/cuarentena.
     */
    public static function getValuation(): array
    {
        $today = now()->toDateString();

        // Stock disponible: No en cuarentena, no vencido, cantidad > 0
        $availableQuery = Batch::query()
            ->join('ingredients', 'batches.ingredient_id', '=', 'ingredients.id')
            ->where('batches.is_quarantined', false)
            ->whereDate('batches.expiration_date', '>=', $today)
            ->where('batches.quantity', '>', 0);

        $availableKg = (float) (clone $availableQuery)->sum('batches.quantity');
        $availableVal = (float) (clone $availableQuery)
            ->sum(DB::raw('batches.quantity * COALESCE(batches.unit_cost, ingredients.cost_per_unit)'));

        // Stock bloqueado/cuarentena/vencido con cantidad > 0
        $quarantinedQuery = Batch::query()
            ->join('ingredients', 'batches.ingredient_id', '=', 'ingredients.id')
            ->where('batches.quantity', '>', 0)
            ->where(function ($q) use ($today) {
                $q->where('batches.is_quarantined', true)
                  ->orWhereDate('batches.expiration_date', '<', $today);
            });

        $quarantinedKg = (float) (clone $quarantinedQuery)->sum('batches.quantity');
        $quarantinedVal = (float) (clone $quarantinedQuery)
            ->sum(DB::raw('batches.quantity * COALESCE(batches.unit_cost, ingredients.cost_per_unit)'));

        $unitBreakdown = (clone $availableQuery)
            ->selectRaw("LOWER(TRIM(COALESCE(ingredients.unit, 'unid'))) as unit_key, SUM(batches.quantity) as total_qty, COUNT(batches.id) as batches_count")
            ->groupBy('unit_key')
            ->orderBy('unit_key')
            ->get()
            ->map(fn ($row) => [
                'unit' => $row->unit_key,
                'quantity' => round((float) $row->total_qty, 2),
                'batches' => (int) $row->batches_count,
            ])
            ->values()
            ->all();

        return [
            'available_kg' => round($availableKg, 4),
            'available_value' => round($availableVal, 2),
            'quarantined_kg' => round($quarantinedKg, 4),
            'quarantined_value' => round($quarantinedVal, 2),
            'total_kg' => round($availableKg + $quarantinedKg, 4),
            'total_value' => round($availableVal + $quarantinedVal, 2),
            'unit_breakdown' => $unitBreakdown,
        ];
    }
}
```

### backend/app/Services/OrderReturnService.php

```php
<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\DeliveryReturn;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;

class OrderReturnService
{
    /**
     * Aplica devolución parcial o rechazo total sobre un pedido ya bloqueado dentro de DB::transaction().
     *
     * @return array{returns: array<int, DeliveryReturn>, message: string}|JsonResponse
     */
    public static function apply(Order $order, array $data, ?int $userId): array|JsonResponse
    {
        $order->loadMissing(['items.ingredient', 'items.lots.batch', 'returns']);

        $returnType = $data['return_type'] ?? 'partial';
        $globalReason = trim((string) ($data['reason'] ?? 'Devolución en ruta'));
        $globalDisposition = $data['disposition'] ?? DeliveryReturn::DISPOSITION_QUARANTINE;
        $requestedItems = $data['items'] ?? [];

        if ($returnType === 'full_reject' && empty($requestedItems)) {
            $requestedItems = $order->items->map(function (OrderItem $item) {
                $base = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                $prevReturned = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
                $remaining = round(max(0, $base - $prevReturned), 4);

                return [
                    'order_item_id' => $item->id,
                    'quantity_returned' => $remaining,
                ];
            })->filter(fn ($i) => $i['quantity_returned'] > 0)->values()->all();
        }

        if ($order->items->isNotEmpty() && empty($requestedItems)) {
            return response()->json([
                'message' => 'Especifica los ítems y cantidades a devolver, o indica rechazo total (full_reject).',
            ], 422);
        }

        $createdReturns = [];

        if ($order->items->isEmpty() && $returnType === 'full_reject') {
            $ret = DeliveryReturn::create([
                'order_id' => $order->id,
                'order_item_id' => null,
                'batch_id' => null,
                'quantity_returned' => 1,
                'reason' => $globalReason,
                'disposition' => $globalDisposition,
                'refund_amount' => (float) $order->amount,
                'recorded_by' => $userId,
            ]);
            $createdReturns[] = $ret;

            $order->amount = 0.00;
            $order->status = 'cancelled';
            if (in_array($order->payment_status, ['confirmed', 'completed'], true)) {
                $order->payment_status = 'refunded';
            }
            $order->save();

            return [
                'returns' => $createdReturns,
                'message' => "Rechazo total registrado para el pedido #PED-{$order->id}.",
            ];
        }

        $itemsById = $order->items->keyBy('id');

        foreach ($requestedItems as $reqItem) {
            $orderItem = $itemsById->get((int) $reqItem['order_item_id']);
            if (! $orderItem) {
                return response()->json([
                    'message' => "El ítem #{$reqItem['order_item_id']} no pertenece al pedido #PED-{$order->id}.",
                ], 422);
            }

            $qtyReturned = round((float) $reqItem['quantity_returned'], 4);
            $baseQty = (float) ($orderItem->quantity_dispatched > 0 ? $orderItem->quantity_dispatched : $orderItem->quantity_ordered);
            $prevReturned = (float) DeliveryReturn::where('order_item_id', $orderItem->id)->sum('quantity_returned');
            $maxReturnable = round(max(0, $baseQty - $prevReturned), 4);

            if ($qtyReturned > $maxReturnable + 0.00001) {
                $name = $orderItem->ingredient?->name ?? "Ítem #{$orderItem->id}";
                return response()->json([
                    'message' => "Cantidad devuelta ({$qtyReturned}) excede lo pendiente retornable ({$maxReturnable}) para «{$name}».",
                ], 422);
            }

            $disposition = $reqItem['disposition'] ?? $globalDisposition;
            $itemReason = trim((string) ($reqItem['reason'] ?? $globalReason));

            $sourceBatch = null;
            if (! empty($reqItem['batch_id'])) {
                $sourceBatch = Batch::find((int) $reqItem['batch_id']);
            }
            if (! $sourceBatch) {
                $sourceBatch = $orderItem->lots->first()?->batch;
            }

            $refundAmount = round($qtyReturned * (float) $orderItem->unit_price, 2);
            $recordedBatchId = $sourceBatch?->id;

            if (in_array($disposition, [DeliveryReturn::DISPOSITION_QUARANTINE, DeliveryReturn::DISPOSITION_RESTOCK], true)) {
                $expDate = $sourceBatch?->expiration_date ?? now()->addDays(7);
                $isQuarantined = $disposition === DeliveryReturn::DISPOSITION_QUARANTINE;

                $reentryBatch = Batch::create([
                    'ingredient_id' => $orderItem->ingredient_id,
                    'supplier_id' => $sourceBatch?->supplier_id,
                    'batch_code' => 'DEV-' . ($sourceBatch?->batch_code ?? ('SKU-' . $orderItem->ingredient_id)) . '-O' . $order->id . '-' . strtoupper(substr(uniqid(), -4)),
                    'supplier_name' => $sourceBatch?->supplier_name ?? ('Devolución ' . ($order->client_name ?: 'B2B')),
                    'storage_zone' => $isQuarantined ? 'Cuarentena Devoluciones' : ($sourceBatch?->storage_zone ?? 'A-01'),
                    'qr_code_hash' => 'QR-RET-' . strtoupper(substr(md5(uniqid((string) $order->id, true)), 0, 8)),
                    'quantity' => $qtyReturned,
                    'initial_quantity' => $qtyReturned,
                    'unit_cost' => (float) ($sourceBatch?->unit_cost ?? ($orderItem->unit_cost_snapshot ?: $orderItem->ingredient?->cost_per_unit ?? 0)),
                    'expiration_date' => $expDate,
                    'status' => Batch::fefoStatusFor($expDate),
                    'is_quarantined' => $isQuarantined,
                    'quarantine_reason' => $isQuarantined ? "Devolución Pedido #PED-{$order->id}: {$itemReason}" : null,
                    'quality_status' => $isQuarantined ? 'quarantined' : 'approved',
                    'received_at' => now(),
                ]);

                InventoryMovementService::record(
                    $reentryBatch,
                    'return',
                    $qtyReturned,
                    'OrderReturn',
                    $order->id,
                    "Devolución ({$disposition}) pedido #PED-{$order->id}: {$itemReason}",
                    $userId
                );

                $recordedBatchId = $reentryBatch->id;
            } else {
                // Disposición waste: registrar merma en Kardex sobre lote origen (si existe)
                $wasteBatch = $sourceBatch ?: Batch::where('ingredient_id', $orderItem->ingredient_id)->orderByDesc('id')->first();
                if ($wasteBatch) {
                    InventoryMovementService::record(
                        $wasteBatch,
                        'waste',
                        $qtyReturned,
                        'OrderReturn',
                        $order->id,
                        "Merma por devolución en ruta pedido #PED-{$order->id}: {$itemReason}",
                        $userId
                    );
                }
            }

            $ret = DeliveryReturn::create([
                'order_id' => $order->id,
                'order_item_id' => $orderItem->id,
                'batch_id' => $recordedBatchId,
                'quantity_returned' => $qtyReturned,
                'reason' => $itemReason,
                'disposition' => $disposition,
                'refund_amount' => $refundAmount,
                'recorded_by' => $userId,
            ]);
            $createdReturns[] = $ret;
        }

        // Recalcular quantity_delivered y subtotal de todos los ítems del pedido
        foreach ($order->items as $item) {
            $baseQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
            $returnedForThisItem = (float) DeliveryReturn::where('order_item_id', $item->id)->sum('quantity_returned');
            $deliveredQty = round(max(0, $baseQty - $returnedForThisItem), 4);
            $item->quantity_delivered = $deliveredQty;
            $item->subtotal = round($deliveredQty * (float) $item->unit_price, 2);
            $item->save();
        }

        $newOrderAmount = round((float) $order->items()->sum('subtotal'), 2);
        $totalDeliveredUnits = (float) $order->items()->sum('quantity_delivered');

        $order->amount = $newOrderAmount;

        if ($returnType === 'full_reject' || $totalDeliveredUnits <= 0.00001) {
            $order->status = 'cancelled';
            if (in_array($order->payment_status, ['confirmed', 'completed'], true)) {
                $order->payment_status = 'refunded';
            }
        } else {
            $order->status = 'delivered';
            if ($order->payment_status === 'pending' && $order->payment_method !== 'credit') {
                $order->payment_status = 'completed';
            }
        }
        $order->save();

        return [
            'returns' => $createdReturns,
            'message' => $order->status === 'cancelled'
                ? "Rechazo total procesado para #PED-{$order->id}. Inventario reingresado y monto ajustado a $0."
                : "Devolución parcial registrada en #PED-{$order->id}. Nuevo total facturable: $" . number_format($newOrderAmount, 0, ',', '.') . ' COP.',
        ];
    }
}
```

### backend/app/Services/TraceabilityService.php

```php
<?php

namespace App\Services;

use App\Models\Batch;
use App\Models\OrderItemLot;
use App\Models\ProductionLotConsumption;
use App\Models\ProductionOrder;
use App\Models\PurchaseOrder;
use App\Models\SystemAlert;
use Illuminate\Support\Facades\DB;

class TraceabilityService
{
    /**
     * Consulta trazabilidad completa (hacia atrás, interna y hacia adelante) por batch_code o qr_code_hash.
     */
    public function traceBatchByCode(string $code): ?array
    {
        $clean = trim($code);
        if ($clean === '') {
            return null;
        }

        $batch = Batch::with([
            'ingredient',
            'supplier',
            'productionOrder.recipe',
            'productionOrder.supervisor',
            'productionOrder.lotConsumptions.rawBatch.supplier',
            'productionOrder.lotConsumptions.ingredient',
        ])
            ->where('batch_code', $clean)
            ->orWhere('qr_code_hash', $clean)
            ->first();

        if (! $batch) {
            return null;
        }

        // 1. Hacia atrás: Proveedor / OC / Factura / Lotes MP (si es PT)
        $purchaseOrder = null;
        if (! empty($batch->purchase_order_code)) {
            $purchaseOrder = PurchaseOrder::with('supplier')
                ->where('code', $batch->purchase_order_code)
                ->first();
        }

        $originProductionOrder = $batch->productionOrder;
        $rawMaterialsConsumed = [];
        if ($originProductionOrder) {
            foreach ($originProductionOrder->lotConsumptions as $cons) {
                $rawBatch = $cons->rawBatch;
                $rawMaterialsConsumed[] = [
                    'raw_batch_id' => $cons->raw_batch_id,
                    'batch_code' => $rawBatch?->batch_code,
                    'qr_code_hash' => $rawBatch?->qr_code_hash,
                    'supplier_batch_code' => $rawBatch?->supplier_batch_code,
                    'supplier_name' => $rawBatch?->supplier?->name ?? $rawBatch?->supplier_name,
                    'purchase_order_code' => $rawBatch?->purchase_order_code,
                    'ingredient_id' => $cons->ingredient_id,
                    'sku' => $cons->ingredient?->sku,
                    'ingredient_name' => $cons->ingredient?->name,
                    'unit' => $cons->ingredient?->unit ?? 'kg',
                    'quantity_used' => (float) $cons->quantity_used,
                    'unit_cost' => (float) $cons->unit_cost,
                    'current_stock' => $rawBatch ? (float) $rawBatch->quantity : 0.0,
                    'is_quarantined' => (bool) ($rawBatch?->is_quarantined ?? false),
                ];
            }
        }

        $backward = [
            'supplier' => $batch->supplier ? [
                'id' => $batch->supplier->id,
                'name' => $batch->supplier->name,
                'tax_id' => $batch->supplier->tax_id,
                'sanitary_registry' => $batch->supplier->sanitary_registry,
                'phone' => $batch->supplier->phone,
            ] : [
                'id' => null,
                'name' => $batch->supplier_name,
                'tax_id' => null,
                'sanitary_registry' => null,
                'phone' => null,
            ],
            'supplier_name' => $batch->supplier?->name ?? $batch->supplier_name,
            'supplier_batch_code' => $batch->supplier_batch_code,
            'purchase_order_code' => $batch->purchase_order_code,
            'purchase_order' => $purchaseOrder ? [
                'id' => $purchaseOrder->id,
                'code' => $purchaseOrder->code,
                'invoice_number' => $purchaseOrder->invoice_number,
                'has_invoice_file' => ! empty($purchaseOrder->invoice_file_path),
                'expected_date' => $purchaseOrder->expected_date?->toDateString(),
                'status' => $purchaseOrder->status,
            ] : null,
            'origin_production_order' => $originProductionOrder ? [
                'id' => $originProductionOrder->id,
                'order_code' => $originProductionOrder->order_code,
                'recipe_id' => $originProductionOrder->recipe_id,
                'recipe_name' => $originProductionOrder->recipe?->name,
                'target_quantity' => (float) $originProductionOrder->target_quantity,
                'actual_quantity' => (float) ($originProductionOrder->actual_quantity ?? 0),
                'target_unit' => $originProductionOrder->target_unit,
                'real_unit_cost' => (float) ($originProductionOrder->real_unit_cost ?? 0),
                'supervisor_name' => $originProductionOrder->supervisor?->name,
                'started_at' => $originProductionOrder->started_at?->toIso8601String(),
                'completed_at' => $originProductionOrder->completed_at?->toIso8601String(),
            ] : null,
            'raw_materials_consumed' => $rawMaterialsConsumed,
        ];

        // 2. Transformación Interna: OPs donde se consumió este lote (y derivados multinivel)
        $descendantData = $this->collectDerivedProductionGraph($batch->id);
        $internal = [
            'production_orders' => $descendantData['production_orders'],
            'derived_batches' => $descendantData['derived_batches'],
        ];

        // 3. Hacia adelante: OrderItemLot -> Order -> Client (sobre este lote y derivados)
        $allBatchIds = array_values(array_unique(array_merge([$batch->id], $descendantData['derived_batch_ids'])));
        $forwardData = $this->collectForwardDispatches($allBatchIds);

        return [
            'batch' => [
                'id' => $batch->id,
                'batch_code' => $batch->batch_code,
                'qr_code_hash' => $batch->qr_code_hash,
                'ingredient_id' => $batch->ingredient_id,
                'sku' => $batch->ingredient?->sku,
                'ingredient_name' => $batch->ingredient?->name,
                'item_type' => $batch->ingredient?->item_type,
                'unit' => $batch->ingredient?->unit ?? 'kg',
                'storage_zone' => $batch->storage_zone,
                'quantity' => (float) $batch->quantity,
                'initial_quantity' => (float) $batch->initial_quantity,
                'unit_cost' => (float) $batch->unit_cost,
                'expiration_date' => $batch->expiration_date?->toDateString(),
                'received_at' => $batch->received_at?->toIso8601String(),
                'status' => Batch::fefoStatusFor($batch->expiration_date),
                'is_quarantined' => (bool) $batch->is_quarantined,
                'quarantine_reason' => $batch->quarantine_reason,
                'quality_status' => $batch->quality_status,
            ],
            'backward' => $backward,
            'internal' => $internal,
            'forward' => [
                'dispatches' => $forwardData['dispatches'],
                'affected_clients' => $forwardData['affected_clients'],
            ],
            'summary' => [
                'derived_batches_count' => count($descendantData['derived_batches']),
                'derived_stock_in_warehouse' => round(collect($descendantData['derived_batches'])->sum('quantity'), 4),
                'dispatches_count' => count($forwardData['dispatches']),
                'affected_clients_count' => count($forwardData['affected_clients']),
            ],
        ];
    }

    /**
     * Ejecuta retiro sanitario (Recall) transaccional bloqueando en cuarentena el lote y derivados PT con stock.
     */
    public function executeRecall(int $batchId, string $reason, ?int $userId = null): array
    {
        return DB::transaction(function () use ($batchId, $reason, $userId) {
            $rootBatch = Batch::with('ingredient')->lockForUpdate()->findOrFail($batchId);

            $descendantData = $this->collectDerivedProductionGraph($rootBatch->id);
            $derivedBatchIds = $descendantData['derived_batch_ids'];
            $allBatchIds = array_values(array_unique(array_merge([$rootBatch->id], $derivedBatchIds)));

            $lockedBatches = Batch::with('ingredient')
                ->whereIn('id', $allBatchIds)
                ->lockForUpdate()
                ->get();

            $quarantineTag = "RECALL SANITARIO ({$rootBatch->batch_code}): {$reason}";
            $quarantinedBatches = [];

            foreach ($lockedBatches as $b) {
                $isRoot = $b->id === $rootBatch->id;
                $hasStock = (float) $b->quantity > 0;

                if ($isRoot || $hasStock) {
                    $b->is_quarantined = true;
                    $b->quarantine_reason = $quarantineTag;
                    $b->quality_status = 'rejected';
                    $b->save();

                    $quarantinedBatches[] = [
                        'id' => $b->id,
                        'batch_code' => $b->batch_code,
                        'ingredient_name' => $b->ingredient?->name,
                        'sku' => $b->ingredient?->sku,
                        'unit' => $b->ingredient?->unit ?? 'kg',
                        'quantity_blocked' => (float) $b->quantity,
                        'storage_zone' => $b->storage_zone,
                        'is_root' => $isRoot,
                    ];
                }
            }

            $forwardData = $this->collectForwardDispatches($allBatchIds);
            $affectedClients = $forwardData['affected_clients'];

            $alert = SystemAlert::create([
                'type' => 'SANITARY_RECALL',
                'category' => 'CALIDAD & SANITARIA',
                'severity' => 'EMERGENCY',
                'title' => "Retiro Sanitario (Recall): Lote {$rootBatch->batch_code}",
                'message' => sprintf(
                    'Motivo: %s. Se bloquearon %d lote(s) en cuarentena y se identificaron %d cliente(s) B2B con despachos vinculados.',
                    $reason,
                    count($quarantinedBatches),
                    count($affectedClients)
                ),
                'affected_entity' => trim($rootBatch->batch_code . ' · ' . ($rootBatch->ingredient?->name ?? '')),
                'is_dismissed' => false,
            ]);

            return [
                'success' => true,
                'message' => "Retiro sanitario ejecutado sobre {$rootBatch->batch_code}: "
                    . count($quarantinedBatches) . ' lote(s) puestos en cuarentena y '
                    . count($affectedClients) . ' cliente(s) identificados para retiro.',
                'recalled_batch' => [
                    'id' => $rootBatch->id,
                    'batch_code' => $rootBatch->batch_code,
                    'ingredient_name' => $rootBatch->ingredient?->name,
                    'is_quarantined' => true,
                    'quarantine_reason' => $quarantineTag,
                ],
                'quarantined_batches' => $quarantinedBatches,
                'affected_clients' => $affectedClients,
                'dispatches' => $forwardData['dispatches'],
                'alert' => $alert,
                'executed_by' => $userId,
            ];
        });
    }

    private function collectDerivedProductionGraph(int $rootBatchId): array
    {
        $visitedBatches = [$rootBatchId => true];
        $frontier = [$rootBatchId];
        $productionOrders = [];
        $derivedBatches = [];
        $derivedBatchIds = [];
        $seenOrderIds = [];

        while (! empty($frontier)) {
            $consumptions = ProductionLotConsumption::with([
                'productionOrder.recipe',
                'productionOrder.supervisor',
                'productionOrder.outputBatch.ingredient',
                'rawBatch',
            ])
                ->whereIn('raw_batch_id', $frontier)
                ->get();

            $nextFrontier = [];

            foreach ($consumptions as $cons) {
                $po = $cons->productionOrder;
                if (! $po) {
                    continue;
                }

                $outBatch = $po->outputBatch;

                if (! isset($seenOrderIds[$po->id])) {
                    $seenOrderIds[$po->id] = true;
                    $productionOrders[] = [
                        'id' => $po->id,
                        'order_code' => $po->order_code,
                        'recipe_id' => $po->recipe_id,
                        'recipe_name' => $po->recipe?->name,
                        'status' => $po->status,
                        'target_quantity' => (float) $po->target_quantity,
                        'actual_quantity' => (float) ($po->actual_quantity ?? 0),
                        'target_unit' => $po->target_unit,
                        'quantity_used' => (float) $cons->quantity_used,
                        'source_batch_code' => $cons->rawBatch?->batch_code,
                        'supervisor_name' => $po->supervisor?->name,
                        'started_at' => $po->started_at?->toIso8601String(),
                        'completed_at' => $po->completed_at?->toIso8601String(),
                        'output_batch' => $outBatch ? [
                            'id' => $outBatch->id,
                            'batch_code' => $outBatch->batch_code,
                            'qr_code_hash' => $outBatch->qr_code_hash,
                            'ingredient_name' => $outBatch->ingredient?->name,
                            'sku' => $outBatch->ingredient?->sku,
                            'unit' => $outBatch->ingredient?->unit ?? 'kg',
                            'quantity' => (float) $outBatch->quantity,
                            'initial_quantity' => (float) $outBatch->initial_quantity,
                            'storage_zone' => $outBatch->storage_zone,
                            'expiration_date' => $outBatch->expiration_date?->toDateString(),
                            'is_quarantined' => (bool) $outBatch->is_quarantined,
                            'quarantine_reason' => $outBatch->quarantine_reason,
                        ] : null,
                    ];
                }

                if ($outBatch && ! isset($visitedBatches[$outBatch->id])) {
                    $visitedBatches[$outBatch->id] = true;
                    $nextFrontier[] = $outBatch->id;
                    $derivedBatchIds[] = $outBatch->id;
                    $derivedBatches[$outBatch->id] = [
                        'id' => $outBatch->id,
                        'batch_code' => $outBatch->batch_code,
                        'qr_code_hash' => $outBatch->qr_code_hash,
                        'ingredient_id' => $outBatch->ingredient_id,
                        'ingredient_name' => $outBatch->ingredient?->name,
                        'sku' => $outBatch->ingredient?->sku,
                        'unit' => $outBatch->ingredient?->unit ?? 'kg',
                        'quantity' => (float) $outBatch->quantity,
                        'initial_quantity' => (float) $outBatch->initial_quantity,
                        'storage_zone' => $outBatch->storage_zone,
                        'expiration_date' => $outBatch->expiration_date?->toDateString(),
                        'is_quarantined' => (bool) $outBatch->is_quarantined,
                        'quarantine_reason' => $outBatch->quarantine_reason,
                        'production_order_code' => $po->order_code,
                    ];
                }
            }

            $frontier = $nextFrontier;
        }

        return [
            'production_orders' => $productionOrders,
            'derived_batches' => array_values($derivedBatches),
            'derived_batch_ids' => $derivedBatchIds,
        ];
    }

    private function collectForwardDispatches(array $batchIds): array
    {
        if (empty($batchIds)) {
            return ['dispatches' => [], 'affected_clients' => []];
        }

        $lots = OrderItemLot::with([
            'batch.ingredient',
            'orderItem.ingredient',
            'orderItem.order.client',
            'orderItem.order.route',
        ])
            ->whereIn('batch_id', $batchIds)
            ->orderByDesc('id')
            ->get();

        $dispatches = [];
        $clientsMap = [];

        foreach ($lots as $lot) {
            $item = $lot->orderItem;
            $order = $item?->order;
            if (! $item || ! $order) {
                continue;
            }

            $client = $order->client;
            $batch = $lot->batch;
            $ingredient = $batch?->ingredient ?? $item->ingredient;

            $dispatches[] = [
                'id' => $lot->id,
                'order_id' => $order->id,
                'order_code' => 'PED-' . $order->id,
                'order_status' => $order->status,
                'delivery_zone' => $order->delivery_zone,
                'destination' => $order->destination,
                'route_code' => $order->route?->route_code,
                'dispatched_at' => $lot->created_at?->toIso8601String(),
                'batch_id' => $lot->batch_id,
                'batch_code' => $batch?->batch_code,
                'ingredient_id' => $ingredient?->id,
                'product_name' => $ingredient?->name,
                'sku' => $ingredient?->sku,
                'unit' => $ingredient?->unit ?? 'unid',
                'quantity_dispatched' => (float) $lot->quantity_dispatched,
                'unit_cost' => (float) $lot->unit_cost,
                'client_id' => $client?->id,
                'client_name' => $client?->business_name ?? $order->client_name,
                'client_tax_id' => $client?->tax_id,
                'client_phone_whatsapp' => $client?->phone_whatsapp,
                'client_email' => $client?->email,
            ];

            $clientKey = $client ? 'c-' . $client->id : 'n-' . mb_strtolower((string) $order->client_name, 'UTF-8');
            if (! isset($clientsMap[$clientKey])) {
                $clientsMap[$clientKey] = [
                    'client_id' => $client?->id,
                    'business_name' => $client?->business_name ?? ($order->client_name ?: 'Cliente B2B'),
                    'tax_id' => $client?->tax_id,
                    'delivery_zone' => $client?->delivery_zone ?? $order->delivery_zone,
                    'address' => $client?->address ?? $order->destination,
                    'phone_whatsapp' => $client?->phone_whatsapp,
                    'email' => $client?->email,
                    'total_quantity_received' => 0.0,
                    'orders' => [],
                ];
            }

            $qty = (float) $lot->quantity_dispatched;
            $clientsMap[$clientKey]['total_quantity_received'] = round(
                $clientsMap[$clientKey]['total_quantity_received'] + $qty,
                4
            );

            $orderId = $order->id;
            if (! isset($clientsMap[$clientKey]['orders'][$orderId])) {
                $clientsMap[$clientKey]['orders'][$orderId] = [
                    'order_id' => $order->id,
                    'order_code' => 'PED-' . $order->id,
                    'status' => $order->status,
                    'created_at' => $order->created_at?->toIso8601String(),
                    'route_code' => $order->route?->route_code,
                    'quantity_dispatched' => 0.0,
                    'batches' => [],
                ];
            }

            $clientsMap[$clientKey]['orders'][$orderId]['quantity_dispatched'] = round(
                $clientsMap[$clientKey]['orders'][$orderId]['quantity_dispatched'] + $qty,
                4
            );
            $clientsMap[$clientKey]['orders'][$orderId]['batches'][] = [
                'batch_id' => $lot->batch_id,
                'batch_code' => $batch?->batch_code,
                'product_name' => $ingredient?->name,
                'quantity' => $qty,
                'unit' => $ingredient?->unit ?? 'unid',
            ];
        }

        $affectedClients = array_values(array_map(function ($c) {
            $c['orders'] = array_values($c['orders']);
            return $c;
        }, $clientsMap));

        return [
            'dispatches' => $dispatches,
            'affected_clients' => $affectedClients,
        ];
    }
}
```

### backend/app/Services/UnitConversionService.php

```php
<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

class UnitConversionService
{
    public const VALID_UNITS = ['kg', 'g', 'litro', 'ml', 'unidad'];

    public static function normalize(?string $unit): string
    {
        $u = strtolower(trim((string) $unit));

        return match ($u) {
            'kg', 'kgs', 'kilo', 'kilos', 'kilogramo', 'kilogramos' => 'kg',
            'g', 'gr', 'grs', 'gramo', 'gramos' => 'g',
            'litro', 'litros', 'l', 'lt', 'lts' => 'litro',
            'ml', 'mililitro', 'mililitros', 'cc' => 'ml',
            'unidad', 'unidades', 'und', 'unds', 'u' => 'unidad',
            default => $u,
        };
    }

    /**
     * Convierte una cantidad desde $fromUnit hacia $toUnit.
     * Lanza ValidationException (HTTP 422) si las unidades son incompatibles.
     */
    public static function convert(float $quantity, string $fromUnit, string $toUnit): float
    {
        $from = self::normalize($fromUnit);
        $to = self::normalize($toUnit);

        if ($from === '' || $to === '') {
            return round($quantity, 4);
        }

        if ($from === $to) {
            return round($quantity, 4);
        }

        if ($from === 'g' && $to === 'kg') {
            return round($quantity / 1000, 4);
        }

        if ($from === 'kg' && $to === 'g') {
            return round($quantity * 1000, 4);
        }

        if ($from === 'ml' && $to === 'litro') {
            return round($quantity / 1000, 4);
        }

        if ($from === 'litro' && $to === 'ml') {
            return round($quantity * 1000, 4);
        }

        throw ValidationException::withMessages([
            'unit' => ["Unidades incompatibles: no se puede convertir de '{$fromUnit}' a '{$toUnit}'."],
        ]);
    }

    /**
     * Convierte una cantidad a masa equivalente en kg/litros (o null para unidad).
     */
    public static function toMassKg(float $quantity, ?string $unit): ?float
    {
        return match (self::normalize($unit)) {
            'kg', 'litro' => round($quantity, 4),
            'g', 'ml' => round($quantity / 1000, 4),
            'unidad' => null,
            default => round($quantity, 4),
        };
    }

    public static function areCompatible(?string $fromUnit, ?string $toUnit): bool
    {
        try {
            self::convert(1.0, (string) $fromUnit, (string) $toUnit);
            return true;
        } catch (ValidationException $e) {
            return false;
        }
    }
}
```

