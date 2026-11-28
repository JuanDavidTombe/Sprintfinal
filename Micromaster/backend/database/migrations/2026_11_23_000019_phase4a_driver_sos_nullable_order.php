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
