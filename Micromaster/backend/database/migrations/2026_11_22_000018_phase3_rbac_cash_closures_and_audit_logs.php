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
