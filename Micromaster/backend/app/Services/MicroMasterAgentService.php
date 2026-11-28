<?php

namespace App\Services;

use App\Http\Controllers\B2bPortalController;
use App\Models\Batch;
use App\Models\CashClosure;
use App\Models\Client;
use App\Models\DeliveryIncident;
use App\Models\FloorWaste;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\ProductionOrder;
use App\Models\Recipe;
use App\Models\Route;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class MicroMasterAgentService
{
    private const COP_DECIMALS = 0;

    /**
     * Sub-Agente 1 (ComercialB2B): atiende el chat público del portal de clientes B2B.
     * Nunca inventa stock, precios ni estados y solo propone borradores de pedido.
     */
    public function handlePublicB2bChat(string $message, ?string $clientIdentifier = null, array $history = []): array
    {
        $norm = $this->normalizeText($message);
        $extractedOrderId = $this->extractOrderId($message);
        $extractedIdentifier = $clientIdentifier ? trim($clientIdentifier) : $this->extractIdentifierFromMessage($message);

        // 1. Detección de consulta de estado de pedido
        if (
            $extractedOrderId !== null
            || preg_match('/\b(estado|seguimiento|ultimo\s+pedido|ultima\s+orden|como\s+va\s+mi\s+pedido|mi\s+pedido|mis\s+pedidos|rastrear|despacho\s+de\s+mi)\b/u', $norm)
        ) {
            $statusData = $this->checkOrderStatus($extractedOrderId, $extractedIdentifier);
            $fallbackReply = $statusData['reply'];
            unset($statusData['reply']);

            [$reply, $provider] = $this->maybeRefineReplyWithLlm(
                'Asistente Comercial B2B',
                $message,
                $statusData,
                $fallbackReply,
                $history
            );

            return [
                'agent' => 'Asistente Comercial B2B',
                'provider' => $provider,
                'reply' => $reply,
                'data' => $statusData,
                'proposed_action' => null,
            ];
        }

        // 2. Detección de solicitud de cotización o armado de borrador de pedido con cantidades
        $catalog = $this->getAvailableEmbutidos();
        $parsedRequests = $this->parseOrderDraftRequests($message, collect($catalog));

        if (
            ! empty($parsedRequests)
            || preg_match('/\b(cotiza|cotizame|cotizar|presupuesto|borrador|armar\s+pedido|hacer\s+pedido|quiero\s+pedir)\b/u', $norm)
        ) {
            if (empty($parsedRequests)) {
                $fallbackReply = 'Para armar tu borrador de pedido indícame producto y cantidad, por ejemplo: "Cotízame 15 kg de Chorizo Artesanal y 10 paquetes de Chorizo Ahumado". Actualmente contamos con ' . count($catalog) . ' referencias en portafolio.';
                return [
                    'agent' => 'Asistente Comercial B2B',
                    'provider' => 'deterministic_nlu',
                    'reply' => $fallbackReply,
                    'data' => [
                        'intent' => 'catalog_availability',
                        'products' => $catalog,
                    ],
                    'proposed_action' => null,
                ];
            }

            $draft = $this->buildOrderDraft($parsedRequests, $extractedIdentifier);
            $fallbackReply = $draft['reply'];
            unset($draft['reply']);

            [$reply, $provider] = $this->maybeRefineReplyWithLlm(
                'Asistente Comercial B2B',
                $message,
                $draft,
                $fallbackReply,
                $history
            );

            return [
                'agent' => 'Asistente Comercial B2B',
                'provider' => $provider,
                'reply' => $reply,
                'data' => $draft['data'],
                'proposed_action' => $draft['proposed_action'],
            ];
        }

        // 3. Consulta de disponibilidad y precios de embutidos
        $searchTerm = $this->extractProductSearchKeyword($norm);
        $filtered = $searchTerm !== null ? $this->getAvailableEmbutidos($searchTerm) : $catalog;
        if (empty($filtered) && $searchTerm !== null) {
            $filtered = $catalog;
        }

        $inStockCount = collect($filtered)->filter(fn ($p) => $p['available_stock'] > 0)->count();
        $lines = array_map(function ($p) {
            $qtyTxt = $this->formatQuantityText($p['available_stock'], $p['measurement_mode'], $p['unit']);
            $priceTxt = $this->formatCop($p['unit_price']);
            return "• {$p['name']} ({$p['sku']}): {$qtyTxt} disponibles a {$priceTxt}/{$p['unit']}";
        }, array_slice($filtered, 0, 8));

        $fallbackReply = count($filtered) > 0
            ? "Disponibilidad real hoy en planta Popayán ({$inStockCount} referencia(s) con inventario apto):\n" . implode("\n", $lines) . "\n\nSi deseas cotizar un pedido, escríbeme las cantidades y productos (ej. \"15 kg de Chorizo Artesanal y 10 paquetes de Chorizo Ahumado\")."
            : 'En este momento no hay productos terminados registrados en el catálogo B2B.';

        $payloadData = [
            'intent' => 'catalog_availability',
            'total_products' => count($filtered),
            'in_stock_count' => $inStockCount,
            'products' => $filtered,
        ];

        [$reply, $provider] = $this->maybeRefineReplyWithLlm(
            'Asistente Comercial B2B',
            $message,
            $payloadData,
            $fallbackReply,
            $history
        );

        return [
            'agent' => 'Asistente Comercial B2B',
            'provider' => $provider,
            'reply' => $reply,
            'data' => $payloadData,
            'proposed_action' => null,
        ];
    }

    /**
     * Orquestador interno: enruta la consulta entre PlantaInventarioFefo, LogisticaFinanzas y ComercialB2B
     * respetando estrictamente los permisos RBAC del rol autenticado.
     */
    public function handleInternalCopilotChat(User $user, string $message, ?string $contextModule = null, array $history = []): array
    {
        $role = (string) $user->role;
        $norm = $this->normalizeText($message);
        $roleScope = $this->describeRoleScope($role);

        // Detección de intención del Orquestador
        $intent = $this->classifyInternalIntent($norm, $contextModule);

        // Validación RBAC estricta antes de consultar datos sensibles
        if (! $this->roleAllowsIntent($role, $intent)) {
            return [
                'agent' => 'Orquestador General',
                'sub_agent_id' => 'orchestrator',
                'provider' => 'deterministic_nlu',
                'reply' => "Tu rol actual ({$user->role_label}) no tiene acceso a esa operación. Puedes consultar: {$roleScope}.",
                'insights' => [
                    'kpis' => [],
                    'table' => null,
                    'links' => $this->defaultLinksForRole($role),
                ],
                'proposed_action' => null,
                'role_scope' => $roleScope,
            ];
        }

        $result = match ($intent) {
            'fefo_risk' => $this->runFefoRiskAgent($message),
            'production_scale' => $this->runProductionScaleAgent($message),
            'waste_report' => $this->runWasteReportAgent(),
            'stock_summary' => $this->runStockSummaryAgent(),
            'zone_consolidate' => $this->runZoneConsolidationAgent($user),
            'cash_bank' => $this->runCashAndBankAgent(),
            'routes_deliveries' => $this->runRoutesAndDeliveriesAgent(),
            'b2b_catalog' => $this->runInternalCatalogSummaryAgent(),
            default => $this->runExecutiveOverviewAgent($user),
        };

        [$reply, $provider] = $this->maybeRefineReplyWithLlm(
            $result['agent'],
            $message,
            [
                'sub_agent' => $result['agent'],
                'role' => $role,
                'insights' => $result['insights'],
                'proposed_action' => $result['proposed_action'] ?? null,
            ],
            $result['fallback_reply'],
            $history
        );

        return [
            'agent' => $result['agent'],
            'sub_agent_id' => $result['sub_agent_id'],
            'provider' => $provider,
            'reply' => $reply,
            'insights' => $result['insights'],
            'proposed_action' => $result['proposed_action'] ?? null,
            'role_scope' => $roleScope,
        ];
    }

    // =========================================================================
    // SUB-AGENTE 1: ComercialB2B (Herramientas Eloquent reales)
    // =========================================================================

    public function getAvailableEmbutidos(?string $search = null): array
    {
        $today = now()->toDateString();

        $query = Ingredient::where('item_type', 'finished_good')->orderBy('sku');
        $items = $query->get();

        if ($search !== null && trim($search) !== '') {
            $needle = $this->normalizeText($search);
            $items = $items->filter(function (Ingredient $item) use ($needle) {
                return str_contains($this->normalizeText($item->name), $needle)
                    || str_contains($this->normalizeText($item->sku), $needle);
            })->values();
        }

        $batchesByIngredient = Batch::whereIn('ingredient_id', $items->pluck('id'))
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->get()
            ->groupBy('ingredient_id');

        return $items->map(function (Ingredient $item) use ($batchesByIngredient) {
            $batches = $batchesByIngredient->get($item->id, collect());
            $nearest = $batches->first();

            return [
                'id' => $item->id,
                'sku' => $item->sku,
                'name' => $item->name,
                'category' => B2bPortalController::resolveCategoryForIngredient($item),
                'unit' => $item->unit,
                'measurement_mode' => $item->measurement_mode,
                'unit_price' => B2bPortalController::resolveUnitPriceForIngredient($item),
                'available_stock' => round((float) $batches->sum('quantity'), 4),
                'batch_count' => $batches->count(),
                'nearest_expiration' => $nearest?->expiration_date?->toDateString(),
            ];
        })->values()->all();
    }

    public function checkOrderStatus(?int $orderId = null, ?string $identifier = null): array
    {
        if ($orderId !== null) {
            $order = Order::with(['client', 'route', 'driver:id,name,phone', 'items.ingredient'])
                ->find($orderId);

            if (! $order) {
                return [
                    'intent' => 'order_status',
                    'found' => false,
                    'orders' => [],
                    'reply' => "No encontré ningún pedido con el número #PED-{$orderId}. Verifica el consecutivo o ingresa tu NIT/WhatsApp en la barra superior.",
                ];
            }

            if ($identifier !== null && trim($identifier) !== '') {
                $client = $this->findActiveClient($identifier);
                if ($client && (int) $order->client_id !== (int) $client->id) {
                    return [
                        'intent' => 'order_status',
                        'found' => false,
                        'orders' => [],
                        'reply' => "El pedido #PED-{$orderId} no corresponde al cliente consultado ({$client->business_name}).",
                    ];
                }
            }

            $mapped = $this->formatOrderStatusSummary($order);
            return [
                'intent' => 'order_status',
                'found' => true,
                'orders' => [$mapped],
                'reply' => $this->buildOrderStatusText([$mapped], $order->client?->business_name ?? $order->client_name),
            ];
        }

        if ($identifier === null || trim($identifier) === '') {
            return [
                'intent' => 'order_status',
                'found' => false,
                'requires_identifier' => true,
                'orders' => [],
                'reply' => 'Para consultar el estado de tu último pedido, ingresa tu NIT o número de WhatsApp en la barra superior ("Identificación de Cliente") o escríbeme el número #PED-X.',
            ];
        }

        $client = $this->findActiveClient($identifier);
        if (! $client) {
            return [
                'intent' => 'order_status',
                'found' => false,
                'orders' => [],
                'reply' => "No encontré un cliente activo con el identificador «{$identifier}». Verifica tu NIT o WhatsApp.",
            ];
        }

        $orders = Order::with(['client', 'route', 'driver:id,name,phone', 'items.ingredient'])
            ->where('client_id', $client->id)
            ->orderByDesc('id')
            ->limit(3)
            ->get();

        if ($orders->isEmpty()) {
            return [
                'intent' => 'order_status',
                'found' => true,
                'client_name' => $client->business_name,
                'orders' => [],
                'reply' => "El cliente {$client->business_name} está activo en MicroMaster (Zona {$client->delivery_zone}), pero aún no registra pedidos.",
            ];
        }

        $mapped = $orders->map(fn (Order $o) => $this->formatOrderStatusSummary($o))->values()->all();

        return [
            'intent' => 'order_status',
            'found' => true,
            'client_name' => $client->business_name,
            'orders' => $mapped,
            'reply' => $this->buildOrderStatusText($mapped, $client->business_name),
        ];
    }

    public function buildOrderDraft(array $requestedItems, ?string $clientIdentifier = null): array
    {
        $today = now()->toDateString();
        $consolidated = [];

        foreach ($requestedItems as $req) {
            $ingId = (int) ($req['ingredient_id'] ?? 0);
            $qty = (float) ($req['quantity'] ?? 0);
            if ($ingId <= 0 || $qty <= 0) {
                continue;
            }
            $consolidated[$ingId] = round(($consolidated[$ingId] ?? 0.0) + $qty, 4);
        }

        $ingredients = Ingredient::whereIn('id', array_keys($consolidated))
            ->where('item_type', 'finished_good')
            ->get()
            ->keyBy('id');

        $draftItems = [];
        $shortages = [];
        $totalAmount = 0.0;

        foreach ($consolidated as $ingId => $requestedQty) {
            /** @var Ingredient|null $ing */
            $ing = $ingredients->get($ingId);
            if (! $ing) {
                continue;
            }

            if ($ing->measurement_mode === 'unit') {
                $requestedQty = max(1, (int) round($requestedQty));
            }

            $available = (float) Batch::where('ingredient_id', $ingId)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->where('quantity', '>', 0)
                ->sum('quantity');
            $available = round($available, 4);

            $unitPrice = B2bPortalController::resolveUnitPriceForIngredient($ing);
            $effectiveQty = $available > 0 ? min($requestedQty, $available) : 0.0;

            if ($ing->measurement_mode === 'unit') {
                $effectiveQty = (int) floor($effectiveQty);
            } else {
                $effectiveQty = round($effectiveQty, 4);
            }

            if ($requestedQty > $available + 0.00001) {
                $shortages[] = [
                    'ingredient_id' => $ing->id,
                    'sku' => $ing->sku,
                    'name' => $ing->name,
                    'unit' => $ing->unit,
                    'requested' => $requestedQty,
                    'available' => $available,
                ];
            }

            if ($effectiveQty > 0) {
                $subtotal = round($effectiveQty * $unitPrice, 2);
                $totalAmount = round($totalAmount + $subtotal, 2);

                $draftItems[] = [
                    'ingredient_id' => $ing->id,
                    'sku' => $ing->sku,
                    'name' => $ing->name,
                    'category' => B2bPortalController::resolveCategoryForIngredient($ing),
                    'unit' => $ing->unit,
                    'measurement_mode' => $ing->measurement_mode,
                    'quantity' => $effectiveQty,
                    'requested_quantity' => $requestedQty,
                    'available_stock' => $available,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                    'adjusted_to_stock' => $effectiveQty < $requestedQty,
                ];
            }
        }

        $clientData = null;
        if ($clientIdentifier !== null && trim($clientIdentifier) !== '') {
            $client = $this->findActiveClient($clientIdentifier);
            if ($client) {
                $usedCredit = $this->calculateUsedCredit($client->id);
                $creditLimit = round((float) $client->credit_limit, 2);
                $clientData = [
                    'id' => $client->id,
                    'business_name' => $client->business_name,
                    'tax_id' => $client->tax_id,
                    'delivery_zone' => $client->delivery_zone,
                    'address' => $client->address,
                    'phone_whatsapp' => $client->phone_whatsapp,
                    'email' => $client->email,
                    'credit_limit' => $creditLimit,
                    'credit_days' => (int) $client->credit_days,
                    'used_credit' => $usedCredit,
                    'available_credit' => max(0.0, round($creditLimit - $usedCredit, 2)),
                ];
            }
        }

        if (empty($draftItems)) {
            $msg = ! empty($shortages)
                ? 'Actualmente no hay stock apto suficiente para los productos solicitados.'
                : 'No pude identificar productos válidos del catálogo para armar el borrador.';

            return [
                'reply' => $msg,
                'data' => [
                    'intent' => 'order_draft',
                    'shortages' => $shortages,
                ],
                'proposed_action' => null,
            ];
        }

        $lines = array_map(function ($it) {
            $qtyTxt = $this->formatQuantityText($it['quantity'], $it['measurement_mode'], $it['unit']);
            $note = $it['adjusted_to_stock'] ? ' (ajustado al disponible apto)' : '';
            return "• {$qtyTxt} de {$it['name']} ({$this->formatCop($it['unit_price'])}/{$it['unit']}) = {$this->formatCop($it['subtotal'])}{$note}";
        }, $draftItems);

        $replyText = "Borrador validado con inventario FEFO real de planta:\n" . implode("\n", $lines) . "\nTotal estimado: {$this->formatCop($totalAmount)}.";
        if (! empty($shortages)) {
            $shortNotes = array_map(
                fn ($s) => "{$s['name']}: solicitado {$s['requested']} {$s['unit']}, disponible {$s['available']} {$s['unit']}",
                $shortages
            );
            $replyText .= "\nNota de disponibilidad: " . implode('; ', $shortNotes) . '.';
        }
        $replyText .= "\nPulsa \"Cargar Borrador al Carrito\" para revisar tu entrega y confirmar el pedido.";

        $payload = [
            'items' => $draftItems,
            'total_amount' => $totalAmount,
            'client' => $clientData,
            'shortages' => $shortages,
        ];

        return [
            'reply' => $replyText,
            'data' => array_merge(['intent' => 'order_draft'], $payload),
            'proposed_action' => [
                'type' => 'CREATE_B2B_ORDER_DRAFT',
                'label' => 'Cargar Borrador al Carrito',
                'payload' => $payload,
            ],
        ];
    }

    // =========================================================================
    // SUB-AGENTE 2: PlantaInventarioFefo
    // =========================================================================

    public function getFefoRiskList(int $days = 7): array
    {
        $today = now()->startOfDay();
        $horizon = now()->addDays($days)->endOfDay();

        $batches = Batch::with('ingredient')
            ->where('quantity', '>', 0)
            ->where(function ($q) use ($horizon) {
                $q->where('is_quarantined', true)
                    ->orWhere('expiration_date', '<=', $horizon);
            })
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        $rows = $batches->map(function (Batch $b) use ($today) {
            $expDate = $b->expiration_date;
            $daysLeft = $expDate ? (int) $today->diffInDays($expDate->copy()->startOfDay(), false) : 0;

            if ($b->is_quarantined) {
                $riskLabel = 'Cuarentena';
                $action = 'Retener / Evaluar calidad';
            } elseif ($daysLeft < 0) {
                $riskLabel = 'Vencido';
                $action = 'Bloqueo y disposición final';
            } elseif ($daysLeft <= 3) {
                $riskLabel = "Crítico ({$daysLeft}d)";
                $action = 'Priorizar despacho / tanda hoy';
            } else {
                $riskLabel = "Preventivo ({$daysLeft}d)";
                $action = 'Priorizar rotación FEFO';
            }

            $qty = round((float) $b->quantity, 4);
            $value = round($qty * (float) $b->unit_cost, 2);

            return [
                'batch_id' => $b->id,
                'batch_code' => $b->batch_code,
                'ingredient_name' => $b->ingredient?->name ?? "Insumo #{$b->ingredient_id}",
                'sku' => $b->ingredient?->sku,
                'unit' => $b->ingredient?->unit ?? 'unid',
                'storage_zone' => $b->storage_zone ?: 'Sin zona',
                'quantity' => $qty,
                'expiration_date' => $expDate?->toDateString(),
                'days_left' => $daysLeft,
                'risk_label' => $riskLabel,
                'action' => $action,
                'value_cop' => $value,
                'is_quarantined' => (bool) $b->is_quarantined,
            ];
        })->values()->all();

        $expiredCount = collect($rows)->where('days_left', '<', 0)->where('is_quarantined', false)->count();
        $quarantinedCount = collect($rows)->where('is_quarantined', true)->count();
        $expiringCount = count($rows) - $expiredCount - $quarantinedCount;
        $totalValueRisk = round((float) collect($rows)->sum('value_cop'), 2);

        return [
            'days_window' => $days,
            'total_batches' => count($rows),
            'expired_count' => $expiredCount,
            'quarantined_count' => $quarantinedCount,
            'expiring_soon_count' => $expiringCount,
            'value_at_risk' => $totalValueRisk,
            'batches' => $rows,
        ];
    }

    public function getStockSummary(): array
    {
        $today = now()->toDateString();

        $allPositive = Batch::with('ingredient')->where('quantity', '>', 0)->get();

        $aptValue = 0.0;
        $quarantineValue = 0.0;
        $expiredValue = 0.0;
        $aptByIngredient = [];

        foreach ($allPositive as $batch) {
            $val = round((float) $batch->quantity * (float) $batch->unit_cost, 2);
            $expStr = $batch->expiration_date?->toDateString();

            if ($batch->is_quarantined) {
                $quarantineValue += $val;
            } elseif ($expStr !== null && $expStr < $today) {
                $expiredValue += $val;
            } else {
                $aptValue += $val;
                $aptByIngredient[$batch->ingredient_id] = ($aptByIngredient[$batch->ingredient_id] ?? 0.0) + (float) $batch->quantity;
            }
        }

        $lowStockItems = Ingredient::orderBy('name')->get()->map(function (Ingredient $ing) use ($aptByIngredient) {
            $avail = round((float) ($aptByIngredient[$ing->id] ?? 0.0), 4);
            $min = round((float) $ing->min_stock, 4);

            return [
                'id' => $ing->id,
                'sku' => $ing->sku,
                'name' => $ing->name,
                'item_type' => $ing->item_type,
                'unit' => $ing->unit,
                'available' => $avail,
                'min_stock' => $min,
                'deficit' => round(max(0.0, $min - $avail), 4),
            ];
        })->filter(fn ($row) => $row['available'] <= $row['min_stock'])->values()->all();

        return [
            'apt_value' => round($aptValue, 2),
            'quarantine_value' => round($quarantineValue, 2),
            'expired_value' => round($expiredValue, 2),
            'active_batches_count' => $allPositive->count(),
            'low_stock_count' => count($lowStockItems),
            'low_stock_items' => $lowStockItems,
        ];
    }

    public function calculateProductionPlan(?string $recipeQuery, float $targetKg = 50.0): array
    {
        $recipes = Recipe::with(['ingredients', 'outputIngredient'])->orderBy('id')->get();
        if ($recipes->isEmpty()) {
            return [
                'found' => false,
                'message' => 'No hay recetas BOM configuradas en la base de datos.',
            ];
        }

        $selected = null;
        if ($recipeQuery !== null && trim($recipeQuery) !== '') {
            $selected = $this->matchBestRecipe($recipeQuery, $recipes);
        }
        if (! $selected) {
            $selected = $recipes->first();
        }

        $today = now()->toDateString();
        $target = max(0.1, round($targetKg, 4));
        $baseYield = (float) $selected->base_yield_kg > 0
            ? (float) $selected->base_yield_kg
            : max((float) $selected->ingredients->sum('pivot.quantity'), 0.001);

        $scaleFactor = $target / $baseYield;
        $wasteFactor = 1 + ((float) $selected->waste_percentage / 100);
        $baseTotalCost = 0.0;

        $lines = $selected->ingredients->map(function (Ingredient $ing) use ($scaleFactor, $wasteFactor, $today, &$baseTotalCost) {
            $pivotQty = (float) $ing->pivot->quantity;
            $fromUnit = (string) ($ing->pivot->unit ?: $ing->unit);
            $baseUnit = (string) $ing->unit;

            try {
                $baseQty = UnitConversionService::convert($pivotQty, $fromUnit, $baseUnit);
            } catch (ValidationException $e) {
                $baseQty = $pivotQty;
            }

            $unitCost = (float) ($ing->pivot->unit_cost ?: $ing->cost_per_unit);
            $baseTotalCost += ($baseQty * $unitCost);

            $requiredNet = round($baseQty * $scaleFactor, 4);
            $requiredWithWaste = round($requiredNet * $wasteFactor, 4);
            $lineCost = round($requiredWithWaste * $unitCost, 2);

            $available = round((float) Batch::where('ingredient_id', $ing->id)
                ->where('is_quarantined', false)
                ->whereDate('expiration_date', '>=', $today)
                ->where('quantity', '>', 0)
                ->sum('quantity'), 4);

            $hasStock = $available + 0.00001 >= $requiredWithWaste;

            return [
                'ingredient_id' => $ing->id,
                'sku' => $ing->sku,
                'name' => $ing->name,
                'unit' => $baseUnit,
                'required_net' => $requiredNet,
                'required_with_waste' => $requiredWithWaste,
                'available_stock' => $available,
                'shortage' => round(max(0.0, $requiredWithWaste - $available), 4),
                'has_stock' => $hasStock,
                'unit_cost' => round($unitCost, 2),
                'estimated_cost' => $lineCost,
            ];
        })->values()->all();

        $baseScaled = $baseTotalCost * $scaleFactor;
        $wasteCost = round($baseScaled * ((float) $selected->waste_percentage / 100), 2);
        $totalCost = round($baseScaled + $wasteCost, 2);
        $costPerKg = round($totalCost / $target, 2);
        $missing = collect($lines)->where('has_stock', false)->values()->all();

        return [
            'found' => true,
            'recipe_id' => $selected->id,
            'recipe_name' => $selected->name,
            'output_name' => $selected->outputIngredient?->name,
            'output_sku' => $selected->outputIngredient?->sku,
            'target_kg' => $target,
            'waste_percentage' => round((float) $selected->waste_percentage, 2),
            'waste_cost' => $wasteCost,
            'total_cost' => $totalCost,
            'cost_per_kg' => $costPerKg,
            'has_sufficient_stock' => empty($missing),
            'missing_count' => count($missing),
            'ingredients' => $lines,
        ];
    }

    public function getWasteAndProductionReport(): array
    {
        $completedOrders = ProductionOrder::with('recipe')
            ->where('status', 'completed')
            ->orderByDesc('completed_at')
            ->limit(10)
            ->get();

        $floorWastes = FloorWaste::with(['ingredient', 'user:id,name'])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        $physicalWasteKg = round((float) $completedOrders->sum('physical_waste_kg'), 4);
        $invisibleWasteKg = round((float) $completedOrders->sum('invisible_waste_kg'), 4);
        $theoreticalSum = round((float) $completedOrders->sum('theoretical_cost'), 2);
        $realSum = round((float) $completedOrders->sum('real_cost'), 2);
        $floorWasteQty = round((float) $floorWastes->sum('quantity'), 4);
        $floorWasteCost = round((float) $floorWastes->sum('total_cost'), 2);

        $rows = [];
        foreach ($completedOrders as $po) {
            $rows[] = [
                'source' => 'Tanda WIP',
                'code' => $po->order_code,
                'detail' => $po->recipe?->name ?? "Receta #{$po->recipe_id}",
                'waste_qty' => round((float) $po->physical_waste_kg + (float) $po->invisible_waste_kg, 3),
                'unit' => 'kg',
                'impact_cop' => round((float) $po->real_cost - (float) $po->theoretical_cost, 2),
                'date' => $po->completed_at?->format('Y-m-d') ?? $po->created_at?->format('Y-m-d'),
            ];
        }
        foreach ($floorWastes as $fw) {
            $rows[] = [
                'source' => 'Merma Planta',
                'code' => $fw->ingredient?->sku ?? 'PISO',
                'detail' => ($fw->ingredient?->name ?? 'Insumo') . ($fw->reason ? " ({$fw->reason})" : ''),
                'waste_qty' => round((float) $fw->quantity, 3),
                'unit' => $fw->unit ?: ($fw->ingredient?->unit ?? 'kg'),
                'impact_cop' => round((float) $fw->total_cost, 2),
                'date' => $fw->created_at?->format('Y-m-d'),
            ];
        }

        return [
            'completed_batches_count' => $completedOrders->count(),
            'physical_waste_kg' => $physicalWasteKg,
            'invisible_waste_kg' => $invisibleWasteKg,
            'cost_variance_cop' => round($realSum - $theoreticalSum, 2),
            'floor_wastes_count' => $floorWastes->count(),
            'floor_waste_qty' => $floorWasteQty,
            'floor_waste_cost' => $floorWasteCost,
            'records' => array_slice($rows, 0, 10),
        ];
    }

    // =========================================================================
    // SUB-AGENTE 3: LogisticaFinanzas
    // =========================================================================

    public function getRoutesAndDeliveriesSummary(): array
    {
        $today = now()->toDateString();

        $routes = Route::with(['driver:id,name,phone,vehicle', 'orders:id,route_id,status,amount'])
            ->where(function ($q) use ($today) {
                $q->whereDate('scheduled_date', $today)
                    ->orWhereIn('status', [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS]);
            })
            ->orderByDesc('id')
            ->get()
            ->unique('id')
            ->values();

        $routeRows = $routes->map(function (Route $r) {
            $totalStops = $r->orders->count();
            $deliveredStops = $r->orders->where('status', 'delivered')->count();
            $statusEs = match ($r->status) {
                Route::STATUS_IN_PROGRESS => 'En curso',
                Route::STATUS_COMPLETED => 'Completada',
                default => 'Pendiente',
            };

            return [
                'id' => $r->id,
                'route_code' => $r->route_code,
                'delivery_zone' => $r->delivery_zone ?: 'Centro',
                'driver_name' => $r->driver?->name ?? 'Sin conductor',
                'status' => $r->status,
                'status_label' => $statusEs,
                'delivered_stops' => $deliveredStops,
                'total_stops' => $totalStops,
                'amount' => round((float) $r->orders->where('status', '!=', 'cancelled')->sum('amount'), 2),
            ];
        })->all();

        $openIncidents = DeliveryIncident::with(['route:id,route_code,delivery_zone', 'order:id,client_name', 'driver:id,name'])
            ->where('status', DeliveryIncident::STATUS_OPEN)
            ->orderByRaw("CASE WHEN type = 'SOS_ALERT' THEN 0 ELSE 1 END")
            ->orderByDesc('reported_at')
            ->get();

        $sosCount = $openIncidents->where('type', DeliveryIncident::TYPE_SOS_ALERT)->count();
        $unassignedPendingCount = Order::where('status', 'pending')->whereNull('route_id')->count();

        return [
            'routes_count' => count($routeRows),
            'active_routes_count' => $routes->where('status', Route::STATUS_IN_PROGRESS)->count(),
            'pending_routes_count' => $routes->where('status', Route::STATUS_PENDING)->count(),
            'completed_routes_count' => $routes->where('status', Route::STATUS_COMPLETED)->count(),
            'unassigned_pending_orders' => $unassignedPendingCount,
            'open_incidents_count' => $openIncidents->count(),
            'sos_alerts_count' => $sosCount,
            'routes' => $routeRows,
            'open_incidents' => $openIncidents->map(fn (DeliveryIncident $inc) => [
                'id' => $inc->id,
                'type_label' => $inc->type_label,
                'route_code' => $inc->route?->route_code,
                'driver_name' => $inc->driver?->name,
                'client_name' => $inc->order?->client_name,
                'description' => $inc->description,
            ])->values()->all(),
        ];
    }

    public function getCashAndBankSummary(): array
    {
        $closedRouteIds = CashClosure::whereNotNull('route_id')->pluck('route_id')->all();

        $pendingOrders = Order::with(['driver:id,name', 'route:id,route_code,delivery_zone'])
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

        $pendingGroups = $pendingOrders->groupBy(fn (Order $o) => $o->driver_id . ':' . ($o->route_id ?? 'direct'))
            ->map(function (Collection $group) {
                $first = $group->first();
                return [
                    'driver_name' => $first->driver?->name ?? "Conductor #{$first->driver_id}",
                    'route_code' => $first->route?->route_code ?? 'SIN RUTA',
                    'delivery_zone' => $first->route?->delivery_zone ?? ($first->delivery_zone ?? 'Centro'),
                    'expected_cash' => round((float) $group->where('payment_method', 'cash')->sum('amount'), 2),
                    'digital_total' => round((float) $group->whereIn('payment_method', ['qr', 'transfer'])->sum('amount'), 2),
                    'credit_total' => round((float) $group->where('payment_method', 'credit')->sum('amount'), 2),
                    'orders_count' => $group->count(),
                ];
            })
            ->values()
            ->all();

        $unreconciledBankQuery = Order::whereIn('payment_method', ['qr', 'transfer'])
            ->where('status', '!=', 'cancelled')
            ->where('is_bank_reconciled', false);

        $unreconciledCount = (clone $unreconciledBankQuery)->count();
        $unreconciledAmount = round((float) (clone $unreconciledBankQuery)->sum('amount'), 2);

        $recentClosures = CashClosure::with(['driver:id,name', 'route:id,route_code'])
            ->orderByDesc('closed_at')
            ->limit(5)
            ->get()
            ->map(fn (CashClosure $c) => [
                'id' => $c->id,
                'driver_name' => $c->driver?->name ?? "Conductor #{$c->driver_id}",
                'route_code' => $c->route?->route_code ?? 'SIN RUTA',
                'counted_cash' => round((float) $c->counted_cash, 2),
                'difference' => round((float) $c->difference, 2),
                'closed_at' => $c->closed_at?->format('Y-m-d H:i'),
            ])
            ->all();

        return [
            'pending_cash_total' => round((float) collect($pendingGroups)->sum('expected_cash'), 2),
            'pending_groups_count' => count($pendingGroups),
            'pending_groups' => $pendingGroups,
            'unreconciled_transfers_count' => $unreconciledCount,
            'unreconciled_transfers_amount' => $unreconciledAmount,
            'recent_closures' => $recentClosures,
        ];
    }

    public function proposeZoneConsolidation(User $user): array
    {
        $pending = Order::with('client:id,business_name')
            ->where('status', 'pending')
            ->whereNull('route_id')
            ->orderBy('id')
            ->get();

        if ($pending->isEmpty()) {
            return [
                'pending_count' => 0,
                'zones' => [],
                'proposed_action' => null,
            ];
        }

        $openRoutes = Route::with('driver:id,name')
            ->whereIn('status', [Route::STATUS_PENDING, Route::STATUS_IN_PROGRESS])
            ->orderByDesc('id')
            ->get();

        $byZone = $pending->groupBy(fn (Order $o) => $o->delivery_zone ?: 'Centro');

        $zoneSummaries = $byZone->map(function (Collection $zoneOrders, string $zone) use ($openRoutes) {
            $route = $openRoutes->firstWhere('delivery_zone', $zone);
            return [
                'zone' => $zone,
                'orders_count' => $zoneOrders->count(),
                'total_amount' => round((float) $zoneOrders->sum('amount'), 2),
                'order_ids' => $zoneOrders->pluck('id')->values()->all(),
                'order_codes' => $zoneOrders->map(fn ($o) => 'PED-' . $o->id)->values()->all(),
                'route_id' => $route?->id,
                'route_code' => $route?->route_code,
                'driver_name' => $route?->driver?->name,
            ];
        })->sortByDesc('orders_count')->values();

        // Priorizar zona que tenga ruta abierta coincidente, o la de mayor volumen
        $best = $zoneSummaries->first(fn ($z) => ! empty($z['route_id'])) ?? $zoneSummaries->first();
        $canWriteOrders = $user->hasModuleAccess('orders_delivery') && $user->hasPermission('update');
        $canExecute = $canWriteOrders && ! empty($best['route_id']);

        $proposedAction = [
            'type' => 'CONSOLIDATE_ZONE_ORDERS',
            'title' => "Consolidar {$best['orders_count']} pedido(s) pendientes en Zona {$best['zone']}",
            'description' => ! empty($best['route_id'])
                ? "Pedidos " . implode(', ', array_map(fn ($c) => "#{$c}", $best['order_codes'])) . " listos para asignar a la ruta abierta {$best['route_code']} ({$best['driver_name']}) por {$this->formatCop($best['total_amount'])}."
                : "Hay {$best['orders_count']} pedido(s) en Zona {$best['zone']} por {$this->formatCop($best['total_amount'])}, pero aún no hay una ruta abierta en esa zona.",
            'can_execute' => $canExecute,
            'label' => $canExecute
                ? "Confirmar asignación a {$best['route_code']}"
                : (! $canWriteOrders ? 'Ver en Pedidos B2B' : 'Crear ruta en Despachos'),
            'fallback_route' => empty($best['route_id']) ? '/delivery' : '/orders',
            'payload' => $best,
        ];

        return [
            'pending_count' => $pending->count(),
            'zones' => $zoneSummaries->all(),
            'proposed_action' => $proposedAction,
        ];
    }

    // =========================================================================
    // EJECUTORES DE CADA INTENCIÓN INTERNA (COPILOTO MULTI-AGENTE)
    // =========================================================================

    private function runFefoRiskAgent(string $message): array
    {
        $days = 7;
        if (preg_match('/(\d{1,3})\s*(dias?|días?)/iu', $message, $m)) {
            $days = max(1, min(90, (int) $m[1]));
        }

        $data = $this->getFefoRiskList($days);
        $tableRows = array_map(fn ($b) => [
            $b['batch_code'],
            $b['ingredient_name'],
            $this->formatQuantityText($b['quantity'], 'weight', $b['unit']),
            $b['expiration_date'] ?? '—',
            $b['risk_label'],
            $this->formatCop($b['value_cop']),
        ], array_slice($data['batches'], 0, 8));

        $fallbackReply = $data['total_batches'] > 0
            ? "Detecté {$data['total_batches']} lote(s) en seguimiento FEFO (ventana {$days} días / cuarentena): {$data['expiring_soon_count']} próximo(s) a vencer, {$data['expired_count']} vencido(s) y {$data['quarantined_count']} en cuarentena, con un valor expuesto de {$this->formatCop($data['value_at_risk'])}. Revisa la tabla prioritaria para rotación o bloqueo."
            : "Excelente estado sanitario: no hay lotes vencidos, en cuarentena ni próximos a vencer en los próximos {$days} días.";

        return [
            'agent' => 'Planta & FEFO',
            'sub_agent_id' => 'planta_fefo',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Lotes en riesgo', 'value' => (string) $data['total_batches']],
                    ['label' => 'Por vencer (≤' . $days . 'd)', 'value' => (string) $data['expiring_soon_count']],
                    ['label' => 'Cuarentena / Venc.', 'value' => (string) ($data['quarantined_count'] + $data['expired_count'])],
                    ['label' => 'Capital expuesto', 'value' => $this->formatCop($data['value_at_risk'])],
                ],
                'table' => ! empty($tableRows) ? [
                    'title' => "Matriz de Lotes Prioritarios (≤ {$days} días o cuarentena)",
                    'headers' => ['Lote', 'Insumo / Producto', 'Saldo', 'Vencimiento', 'Estado FEFO', 'Valor'],
                    'rows' => $tableRows,
                ] : null,
                'links' => [
                    ['label' => 'Control de Stock & Lotes', 'to' => '/stock'],
                    ['label' => 'Matriz de Alertas FEFO', 'to' => '/stock/alertas'],
                ],
            ],
        ];
    }

    private function runProductionScaleAgent(string $message): array
    {
        $targetKg = 50.0;
        if (preg_match('/(\d+(?:[.,]\d+)?)\s*(kg|kilos?|kilogramos?|unidades?|paquetes?)?/iu', $message, $m)) {
            $num = (float) str_replace(',', '.', $m[1]);
            if ($num > 0) {
                $targetKg = $num;
            }
        }

        $recipeQuery = $this->cleanRecipeSearchQuery($message);
        $plan = $this->calculateProductionPlan($recipeQuery, $targetKg);

        if (! ($plan['found'] ?? false)) {
            return [
                'agent' => 'Planta & FEFO',
                'sub_agent_id' => 'planta_fefo',
                'fallback_reply' => $plan['message'] ?? 'No encontré recetas BOM configuradas.',
                'proposed_action' => null,
                'insights' => [
                    'kpis' => [],
                    'table' => null,
                    'links' => [['label' => 'Ir a Recetas BOM', 'to' => '/cost/recetas']],
                ],
            ];
        }

        $tableRows = array_map(fn ($ing) => [
            $ing['name'],
            $this->formatQuantityText($ing['required_with_waste'], 'weight', $ing['unit']),
            $this->formatQuantityText($ing['available_stock'], 'weight', $ing['unit']),
            $ing['has_stock'] ? 'Suficiente' : 'Faltante (' . $ing['shortage'] . ' ' . $ing['unit'] . ')',
            $this->formatCop($ing['estimated_cost']),
        ], $plan['ingredients']);

        $stockMsg = $plan['has_sufficient_stock']
            ? 'Todos los insumos cuentan con saldo apto suficiente en cava/bodega.'
            : "Atención: hay {$plan['missing_count']} insumo(s) con déficit respecto al volumen calculado.";

        $fallbackReply = "Cálculo BOM para {$plan['target_kg']} kg de «{$plan['recipe_name']}» (incluyendo {$plan['waste_percentage']}% de merma estándar): costo teórico proyectado de {$this->formatCop($plan['total_cost'])} ({$this->formatCop($plan['cost_per_kg'])}/kg). {$stockMsg}";

        return [
            'agent' => 'Planta & FEFO',
            'sub_agent_id' => 'planta_fefo',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Meta de tanda', 'value' => $this->formatQuantityText($plan['target_kg'], 'weight', 'kg')],
                    ['label' => 'Costo teórico total', 'value' => $this->formatCop($plan['total_cost'])],
                    ['label' => 'Costo por kg', 'value' => $this->formatCop($plan['cost_per_kg'])],
                    ['label' => 'Abastecimiento FEFO', 'value' => $plan['has_sufficient_stock'] ? '100% apto' : "{$plan['missing_count']} faltante(s)"],
                ],
                'table' => [
                    'title' => "Desglose de Insumos · {$plan['recipe_name']}",
                    'headers' => ['Insumo', 'Requerido (+merma)', 'Disponible FEFO', 'Estado', 'Costo est.'],
                    'rows' => $tableRows,
                ],
                'links' => [
                    ['label' => 'Iniciar Tanda WIP', 'to' => '/cost/tandas'],
                    ['label' => 'Simulador BOM', 'to' => '/cost/recetas'],
                ],
            ],
        ];
    }

    private function runWasteReportAgent(): array
    {
        $waste = $this->getWasteAndProductionReport();
        $logistics = $this->getRoutesAndDeliveriesSummary();

        $rows = array_map(fn ($r) => [
            $r['source'],
            $r['code'],
            $r['detail'],
            $this->formatQuantityText($r['waste_qty'], 'weight', $r['unit']),
            $this->formatCop($r['impact_cop']),
        ], array_slice($waste['records'], 0, 8));

        $fallbackReply = "Consolidado reciente de mermas: {$waste['completed_batches_count']} tanda(s) cerrada(s) con {$waste['physical_waste_kg']} kg de merma física y {$waste['invisible_waste_kg']} kg de merma invisible (variación de costo {$this->formatCop($waste['cost_variance_cop'])}), más {$waste['floor_wastes_count']} novedad(es) en piso por {$this->formatCop($waste['floor_waste_cost'])}. Novedades de ruta abiertas actualmente: {$logistics['open_incidents_count']} ({$logistics['sos_alerts_count']} S.O.S.).";

        return [
            'agent' => 'Planta & FEFO',
            'sub_agent_id' => 'planta_fefo',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Merma física WIP', 'value' => $this->formatQuantityText($waste['physical_waste_kg'], 'weight', 'kg')],
                    ['label' => 'Merma invisible WIP', 'value' => $this->formatQuantityText($waste['invisible_waste_kg'], 'weight', 'kg')],
                    ['label' => 'Merma de piso (COP)', 'value' => $this->formatCop($waste['floor_waste_cost'])],
                    ['label' => 'Novedades ruta abiertas', 'value' => (string) $logistics['open_incidents_count']],
                ],
                'table' => ! empty($rows) ? [
                    'title' => 'Últimos registros de merma y variación de costos',
                    'headers' => ['Origen', 'Código', 'Detalle', 'Merma', 'Impacto'],
                    'rows' => $rows,
                ] : null,
                'links' => [
                    ['label' => 'Cierre de Producción', 'to' => '/cost/cierre'],
                    ['label' => 'Novedades en Ruta', 'to' => '/delivery/incidencias'],
                ],
            ],
        ];
    }

    private function runStockSummaryAgent(): array
    {
        $stock = $this->getStockSummary();

        $rows = array_map(fn ($r) => [
            $r['sku'],
            $r['name'],
            $this->formatQuantityText($r['available'], 'weight', $r['unit']),
            $this->formatQuantityText($r['min_stock'], 'weight', $r['unit']),
            $r['available'] <= 0 ? 'Quiebre total' : 'Stock bajo',
        ], array_slice($stock['low_stock_items'], 0, 8));

        $fallbackReply = "Valorización actual de inventario: {$this->formatCop($stock['apt_value'])} disponible apto, {$this->formatCop($stock['quarantine_value'])} en cuarentena y {$this->formatCop($stock['expired_value'])} vencido. Hay {$stock['low_stock_count']} artículo(s) igual o por debajo de su stock mínimo.";

        return [
            'agent' => 'Planta & FEFO',
            'sub_agent_id' => 'planta_fefo',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Capital apto', 'value' => $this->formatCop($stock['apt_value'])],
                    ['label' => 'En cuarentena', 'value' => $this->formatCop($stock['quarantine_value'])],
                    ['label' => 'Vencido', 'value' => $this->formatCop($stock['expired_value'])],
                    ['label' => 'Alertas mínimo', 'value' => (string) $stock['low_stock_count']],
                ],
                'table' => ! empty($rows) ? [
                    'title' => 'Artículos en quiebre o por debajo de stock mínimo',
                    'headers' => ['SKU', 'Artículo', 'Disponible', 'Mínimo', 'Estado'],
                    'rows' => $rows,
                ] : null,
                'links' => [
                    ['label' => 'Inventario Maestro', 'to' => '/stock'],
                    ['label' => 'Valorización Contable', 'to' => '/reports/inventario'],
                ],
            ],
        ];
    }

    private function runZoneConsolidationAgent(User $user): array
    {
        $consolidation = $this->proposeZoneConsolidation($user);

        if ($consolidation['pending_count'] === 0) {
            return [
                'agent' => 'Logística & Rutas',
                'sub_agent_id' => 'logistica_rutas',
                'fallback_reply' => 'No hay pedidos pendientes sin ruta asignada en este momento.',
                'proposed_action' => null,
                'insights' => [
                    'kpis' => [
                        ['label' => 'Pendientes sin ruta', 'value' => '0'],
                    ],
                    'table' => null,
                    'links' => [
                        ['label' => 'Pedidos B2B', 'to' => '/orders'],
                        ['label' => 'Despachos y Rutas', 'to' => '/delivery'],
                    ],
                ],
            ];
        }

        $rows = array_map(fn ($z) => [
            $z['zone'],
            (string) $z['orders_count'],
            implode(', ', array_map(fn ($c) => "#{$c}", array_slice($z['order_codes'], 0, 4))),
            $z['route_code'] ? "{$z['route_code']} ({$z['driver_name']})" : 'Sin ruta abierta',
            $this->formatCop($z['total_amount']),
        ], $consolidation['zones']);

        $action = $consolidation['proposed_action'];
        $fallbackReply = "Hay {$consolidation['pending_count']} pedido(s) pendiente(s) por consolidar en " . count($consolidation['zones']) . " zona(s). Propuesta prioritaria: {$action['description']}";

        return [
            'agent' => 'Logística & Rutas',
            'sub_agent_id' => 'logistica_rutas',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => $action,
            'insights' => [
                'kpis' => [
                    ['label' => 'Pedidos por asignar', 'value' => (string) $consolidation['pending_count']],
                    ['label' => 'Zonas con demanda', 'value' => (string) count($consolidation['zones'])],
                ],
                'table' => [
                    'title' => 'Demanda B2B pendiente agrupada por zona',
                    'headers' => ['Zona', 'Pedidos', 'Consecutivos', 'Ruta sugerida', 'Total'],
                    'rows' => $rows,
                ],
                'links' => [
                    ['label' => 'Abrir Pedidos B2B', 'to' => '/orders'],
                    ['label' => 'Despachos por Zona', 'to' => '/delivery'],
                ],
            ],
        ];
    }

    private function runCashAndBankAgent(): array
    {
        $cash = $this->getCashAndBankSummary();
        $routes = $this->getRoutesAndDeliveriesSummary();

        $rows = array_map(fn ($g) => [
            $g['driver_name'],
            $g['route_code'],
            $g['delivery_zone'],
            (string) $g['orders_count'],
            $this->formatCop($g['expected_cash']),
            $this->formatCop($g['digital_total']),
        ], array_slice($cash['pending_groups'], 0, 8));

        $fallbackReply = "Resumen financiero en calle: {$this->formatCop($cash['pending_cash_total'])} en efectivo pendiente de arqueo distribuido en {$cash['pending_groups_count']} turno(s)/ruta(s), más {$cash['unreconciled_transfers_count']} pago(s) por transferencia o QR sin conciliar ({$this->formatCop($cash['unreconciled_transfers_amount'])}). En operación hay {$routes['active_routes_count']} ruta(s) en curso y {$routes['pending_routes_count']} pendiente(s).";

        return [
            'agent' => 'Finanzas & Caja',
            'sub_agent_id' => 'finanzas_caja',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Efectivo por arquear', 'value' => $this->formatCop($cash['pending_cash_total'])],
                    ['label' => 'Transfer/QR sin conciliar', 'value' => $this->formatCop($cash['unreconciled_transfers_amount'])],
                    ['label' => 'Rutas en curso / pend.', 'value' => "{$routes['active_routes_count']} / {$routes['pending_routes_count']}"],
                    ['label' => 'Cierres registrados', 'value' => (string) count($cash['recent_closures'])],
                ],
                'table' => ! empty($rows) ? [
                    'title' => 'Recaudo pendiente de arqueo por conductor y ruta',
                    'headers' => ['Conductor', 'Ruta', 'Zona', 'Pedidos', 'Efectivo', 'QR/Transf.'],
                    'rows' => $rows,
                ] : null,
                'links' => [
                    ['label' => 'Liquidación & Arqueo Caja', 'to' => '/delivery/cobro'],
                    ['label' => 'Conciliación Bancaria', 'to' => '/reports/pedidos'],
                ],
            ],
        ];
    }

    private function runRoutesAndDeliveriesAgent(): array
    {
        $routes = $this->getRoutesAndDeliveriesSummary();

        $rows = array_map(fn ($r) => [
            $r['route_code'],
            $r['delivery_zone'],
            $r['driver_name'],
            "{$r['delivered_stops']}/{$r['total_stops']}",
            $r['status_label'],
            $this->formatCop($r['amount']),
        ], array_slice($routes['routes'], 0, 8));

        $fallbackReply = "Estado operativo de rutas: {$routes['routes_count']} ruta(s) en jornada ({$routes['active_routes_count']} en curso, {$routes['pending_routes_count']} pendiente(s), {$routes['completed_routes_count']} cerrada(s)). Hay {$routes['unassigned_pending_orders']} pedido(s) sin asignar a ruta y {$routes['open_incidents_count']} novedad(es) abierta(s) ({$routes['sos_alerts_count']} S.O.S.).";

        return [
            'agent' => 'Logística & Rutas',
            'sub_agent_id' => 'logistica_rutas',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Rutas en curso', 'value' => (string) $routes['active_routes_count']],
                    ['label' => 'Sin asignar a ruta', 'value' => (string) $routes['unassigned_pending_orders']],
                    ['label' => 'Novedades abiertas', 'value' => (string) $routes['open_incidents_count']],
                    ['label' => 'Alertas S.O.S.', 'value' => (string) $routes['sos_alerts_count']],
                ],
                'table' => ! empty($rows) ? [
                    'title' => 'Rutas de reparto y progreso de entregas',
                    'headers' => ['Ruta', 'Zona', 'Conductor', 'Entregas', 'Estado', 'Monto'],
                    'rows' => $rows,
                ] : null,
                'links' => [
                    ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                    ['label' => 'S.O.S. y Novedades', 'to' => '/delivery/incidencias'],
                    ['label' => 'Pedidos B2B', 'to' => '/orders'],
                ],
            ],
        ];
    }

    private function runInternalCatalogSummaryAgent(): array
    {
        $catalog = $this->getAvailableEmbutidos();
        $rows = array_map(fn ($p) => [
            $p['sku'],
            $p['name'],
            $p['category'],
            $this->formatQuantityText($p['available_stock'], $p['measurement_mode'], $p['unit']),
            $this->formatCop($p['unit_price']),
        ], $catalog);

        $inStock = collect($catalog)->where('available_stock', '>', 0)->count();

        return [
            'agent' => 'Asistente Comercial B2B',
            'sub_agent_id' => 'comercial_b2b',
            'fallback_reply' => "El portafolio B2B cuenta con " . count($catalog) . " producto(s) terminado(s) ({$inStock} con stock apto disponible para venta inmediata).",
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Referencias PT', 'value' => (string) count($catalog)],
                    ['label' => 'Con stock apto', 'value' => (string) $inStock],
                ],
                'table' => ! empty($rows) ? [
                    'title' => 'Portafolio de Productos Terminados B2B',
                    'headers' => ['SKU', 'Producto', 'Categoría', 'Disponible FEFO', 'Precio B2B'],
                    'rows' => $rows,
                ] : null,
                'links' => [
                    ['label' => 'Pedidos B2B', 'to' => '/orders'],
                    ['label' => 'Stock Producto Terminado', 'to' => '/stock'],
                ],
            ],
        ];
    }

    private function runExecutiveOverviewAgent(User $user): array
    {
        $role = (string) $user->role;

        if ($role === User::ROLE_SUPERVISOR_PRODUCCION) {
            return $this->runFefoRiskAgent('7 días');
        }

        if ($role === User::ROLE_CONTADOR) {
            return $this->runCashAndBankAgent();
        }

        if ($role === User::ROLE_SUPERVISOR_LOGISTICO) {
            return $this->runRoutesAndDeliveriesAgent();
        }

        // ADMINISTRADOR: resumen transversal real de planta, rutas y caja
        $stock = $this->getStockSummary();
        $fefo = $this->getFefoRiskList(7);
        $routes = $this->getRoutesAndDeliveriesSummary();
        $cash = $this->getCashAndBankSummary();

        $fallbackReply = "Panorama general de planta Popayán: inventario apto valorizado en {$this->formatCop($stock['apt_value'])} ({$fefo['total_batches']} lote(s) con alerta FEFO/cuarentena), {$routes['active_routes_count']} ruta(s) en curso con {$routes['unassigned_pending_orders']} pedido(s) sin asignar, y {$this->formatCop($cash['pending_cash_total'])} en efectivo pendiente de arqueo.";

        return [
            'agent' => 'Orquestador General',
            'sub_agent_id' => 'orchestrator',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Inventario apto', 'value' => $this->formatCop($stock['apt_value'])],
                    ['label' => 'Alertas FEFO (7d)', 'value' => (string) $fefo['total_batches']],
                    ['label' => 'Rutas en curso', 'value' => (string) $routes['active_routes_count']],
                    ['label' => 'Efectivo por arquear', 'value' => $this->formatCop($cash['pending_cash_total'])],
                ],
                'table' => null,
                'links' => $this->defaultLinksForRole($role),
            ],
        ];
    }

    // =========================================================================
    // ENRUTAMIENTO NLU DETERMINÍSTICO, RBAC Y CAPA LLM OPCIONAL
    // =========================================================================

    private function classifyInternalIntent(string $norm, ?string $contextModule = null): string
    {
        if (preg_match('/\b(consolida|consolidar|pendientes?\s+por\s+zona|asignar\s+ruta|pedidos?\s+sin\s+ruta)\b/u', $norm)) {
            return 'zone_consolidate';
        }
        if (preg_match('/\b(fefo|vencer|vencidos?|caducidad|cuarentena|retiro\s+prioritario|lotes?\s+proximos?)\b/u', $norm)) {
            return 'fefo_risk';
        }
        if (preg_match('/\b(calcular\s+insumos|calcula\s+insumos|simular|escala|tanda|produccion|producir|receta|bom|formula)\b/u', $norm)) {
            return 'production_scale';
        }
        if (preg_match('/\b(merma|mermas|desperdicio|balance\s+de\s+masas|novedades?\s+y\s+mermas)\b/u', $norm)) {
            return 'waste_report';
        }
        if (preg_match('/\b(efectivo|caja|arqueo|conciliacion|banco|transferencia|qr|recaudo)\b/u', $norm)) {
            return 'cash_bank';
        }
        if (preg_match('/\b(ruta|rutas|despacho|entrega|entregas|conductor|s\.?o\.?s|incidencia|novedad)\b/u', $norm)) {
            return 'routes_deliveries';
        }
        if (preg_match('/\b(quiebre|valorizacion|inventario|stock|minimo|bodega)\b/u', $norm)) {
            return 'stock_summary';
        }
        if (preg_match('/\b(embutidos|catalogo|producto\s+terminado|precios?\s+b2b)\b/u', $norm)) {
            return 'b2b_catalog';
        }

        // Apoyo por contexto de módulo actual si la pregunta fue ambigua
        if ($contextModule) {
            return match ($contextModule) {
                'recipes_production' => 'production_scale',
                'inventory_stock' => 'fefo_risk',
                'orders_delivery' => 'routes_deliveries',
                'reports_simulations' => 'cash_bank',
                default => 'overview',
            };
        }

        return 'overview';
    }

    private function roleAllowsIntent(string $role, string $intent): bool
    {
        if ($role === User::ROLE_ADMINISTRADOR) {
            return true;
        }

        $allowed = match ($role) {
            User::ROLE_SUPERVISOR_LOGISTICO => [
                'overview', 'fefo_risk', 'stock_summary', 'routes_deliveries',
                'zone_consolidate', 'cash_bank', 'b2b_catalog',
            ],
            User::ROLE_SUPERVISOR_PRODUCCION => [
                'overview', 'fefo_risk', 'stock_summary', 'production_scale', 'waste_report',
            ],
            User::ROLE_CONTADOR => [
                'overview', 'fefo_risk', 'stock_summary', 'waste_report', 'cash_bank', 'b2b_catalog',
            ],
            default => [],
        };

        return in_array($intent, $allowed, true);
    }

    private function describeRoleScope(string $role): string
    {
        return match ($role) {
            User::ROLE_ADMINISTRADOR => 'Acceso total: Planta & FEFO, Producción BOM, Logística & Rutas, Finanzas & Caja',
            User::ROLE_SUPERVISOR_LOGISTICO => 'Inventario FEFO, Pedidos B2B, Consolidación de Zonas, Rutas y Arqueo de Caja',
            User::ROLE_SUPERVISOR_PRODUCCION => 'Matriz FEFO, Stock de Insumos, Simulación de Tandas BOM y Reporte de Mermas',
            User::ROLE_CONTADOR => 'Valorización de Inventario, Impacto Económico de Mermas, Arqueos de Caja y Conciliación Bancaria',
            default => 'Acceso restringido',
        };
    }

    private function defaultLinksForRole(string $role): array
    {
        return match ($role) {
            User::ROLE_SUPERVISOR_PRODUCCION => [
                ['label' => 'Iniciar Tanda WIP', 'to' => '/cost/tandas'],
                ['label' => 'Matriz FEFO', 'to' => '/stock/alertas'],
            ],
            User::ROLE_CONTADOR => [
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
                ['label' => 'Conciliación Bancaria', 'to' => '/reports/pedidos'],
            ],
            User::ROLE_SUPERVISOR_LOGISTICO => [
                ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                ['label' => 'Pedidos B2B', 'to' => '/orders'],
            ],
            default => [
                ['label' => 'Stock & Lotes FEFO', 'to' => '/stock'],
                ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
            ],
        };
    }

    /**
     * Si hay proveedor LLM configurado (Gemini u OpenAI), refina la redacción usando exclusivamente
     * los datos reales extraídos de MySQL; ante ausencia de clave o error de red, usa el respaldo NLU.
     */
    private function maybeRefineReplyWithLlm(
        string $agentName,
        string $userMessage,
        array $realFacts,
        string $fallbackReply,
        array $history = []
    ): array {
        $provider = strtolower((string) config('services.ai.provider', 'gemini'));
        $timeout = max(3, (int) config('services.ai.timeout', 12));

        $factsJson = json_encode($realFacts, JSON_UNESCAPED_UNICODE);
        $systemPrompt = "Eres {$agentName} de MicroMaster B2B (planta de embutidos y derivados cárnicos en Popayán, Cauca). "
            . "Responde en español claro, profesional y directo (máximo 5 líneas o viñetas concretas). "
            . "REGLA ESTRICTA: Usa ÚNICAMENTE las cifras, SKUs, precios COP, lotes, rutas y estados presentes en el siguiente JSON verificado de MySQL. "
            . "Nunca inventes stock, precios ni fechas. No uses anglicismos innecesarios.\n\n"
            . "DATOS VERIFICADOS DE MYSQL:\n{$factsJson}";

        try {
            if ($provider === 'openai') {
                $apiKey = trim((string) config('services.ai.openai_api_key', ''));
                if ($apiKey === '') {
                    return [$fallbackReply, 'deterministic_nlu'];
                }

                $messages = [['role' => 'system', 'content' => $systemPrompt]];
                foreach (array_slice($history, -4) as $turn) {
                    if (! empty($turn['role']) && ! empty($turn['content'])) {
                        $r = $turn['role'] === 'assistant' ? 'assistant' : 'user';
                        $messages[] = ['role' => $r, 'content' => mb_substr((string) $turn['content'], 0, 500)];
                    }
                }
                $messages[] = ['role' => 'user', 'content' => $userMessage];

                $res = Http::withToken($apiKey)
                    ->timeout($timeout)
                    ->post('https://api.openai.com/v1/chat/completions', [
                        'model' => config('services.ai.openai_model', 'gpt-4o-mini'),
                        'temperature' => 0.15,
                        'max_tokens' => 380,
                        'messages' => $messages,
                    ]);

                if ($res->successful()) {
                    $text = trim((string) data_get($res->json(), 'choices.0.message.content', ''));
                    if ($text !== '') {
                        return [$text, 'openai'];
                    }
                }
            } else {
                $apiKey = trim((string) config('services.ai.gemini_api_key', ''));
                if ($apiKey === '') {
                    return [$fallbackReply, 'deterministic_nlu'];
                }

                $model = (string) config('services.ai.gemini_model', 'gemini-2.5-flash');
                $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

                $res = Http::timeout($timeout)->post($endpoint . '?key=' . urlencode($apiKey), [
                    'systemInstruction' => [
                        'parts' => [['text' => $systemPrompt]],
                    ],
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [['text' => $userMessage]],
                        ],
                    ],
                    'generationConfig' => [
                        'temperature' => 0.15,
                        'maxOutputTokens' => 420,
                    ],
                ]);

                if ($res->successful()) {
                    $text = trim((string) data_get($res->json(), 'candidates.0.content.parts.0.text', ''));
                    if ($text !== '') {
                        return [$text, 'gemini'];
                    }
                }
            }
        } catch (\Throwable $e) {
            return [$fallbackReply, 'deterministic_nlu'];
        }

        return [$fallbackReply, 'deterministic_nlu'];
    }

    // =========================================================================
    // UTILIDADES DE PARSEO Y FORMATO
    // =========================================================================

    private function normalizeText(?string $text): string
    {
        $str = mb_strtolower(trim((string) $text), 'UTF-8');
        $map = [
            'á' => 'a', 'à' => 'a', 'ä' => 'a',
            'é' => 'e', 'è' => 'e', 'ë' => 'e',
            'í' => 'i', 'ì' => 'i', 'ï' => 'i',
            'ó' => 'o', 'ò' => 'o', 'ö' => 'o',
            'ú' => 'u', 'ù' => 'u', 'ü' => 'u',
            'ñ' => 'n',
        ];
        return strtr($str, $map);
    }

    private function extractOrderId(string $message): ?int
    {
        if (preg_match('/#?PED[-_\s]?(\d+)\b/i', $message, $m)) {
            return (int) $m[1];
        }
        if (preg_match('/\bpedido\s*#?\s*(\d+)\b/i', $message, $m)) {
            return (int) $m[1];
        }
        return null;
    }

    private function extractIdentifierFromMessage(string $message): ?string
    {
        if (preg_match('/\b(\d{3}\.\d{3}\.\d{3}-\d|\d{6,12}-\d|\+?57\s*3\d{9}|3\d{9})\b/', $message, $m)) {
            return trim($m[1]);
        }
        return null;
    }

    private function extractProductSearchKeyword(string $norm): ?string
    {
        foreach (['ahumado', 'artesanal', 'longaniza', 'salchichon', 'cabano', 'jamon', 'pechuga', 'chorizo'] as $kw) {
            if (str_contains($norm, $kw)) {
                return $kw;
            }
        }
        return null;
    }

    private function parseOrderDraftRequests(string $message, Collection $catalog): array
    {
        $segments = preg_split('/(?:,|;|\n|\s+\by\b\s+|\s+\be\b\s+)/iu', $message) ?: [];
        $requests = [];

        foreach ($segments as $rawSegment) {
            $seg = $this->normalizeText($rawSegment);
            if ($seg === '' || ! preg_match('/\b(\d+(?:[.,]\d+)?)\s*(kgs?|kilos?|kilogramos?|paquetes?|bolsas?|unidades?|unds?|unid)?\b/iu', $seg, $numMatch)) {
                continue;
            }

            $qty = (float) str_replace(',', '.', $numMatch[1]);
            if ($qty <= 0) {
                continue;
            }

            $phrase = str_replace($numMatch[0], ' ', $seg);
            $matched = $this->matchBestCatalogProduct($seg, $phrase, $catalog);
            if ($matched) {
                $requests[] = [
                    'ingredient_id' => $matched['id'],
                    'quantity' => $qty,
                ];
            }
        }

        return $requests;
    }

    private function matchBestCatalogProduct(string $fullSegment, string $phraseWithoutQty, Collection $catalog): ?array
    {
        foreach ($catalog as $product) {
            $skuNorm = $this->normalizeText($product['sku']);
            if ($skuNorm !== '' && str_contains($fullSegment, $skuNorm)) {
                return $product;
            }
        }

        $stopWords = [
            'cotizame', 'cotizar', 'cotizacion', 'quiero', 'pedir', 'solicitar', 'necesito',
            'agregar', 'agregame', 'dame', 'enviame', 'favor', 'por', 'para', 'con', 'unos',
            'unas', 'kg', 'kgs', 'kilo', 'kilos', 'kilogramo', 'kilogramos', 'paquete',
            'paquetes', 'bolsa', 'bolsas', 'unidad', 'unidades', 'und', 'unds', 'unid',
            'empaque', 'de', 'del', 'el', 'la', 'los', 'las', 'un', 'una', 'en', 'x6', '500g', '1kg',
        ];

        $tokens = array_values(array_filter(
            preg_split('/[^a-z0-9]+/u', $phraseWithoutQty) ?: [],
            fn ($t) => strlen($t) >= 2 && ! in_array($t, $stopWords, true)
        ));

        if (empty($tokens)) {
            return null;
        }

        $bestProduct = null;
        $bestScore = 0;

        foreach ($catalog as $product) {
            $nameNorm = $this->normalizeText($product['name']);
            $score = 0;

            foreach ($tokens as $tok) {
                $stem = strlen($tok) >= 5 ? preg_replace('/(es|s)$/', '', $tok) : $tok;
                if (str_contains($nameNorm, $tok) || ($stem !== '' && strlen($stem) >= 4 && str_contains($nameNorm, $stem))) {
                    $score += 3;
                    if (
                        in_array($tok, ['ahumado', 'artesanal', 'longaniza', 'salchichon', 'cabano', 'jamon', 'pechuga', 'cervecero', 'parrillero'], true)
                        || in_array($stem, ['ahumado', 'artesanal', 'longaniza', 'salchichon', 'cabano', 'jamon', 'pechuga', 'cervecero', 'parrillero'], true)
                    ) {
                        $score += 4;
                    }
                }
            }

            if ($score > $bestScore) {
                $bestScore = $score;
                $bestProduct = $product;
            }
        }

        return $bestScore >= 3 ? $bestProduct : null;
    }

    private function matchBestRecipe(string $query, Collection $recipes): ?Recipe
    {
        $normQ = $this->normalizeText($query);
        $tokens = array_values(array_filter(
            preg_split('/[^a-z0-9]+/u', $normQ) ?: [],
            fn ($t) => strlen($t) >= 3
        ));

        $best = null;
        $bestScore = 0;

        foreach ($recipes as $recipe) {
            $haystack = $this->normalizeText($recipe->name . ' ' . ($recipe->outputIngredient?->name ?? '') . ' ' . ($recipe->outputIngredient?->sku ?? ''));
            $score = 0;
            foreach ($tokens as $tok) {
                $stem = strlen($tok) >= 5 ? preg_replace('/(es|s)$/', '', $tok) : $tok;
                if (str_contains($haystack, $tok) || ($stem !== '' && strlen($stem) >= 4 && str_contains($haystack, $stem))) {
                    $score += 3;
                    if (
                        in_array($tok, ['ahumado', 'artesanal', 'longaniza', 'salchichon', 'cabano', 'jamon', 'pechuga', 'marinada'], true)
                        || in_array($stem, ['ahumado', 'artesanal', 'longaniza', 'salchichon', 'cabano', 'jamon', 'pechuga', 'marinada'], true)
                    ) {
                        $score += 4;
                    }
                }
            }
            if ($score > $bestScore) {
                $bestScore = $score;
                $best = $recipe;
            }
        }

        return $best;
    }

    private function cleanRecipeSearchQuery(string $message): ?string
    {
        $norm = $this->normalizeText($message);
        $cleaned = preg_replace('/\b(calcula|calcular|simula|simular|insumos|ingredientes|necesarios|para|producir|hacer|tanda|receta|bom|de|kilos|kilogramos|kg|\d+(?:[.,]\d+)?)\b/u', ' ', $norm);
        $cleaned = trim(preg_replace('/\s+/', ' ', (string) $cleaned));
        return $cleaned !== '' ? $cleaned : null;
    }

    private function findActiveClient(string $identifier): ?Client
    {
        $clean = trim($identifier);
        $exactTax = Client::where('is_active', true)->where('tax_id', $clean)->first();
        if ($exactTax) {
            return $exactTax;
        }

        $normTax = mb_strtolower((string) preg_replace('/[^a-zA-Z0-9]/', '', $clean), 'UTF-8');
        if ($normTax !== '') {
            foreach (Client::where('is_active', true)->whereNotNull('tax_id')->get() as $c) {
                $cNorm = mb_strtolower((string) preg_replace('/[^a-zA-Z0-9]/', '', (string) $c->tax_id), 'UTF-8');
                if ($cNorm === $normTax) {
                    return $c;
                }
            }
        }

        $exactPhone = Client::where('is_active', true)->where('phone_whatsapp', $clean)->first();
        if ($exactPhone) {
            return $exactPhone;
        }

        $digits = preg_replace('/\D+/', '', $clean);
        if ($digits !== '' && strlen($digits) >= 7) {
            foreach (Client::where('is_active', true)->whereNotNull('phone_whatsapp')->get() as $c) {
                $cDigits = preg_replace('/\D+/', '', (string) $c->phone_whatsapp);
                if ($cDigits !== '' && ($cDigits === $digits || str_ends_with($cDigits, $digits) || str_ends_with($digits, $cDigits))) {
                    return $c;
                }
            }
        }

        return null;
    }

    private function calculateUsedCredit(int $clientId): float
    {
        return round((float) Order::where('client_id', $clientId)
            ->where('payment_method', 'credit')
            ->where('status', '!=', 'cancelled')
            ->whereNotIn('payment_status', ['confirmed', 'completed'])
            ->sum('amount'), 2);
    }

    private function formatOrderStatusSummary(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_code' => 'PED-' . $order->id,
            'status' => $order->status,
            'status_label' => $order->status_label,
            'payment_method' => $order->payment_method,
            'payment_status_label' => $order->payment_status_label,
            'delivery_zone' => $order->delivery_zone ?: 'Centro',
            'destination' => $order->destination,
            'route_code' => $order->route?->route_code,
            'driver_name' => $order->driver?->name,
            'amount' => round((float) $order->amount, 2),
            'items_count' => $order->items->count(),
            'created_at' => $order->created_at?->format('Y-m-d H:i'),
        ];
    }

    private function buildOrderStatusText(array $orders, string $clientName): string
    {
        $lines = array_map(function ($o) {
            $routeTxt = $o['route_code'] ? " · Ruta {$o['route_code']}" : ' · En espera de asignación de ruta';
            $driverTxt = $o['driver_name'] ? " ({$o['driver_name']})" : '';
            return "• #{$o['order_code']} — Estado: {$o['status_label']} · {$this->formatCop($o['amount'])} · Zona {$o['delivery_zone']}{$routeTxt}{$driverTxt}";
        }, $orders);

        return "Estado de pedido(s) para «{$clientName}»:\n" . implode("\n", $lines);
    }

    private function formatCop(float $amount): string
    {
        return '$ ' . number_format($amount, self::COP_DECIMALS, ',', '.') . ' COP';
    }

    private function formatQuantityText(float $qty, ?string $mode, ?string $unit): string
    {
        $isWhole = abs($qty - round($qty)) < 0.001;
        $decimals = ($mode === 'unit' || $isWhole) ? 0 : 2;
        $formatted = number_format($qty, $decimals, ',', '.');
        return $unit ? "{$formatted} {$unit}" : $formatted;
    }
}
