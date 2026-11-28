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
