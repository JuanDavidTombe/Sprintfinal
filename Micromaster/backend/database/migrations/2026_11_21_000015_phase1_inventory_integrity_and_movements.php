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
