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
