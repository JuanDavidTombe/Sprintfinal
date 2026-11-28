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
