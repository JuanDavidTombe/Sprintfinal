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

        $ptChorizoAhumado = Ingredient::create([
            'sku' => 'PT-CHO-AHU',
            'name' => 'Chorizo Ahumado Parrillero (Paquete x6)',
            'item_type' => 'finished_good',
            'unit' => 'unidad',
            'measurement_mode' => 'unit',
            'cost_per_unit' => 13800.00,
            'min_stock' => 40.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        $ptLonganiza = Ingredient::create([
            'sku' => 'PT-LON-001',
            'name' => 'Longaniza Tradicional Cárnica',
            'item_type' => 'finished_good',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 20400.00,
            'min_stock' => 35.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        $ptSalchichon = Ingredient::create([
            'sku' => 'PT-SAL-CER',
            'name' => 'Salchichón Cervecero Tajable',
            'item_type' => 'finished_good',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 17200.00,
            'min_stock' => 45.0000,
            'is_variable_weight' => true,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        $ptCabano = Ingredient::create([
            'sku' => 'PT-CAB-001',
            'name' => 'Cabano Ahumado (Bolsa x500g)',
            'item_type' => 'finished_good',
            'unit' => 'unidad',
            'measurement_mode' => 'unit',
            'cost_per_unit' => 15600.00,
            'min_stock' => 50.0000,
            'is_variable_weight' => false,
            'storage_conditions' => 'Cadena de frío 0°C a 4°C',
        ]);

        $ptJamon = Ingredient::create([
            'sku' => 'PT-JAM-001',
            'name' => 'Jamón Cocido de Cerdo',
            'item_type' => 'finished_good',
            'unit' => 'kg',
            'measurement_mode' => 'weight',
            'cost_per_unit' => 21800.00,
            'min_stock' => 30.0000,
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

        $recipeChorizoAhumado = Recipe::create([
            'name' => 'Fórmula Chorizo Ahumado Parrillero x6',
            'waste_percentage' => 5.00,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 30,
            'waste_tolerance_pct' => 6.00,
            'output_ingredient_id' => $ptChorizoAhumado->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizoAhumado->id, 'ingredient_id' => $cerdo->id, 'quantity' => 0.8500, 'unit_cost' => 18500.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizoAhumado->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0800, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizoAhumado->id, 'ingredient_id' => $sal->id, 'quantity' => 0.0300, 'unit_cost' => 2200.00]);
        RecipeIngredient::create(['recipe_id' => $recipeChorizoAhumado->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

        $recipeLonganiza = Recipe::create([
            'name' => 'Fórmula Longaniza Tradicional Cárnica',
            'waste_percentage' => 4.00,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 22,
            'waste_tolerance_pct' => 5.50,
            'output_ingredient_id' => $ptLonganiza->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipeLonganiza->id, 'ingredient_id' => $cerdo->id, 'quantity' => 0.8800, 'unit_cost' => 18500.00]);
        RecipeIngredient::create(['recipe_id' => $recipeLonganiza->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0650, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipeLonganiza->id, 'ingredient_id' => $sal->id, 'quantity' => 0.0250, 'unit_cost' => 2200.00]);
        RecipeIngredient::create(['recipe_id' => $recipeLonganiza->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

        $recipeSalchichon = Recipe::create([
            'name' => 'Fórmula Salchichón Cervecero Tajable',
            'waste_percentage' => 3.50,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 35,
            'waste_tolerance_pct' => 5.00,
            'output_ingredient_id' => $ptSalchichon->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipeSalchichon->id, 'ingredient_id' => $cerdo->id, 'quantity' => 0.6500, 'unit_cost' => 18500.00]);
        RecipeIngredient::create(['recipe_id' => $recipeSalchichon->id, 'ingredient_id' => $pollo->id, 'quantity' => 0.2800, 'unit_cost' => 14800.00]);
        RecipeIngredient::create(['recipe_id' => $recipeSalchichon->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0500, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipeSalchichon->id, 'ingredient_id' => $sal->id, 'quantity' => 0.0250, 'unit_cost' => 2200.00]);
        RecipeIngredient::create(['recipe_id' => $recipeSalchichon->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

        $recipeJamon = Recipe::create([
            'name' => 'Fórmula Jamón Cocido de Cerdo',
            'waste_percentage' => 3.00,
            'base_yield_kg' => 1.0000,
            'shelf_life_days' => 28,
            'waste_tolerance_pct' => 4.50,
            'output_ingredient_id' => $ptJamon->id,
        ]);
        RecipeIngredient::create(['recipe_id' => $recipeJamon->id, 'ingredient_id' => $cerdo->id, 'quantity' => 0.9000, 'unit_cost' => 18500.00]);
        RecipeIngredient::create(['recipe_id' => $recipeJamon->id, 'ingredient_id' => $sal->id, 'quantity' => 0.0350, 'unit_cost' => 2200.00]);
        RecipeIngredient::create(['recipe_id' => $recipeJamon->id, 'ingredient_id' => $especias->id, 'quantity' => 0.0250, 'unit_cost' => 24000.00]);
        RecipeIngredient::create(['recipe_id' => $recipeJamon->id, 'ingredient_id' => $bolsaVacio->id, 'quantity' => 1.0000, 'unit_cost' => 450.00]);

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

        $batchPtChorizo2 = Batch::create([
            'ingredient_id' => $ptChorizo->id,
            'supplier_id' => null,
            'batch_code' => 'PT-CHO-261128',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTCHO-02',
            'quantity' => 60.0000,
            'initial_quantity' => 60.0000,
            'unit_cost' => 22100.00,
            'expiration_date' => $now->copy()->addDays(32),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDay(),
        ]);

        $batchPtChorizoAhumado1 = Batch::create([
            'ingredient_id' => $ptChorizoAhumado->id,
            'supplier_id' => null,
            'batch_code' => 'PT-CAH-261121',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTCAH-01',
            'quantity' => 95.0000,
            'initial_quantity' => 95.0000,
            'unit_cost' => 13800.00,
            'expiration_date' => $now->copy()->addDays(18),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        $batchPtChorizoAhumado2 = Batch::create([
            'ingredient_id' => $ptChorizoAhumado->id,
            'supplier_id' => null,
            'batch_code' => 'PT-CAH-261127',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTCAH-02',
            'quantity' => 60.0000,
            'initial_quantity' => 60.0000,
            'unit_cost' => 13800.00,
            'expiration_date' => $now->copy()->addDays(30),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDay(),
        ]);

        $batchPtLonganiza = Batch::create([
            'ingredient_id' => $ptLonganiza->id,
            'supplier_id' => null,
            'batch_code' => 'PT-LON-261122',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTLON-01',
            'quantity' => 75.0000,
            'initial_quantity' => 75.0000,
            'unit_cost' => 20400.00,
            'expiration_date' => $now->copy()->addDays(16),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        $batchPtSalchichon1 = Batch::create([
            'ingredient_id' => $ptSalchichon->id,
            'supplier_id' => null,
            'batch_code' => 'PT-SAL-261119',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTSAL-01',
            'quantity' => 55.0000,
            'initial_quantity' => 55.0000,
            'unit_cost' => 17200.00,
            'expiration_date' => $now->copy()->addDays(20),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(3),
        ]);

        $batchPtSalchichon2 = Batch::create([
            'ingredient_id' => $ptSalchichon->id,
            'supplier_id' => null,
            'batch_code' => 'PT-SAL-261126',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTSAL-02',
            'quantity' => 65.0000,
            'initial_quantity' => 65.0000,
            'unit_cost' => 17200.00,
            'expiration_date' => $now->copy()->addDays(34),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDay(),
        ]);

        $batchPtCabano = Batch::create([
            'ingredient_id' => $ptCabano->id,
            'supplier_id' => null,
            'batch_code' => 'PT-CAB-261123',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTCAB-01',
            'quantity' => 110.0000,
            'initial_quantity' => 110.0000,
            'unit_cost' => 15600.00,
            'expiration_date' => $now->copy()->addDays(40),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        $batchPtJamon = Batch::create([
            'ingredient_id' => $ptJamon->id,
            'supplier_id' => null,
            'batch_code' => 'PT-JAM-261124',
            'supplier_name' => 'Producción Interna Planta Popayán',
            'storage_zone' => 'PT-Refrigerado',
            'qr_code_hash' => 'MM-QR-PTJAM-01',
            'quantity' => 68.0000,
            'initial_quantity' => 68.0000,
            'unit_cost' => 21800.00,
            'expiration_date' => $now->copy()->addDays(26),
            'status' => 'optimal',
            'quality_status' => 'approved',
            'is_quarantined' => false,
            'received_at' => $now->copy()->subDays(2),
        ]);

        foreach ([
            $batchCerdo,
            $batchPollo,
            $batchEspecias,
            $batchAceite,
            $batchSal,
            $batchBolsa,
            $batchPtChorizo,
            $batchPtPechuga,
            $batchPtChorizo2,
            $batchPtChorizoAhumado1,
            $batchPtChorizoAhumado2,
            $batchPtLonganiza,
            $batchPtSalchichon1,
            $batchPtSalchichon2,
            $batchPtCabano,
            $batchPtJamon,
        ] as $seededBatch) {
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
