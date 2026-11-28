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
