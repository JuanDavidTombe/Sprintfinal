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
