<?php

namespace App\Services;

use App\Http\Controllers\B2bPortalController;
use App\Models\Batch;
use App\Models\CashClosure;
use App\Models\Client;
use App\Models\DeliveryIncident;
use App\Models\DeliveryReturn;
use App\Models\FloorWaste;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\ProductionOrder;
use App\Models\PurchaseOrder;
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
            'money_leakage' => $this->runMoneyAndLeakageAgent($user),
            'critical_map' => $this->runCriticalPointsMapAgent($user),
            'executive_report' => $this->runExecutiveReportAgent($user, $message),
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

        $insights = $result['insights'] ?? [];
        if (! empty($insights['table']) && empty($insights['downloadable_report'])) {
            $insights['downloadable_report'] = $this->buildDownloadableReportPayload(
                $result['sub_agent_id'] ?? 'reporte',
                $insights['table']['title'] ?? 'Reporte MicroMaster',
                $insights['table']['headers'] ?? [],
                $insights['table']['rows'] ?? []
            );
        }

        [$reply, $provider] = $this->maybeRefineReplyWithLlm(
            $result['agent'],
            $message,
            [
                'sub_agent' => $result['agent'],
                'role' => $role,
                'insights' => $insights,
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
            'insights' => $insights,
            'proposed_action' => $result['proposed_action'] ?? null,
            'role_scope' => $roleScope,
        ];
    }

    /**
     * Lectura automática al abrir el Copiloto Operativo ("Estado de Planta y Dinero"),
     * cruzando MySQL en tiempo real y filtrada estrictamente según el rol RBAC del usuario.
     */
    public function buildAutomaticBriefing(User $user): array
    {
        $role = (string) $user->role;
        $roleScope = $this->describeRoleScope($role);

        $money = $this->computeMoneyMetrics();
        $critical = $this->getPlantCriticalPointsMap($user);
        $stock = $money['_stock'];
        $fefo = $money['_fefo'];
        $routes = $money['_routes'];

        $inflow = [
            'title' => 'Entradas & Por Cobrar',
            'total_label' => 'Ventas B2B confirmadas',
            'total' => $money['confirmed_sales'],
            'items' => [
                ['label' => 'Ventas B2B entregadas/pagadas', 'amount' => $money['confirmed_sales']],
                ['label' => 'Efectivo en calle por arquear', 'amount' => $money['pending_cash_total']],
                ['label' => 'Transfer/QR por conciliar', 'amount' => $money['unreconciled_transfers_amount']],
                ['label' => 'Cartera crédito abierta', 'amount' => $money['open_credit_receivables']],
            ],
        ];

        $committed = [
            'title' => 'Comprometido & Invertido',
            'total_label' => 'Capital operativo activo',
            'total' => $money['committed_total'],
            'items' => [
                ['label' => 'Inventario apto en cava/bodega', 'amount' => $money['apt_inventory_value']],
                ['label' => 'Compras pendientes (' . $money['pending_po_count'] . ' OC)', 'amount' => $money['pending_purchases_value']],
                ['label' => 'Producción WIP en curso (' . $money['wip_orders_count'] . ')', 'amount' => $money['wip_production_value']],
            ],
        ];

        $leakages = [
            'title' => 'Fugas & Pérdidas Operativas',
            'total_label' => 'Fuga acumulada detectada',
            'total' => $money['leakages_total'],
            'items' => [
                ['label' => 'Mermas en piso / planta', 'amount' => $money['floor_waste_cost']],
                ['label' => 'Sobrecosto / merma en tandas', 'amount' => $money['production_variance_cost']],
                ['label' => 'Vencidos y cuarentena', 'amount' => $money['quarantine_expired_value']],
                ['label' => 'Devoluciones en entrega', 'amount' => $money['returns_refund_cost']],
                ['label' => 'Otras bajas Kardex (merma)', 'amount' => $money['other_kardex_waste_cost']],
            ],
        ];

        if ($role === User::ROLE_SUPERVISOR_LOGISTICO) {
            $moneyOverview = [
                'visible' => true,
                'scope_label' => 'Enfoque Logística y Recaudo',
                'pillars' => [
                    [
                        'title' => 'Recaudo en Calle & Cartera',
                        'total_label' => 'Pendiente por liquidar/conciliar',
                        'total' => round($money['pending_cash_total'] + $money['unreconciled_transfers_amount'] + $money['open_credit_receivables'], 2),
                        'items' => [
                            ['label' => 'Efectivo en calle por arquear', 'amount' => $money['pending_cash_total']],
                            ['label' => 'QR / Transf. sin conciliar', 'amount' => $money['unreconciled_transfers_amount']],
                            ['label' => 'Cartera crédito abierta', 'amount' => $money['open_credit_receivables']],
                        ],
                    ],
                    [
                        'title' => 'Mercancía en Despacho B2B',
                        'total_label' => 'Pedidos pendientes o en ruta',
                        'total' => $money['active_orders_value'],
                        'items' => [
                            ['label' => 'Valor pedidos activos/en tránsito', 'amount' => $money['active_orders_value']],
                            ['label' => 'Inventario apto para despacho', 'amount' => $money['apt_inventory_value']],
                        ],
                    ],
                    [
                        'title' => 'Novedades & Devoluciones',
                        'total_label' => 'Impacto devoluciones/caducidad',
                        'total' => round($money['returns_refund_cost'] + $money['quarantine_expired_value'], 2),
                        'items' => [
                            ['label' => 'Devoluciones en entrega', 'amount' => $money['returns_refund_cost']],
                            ['label' => 'Lotes bloqueados/vencidos', 'amount' => $money['quarantine_expired_value']],
                        ],
                    ],
                ],
            ];
        } elseif ($role === User::ROLE_SUPERVISOR_PRODUCCION) {
            $moneyOverview = [
                'visible' => true,
                'scope_label' => 'Enfoque Planta, FEFO y Mermas',
                'pillars' => [
                    [
                        'title' => 'Producción en Curso (WIP)',
                        'total_label' => 'Costo tandas activas',
                        'total' => $money['wip_production_value'],
                        'items' => [
                            ['label' => 'Tandas WIP activas (' . $money['wip_orders_count'] . ')', 'amount' => $money['wip_production_value']],
                            ['label' => 'Compras de insumos pendientes', 'amount' => $money['pending_purchases_value']],
                        ],
                    ],
                    [
                        'title' => 'Bodega & Capital Expuesto',
                        'total_label' => 'Inventario apto en planta',
                        'total' => $money['apt_inventory_value'],
                        'items' => [
                            ['label' => 'Stock apto en cava/bodega', 'amount' => $money['apt_inventory_value']],
                            ['label' => 'Capital en riesgo FEFO (≤7d/cuar.)', 'amount' => $fefo['value_at_risk']],
                        ],
                    ],
                    [
                        'title' => 'Fugas de Planta & Cuarentena',
                        'total_label' => 'Pérdida operativa de planta',
                        'total' => round($money['floor_waste_cost'] + $money['production_variance_cost'] + $money['quarantine_expired_value'] + $money['other_kardex_waste_cost'], 2),
                        'items' => [
                            ['label' => 'Mermas en piso', 'amount' => $money['floor_waste_cost']],
                            ['label' => 'Sobrecosto en tandas WIP', 'amount' => $money['production_variance_cost']],
                            ['label' => 'Lotes vencidos/cuarentena', 'amount' => $money['quarantine_expired_value']],
                            ['label' => 'Otras bajas Kardex', 'amount' => $money['other_kardex_waste_cost']],
                        ],
                    ],
                ],
            ];
        } else {
            $moneyOverview = [
                'visible' => true,
                'scope_label' => $role === User::ROLE_CONTADOR ? 'Auditoría Financiera & Fugas' : 'Radiografía Global de Planta',
                'pillars' => [$inflow, $committed, $leakages],
            ];
        }

        $criticalCount = count($critical['items']);
        $highHeadline = $criticalCount > 0
            ? "Detecté {$criticalCount} frente(s) prioritario(s) en planta y flujo de caja (encabezado por: {$critical['items'][0]['title']})."
            : 'Operación estable: sin alertas sanitarias FEFO, quiebres de stock ni S.O.S. abiertos en este momento.';

        $summary = in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_CONTADOR], true)
            ? "Estado en tiempo real Popayán: {$this->formatCop($money['confirmed_sales'])} en ventas B2B confirmadas, {$this->formatCop($money['committed_total'])} comprometidos en bodega/compras/WIP y {$this->formatCop($money['leakages_total'])} en fugas acumuladas. {$highHeadline}"
            : ($role === User::ROLE_SUPERVISOR_LOGISTICO
                ? "Resumen logístico en tiempo real: {$routes['active_routes_count']} ruta(s) en curso, {$routes['unassigned_pending_orders']} pedido(s) por asignar y {$this->formatCop($money['pending_cash_total'])} en efectivo por arquear. {$highHeadline}"
                : "Resumen de planta en tiempo real: {$stock['low_stock_count']} insumo(s) bajo mínimo, {$fefo['total_batches']} lote(s) en alerta FEFO ({$this->formatCop($fefo['value_at_risk'])}) y {$money['wip_orders_count']} tanda(s) WIP activa(s). {$highHeadline}");

        return [
            'agent' => 'Centro de Mando Integral',
            'sub_agent_id' => 'centro_mando',
            'provider' => 'deterministic_nlu',
            'generated_at' => now()->format('Y-m-d H:i'),
            'role_label' => $user->role_label,
            'role_scope' => $roleScope,
            'summary' => $summary,
            'money_overview' => $moneyOverview,
            'critical_points' => $critical['items'],
            'links' => $this->defaultLinksForRole($role),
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
            'agent' => 'Finanzas & Flujo de Caja',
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

    // =========================================================================
    // SUB-AGENTE 4: Centro de Mando Integral, Dinero & Reportes Ejecutivos
    // =========================================================================

    private function computeMoneyMetrics(): array
    {
        $stock = $this->getStockSummary();
        $fefo = $this->getFefoRiskList(7);
        $cash = $this->getCashAndBankSummary();
        $routes = $this->getRoutesAndDeliveriesSummary();

        $confirmedSales = round((float) Order::where('status', '!=', 'cancelled')
            ->where(function ($q) {
                $q->where('status', 'delivered')
                    ->orWhereIn('payment_status', ['confirmed', 'completed', 'paid']);
            })
            ->sum('amount'), 2);

        $openCreditReceivables = round((float) Order::where('status', '!=', 'cancelled')
            ->where('payment_method', 'credit')
            ->whereIn('payment_status', ['pending', 'partial'])
            ->sum('amount'), 2);

        $activeOrdersValue = round((float) Order::whereIn('status', ['pending', 'in_transit'])->sum('amount'), 2);

        $pendingPOs = PurchaseOrder::with('items.ingredient')
            ->whereIn('status', ['pending', 'partial'])
            ->get();
        $pendingPurchasesValue = 0.0;
        foreach ($pendingPOs as $po) {
            foreach ($po->items as $item) {
                $qty = (float) ($item->expected_quantity ?? 0);
                $cost = (float) ($item->ingredient?->cost_per_unit ?? 0);
                $pendingPurchasesValue += round($qty * $cost, 2);
            }
        }
        $pendingPurchasesValue = round($pendingPurchasesValue, 2);

        $wipOrders = ProductionOrder::whereIn('status', ['pending', 'in_progress'])->get();
        $wipProductionValue = round((float) $wipOrders->sum(fn (ProductionOrder $po) =>
            (float) $po->real_cost > 0 ? (float) $po->real_cost : (float) $po->theoretical_cost
        ), 2);

        $completedOrders = ProductionOrder::where('status', 'completed')->get();
        $productionVarianceCost = round((float) $completedOrders->sum(fn (ProductionOrder $po) =>
            max(0.0, (float) $po->real_cost - (float) $po->theoretical_cost)
        ), 2);

        $floorWasteCost = round((float) FloorWaste::sum('total_cost'), 2);
        $otherKardexWasteCost = round((float) InventoryMovement::where('type', 'waste')
            ->where(function ($q) {
                $q->whereNull('reference_type')->orWhere('reference_type', '!=', 'FloorWaste');
            })
            ->sum('total_cost'), 2);
        $returnsRefundCost = round((float) DeliveryReturn::sum('refund_amount'), 2);
        $quarantineExpiredValue = round((float) ($stock['quarantine_value'] + $stock['expired_value']), 2);

        $aptInventoryValue = round((float) $stock['apt_value'], 2);
        $committedTotal = round($aptInventoryValue + $pendingPurchasesValue + $wipProductionValue, 2);
        $leakagesTotal = round(
            $floorWasteCost + $otherKardexWasteCost + $productionVarianceCost + $quarantineExpiredValue + $returnsRefundCost,
            2
        );
        $pendingCollectionTotal = round(
            $cash['pending_cash_total'] + $cash['unreconciled_transfers_amount'] + $openCreditReceivables,
            2
        );

        return [
            'confirmed_sales' => $confirmedSales,
            'pending_cash_total' => $cash['pending_cash_total'],
            'unreconciled_transfers_amount' => $cash['unreconciled_transfers_amount'],
            'open_credit_receivables' => $openCreditReceivables,
            'pending_collection_total' => $pendingCollectionTotal,
            'active_orders_value' => $activeOrdersValue,
            'apt_inventory_value' => $aptInventoryValue,
            'pending_po_count' => $pendingPOs->count(),
            'pending_purchases_value' => $pendingPurchasesValue,
            'wip_orders_count' => $wipOrders->count(),
            'wip_production_value' => $wipProductionValue,
            'committed_total' => $committedTotal,
            'floor_waste_cost' => $floorWasteCost,
            'other_kardex_waste_cost' => $otherKardexWasteCost,
            'production_variance_cost' => $productionVarianceCost,
            'quarantine_expired_value' => $quarantineExpiredValue,
            'returns_refund_cost' => $returnsRefundCost,
            'leakages_total' => $leakagesTotal,
            '_stock' => $stock,
            '_fefo' => $fefo,
            '_cash' => $cash,
            '_routes' => $routes,
        ];
    }

    public function getMoneyAndLeakageReport(User $user): array
    {
        $m = $this->computeMoneyMetrics();
        $totalTrackedCapital = max(1.0, $m['confirmed_sales'] + $m['committed_total'] + $m['leakages_total']);
        $leakageBase = max(1.0, $m['leakages_total']);
        $leakageVsSalesPct = $m['confirmed_sales'] > 0
            ? round(($m['leakages_total'] / $m['confirmed_sales']) * 100, 1)
            : 0.0;

        $pct = fn (float $part, float $base): string => $base > 0
            ? number_format(round(($part / $base) * 100, 1), 1, ',', '.') . '%'
            : '0,0%';

        $rows = [
            ['Ventas B2B confirmadas / entregadas', 'Entradas', 'Pedidos entregados o pagados en portal/planta', $this->formatCop($m['confirmed_sales']), $pct($m['confirmed_sales'], $totalTrackedCapital) . ' cap.'],
            ['Efectivo en calle por arquear', 'Por Cobrar', "{$m['_cash']['pending_groups_count']} turno(s) de ruta sin cierre", $this->formatCop($m['pending_cash_total']), $pct($m['pending_cash_total'], max(1.0, $m['confirmed_sales'])) . ' s/ventas'],
            ['QR / Transferencias por conciliar', 'Por Cobrar', "{$m['_cash']['unreconciled_transfers_count']} comprobante(s) pendiente(s)", $this->formatCop($m['unreconciled_transfers_amount']), $pct($m['unreconciled_transfers_amount'], max(1.0, $m['confirmed_sales'])) . ' s/ventas'],
            ['Cartera crédito B2B abierta', 'Por Cobrar', 'Pedidos a crédito pendientes o parciales', $this->formatCop($m['open_credit_receivables']), $pct($m['open_credit_receivables'], max(1.0, $m['confirmed_sales'])) . ' s/ventas'],
            ['Inventario apto en cava y bodega', 'Invertido', "{$m['_stock']['active_batches_count']} lote(s) activos disponibles", $this->formatCop($m['apt_inventory_value']), $pct($m['apt_inventory_value'], max(1.0, $m['committed_total'])) . ' inv.'],
            ['Órdenes de compra pendientes', 'Comprometido', "{$m['pending_po_count']} OC pendiente(s) o parciales", $this->formatCop($m['pending_purchases_value']), $pct($m['pending_purchases_value'], max(1.0, $m['committed_total'])) . ' inv.'],
            ['Producción en curso (WIP)', 'Comprometido', "{$m['wip_orders_count']} tanda(s) en proceso/pendiente", $this->formatCop($m['wip_production_value']), $pct($m['wip_production_value'], max(1.0, $m['committed_total'])) . ' inv.'],
            ['Mermas registradas en piso', 'Fuga', 'Desperdicios directos en planta (FloorWaste)', $this->formatCop($m['floor_waste_cost']), $pct($m['floor_waste_cost'], $leakageBase) . ' fugas'],
            ['Sobrecosto / merma en tandas WIP', 'Fuga', 'Desviación costo real vs teórico terminado', $this->formatCop($m['production_variance_cost']), $pct($m['production_variance_cost'], $leakageBase) . ' fugas'],
            ['Lotes vencidos y en cuarentena', 'Fuga', "{$m['_fefo']['expired_count']} vencido(s) · {$m['_fefo']['quarantined_count']} cuarentena", $this->formatCop($m['quarantine_expired_value']), $pct($m['quarantine_expired_value'], $leakageBase) . ' fugas'],
            ['Devoluciones en entrega', 'Fuga', 'Reintegros y mercancía devuelta en ruta', $this->formatCop($m['returns_refund_cost']), $pct($m['returns_refund_cost'], $leakageBase) . ' fugas'],
            ['Otras bajas Kardex por merma', 'Fuga', 'Salidas de ajuste/merma no duplicadas en piso', $this->formatCop($m['other_kardex_waste_cost']), $pct($m['other_kardex_waste_cost'], $leakageBase) . ' fugas'],
        ];

        $topLeakName = 'Sin fugas significativas';
        $topLeakVal = 0.0;
        foreach ([
            'Mermas en piso' => $m['floor_waste_cost'],
            'Sobrecosto en tandas WIP' => $m['production_variance_cost'],
            'Lotes vencidos y en cuarentena' => $m['quarantine_expired_value'],
            'Devoluciones en entrega' => $m['returns_refund_cost'],
            'Otras bajas Kardex' => $m['other_kardex_waste_cost'],
        ] as $name => $val) {
            if ($val > $topLeakVal) {
                $topLeakVal = $val;
                $topLeakName = $name;
            }
        }

        return [
            'metrics' => $m,
            'leakage_vs_sales_pct' => $leakageVsSalesPct,
            'top_leak_name' => $topLeakName,
            'top_leak_value' => $topLeakVal,
            'rows' => $rows,
        ];
    }

    public function getPlantCriticalPointsMap(User $user): array
    {
        $role = (string) $user->role;
        $m = $this->computeMoneyMetrics();
        $stock = $m['_stock'];
        $fefo = $m['_fefo'];
        $routes = $m['_routes'];
        $cash = $m['_cash'];

        $canLogistics = in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO, User::ROLE_CONTADOR], true);
        $canIncidents = in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO], true);
        $canLeakage = in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_CONTADOR, User::ROLE_SUPERVISOR_PRODUCCION], true);

        $items = [];

        if ($canIncidents && $routes['sos_alerts_count'] > 0) {
            $firstSos = collect($routes['open_incidents'])->first();
            $items[] = [
                'id' => 'sos_alerts',
                'priority' => 1,
                'severity' => 'critical',
                'severity_label' => 'Crítico',
                'category' => 'Rutas / S.O.S.',
                'title' => "{$routes['sos_alerts_count']} alerta(s) S.O.S. abierta(s) en ruta",
                'detail' => $firstSos ? "Ruta {$firstSos['route_code']} · {$firstSos['driver_name']}: {$firstSos['description']}" : 'Atención inmediata requerida por torre de control logística.',
                'impact' => "{$routes['sos_alerts_count']} S.O.S.",
                'action_label' => 'Atender S.O.S.',
                'to' => '/delivery/incidencias',
            ];
        }

        $sanitaryBlockedCount = $fefo['expired_count'] + $fefo['quarantined_count'];
        if ($sanitaryBlockedCount > 0) {
            $items[] = [
                'id' => 'fefo_blocked',
                'priority' => 2,
                'severity' => 'critical',
                'severity_label' => 'Crítico',
                'category' => 'Caducidad FEFO',
                'title' => "{$sanitaryBlockedCount} lote(s) vencido(s) o en cuarentena",
                'detail' => "Capital retenido/perdido de {$this->formatCop($m['quarantine_expired_value'])} ({$fefo['expired_count']} vencido(s), {$fefo['quarantined_count']} en cuarentena).",
                'impact' => $this->formatCop($m['quarantine_expired_value']),
                'action_label' => 'Revisar cuarentena',
                'to' => '/stock/alertas',
            ];
        }

        if ($fefo['expiring_soon_count'] > 0) {
            $nextBatch = collect($fefo['batches'])->first(fn ($b) => ! $b['is_quarantined'] && $b['days_left'] >= 0);
            $nextTxt = $nextBatch ? " Próximo: {$nextBatch['ingredient_name']} ({$nextBatch['batch_code']}, {$nextBatch['days_left']}d)." : '';
            $items[] = [
                'id' => 'fefo_soon',
                'priority' => 3,
                'severity' => 'high',
                'severity_label' => 'Alta',
                'category' => 'Rotación FEFO (≤7d)',
                'title' => "{$fefo['expiring_soon_count']} lote(s) próximo(s) a vencer en ≤ 7 días",
                'detail' => "Valor expuesto total {$this->formatCop($fefo['value_at_risk'])}.{$nextTxt}",
                'impact' => "{$fefo['expiring_soon_count']} lote(s)",
                'action_label' => 'Priorizar salida',
                'to' => '/stock/alertas',
            ];
        }

        if ($stock['low_stock_count'] > 0) {
            $topLow = collect($stock['low_stock_items'])->take(3)->map(fn ($i) => $i['name'])->implode(', ');
            $items[] = [
                'id' => 'low_stock',
                'priority' => 4,
                'severity' => 'high',
                'severity_label' => 'Alta',
                'category' => 'Stock / Reposición',
                'title' => "{$stock['low_stock_count']} insumo(s) en quiebre o bajo mínimo",
                'detail' => $topLow ? "Afectados: {$topLow}." : 'Requiere orden de compra o tanda de producción.',
                'impact' => "{$stock['low_stock_count']} ref.",
                'action_label' => 'Ver inventario',
                'to' => '/stock',
            ];
        }

        if ($canLogistics && $routes['unassigned_pending_orders'] > 0) {
            $items[] = [
                'id' => 'unassigned_orders',
                'priority' => 5,
                'severity' => 'high',
                'severity_label' => 'Alta',
                'category' => 'Pedidos B2B',
                'title' => "{$routes['unassigned_pending_orders']} pedido(s) B2B sin asignar a ruta",
                'detail' => 'Pedidos confirmados en espera de consolidación por zona y conductor.',
                'impact' => "{$routes['unassigned_pending_orders']} pedido(s)",
                'action_label' => 'Consolidar rutas',
                'to' => '/delivery',
            ];
        }

        if ($canLogistics && ($cash['pending_cash_total'] > 0 || $cash['unreconciled_transfers_amount'] > 0)) {
            $items[] = [
                'id' => 'pending_cash_bank',
                'priority' => 6,
                'severity' => 'medium',
                'severity_label' => 'Media',
                'category' => 'Caja & Bancos',
                'title' => "{$this->formatCop($cash['pending_cash_total'])} por arquear + {$this->formatCop($cash['unreconciled_transfers_amount'])} QR/Transf.",
                'detail' => "{$cash['pending_groups_count']} turno(s) pendiente(s) de arqueo y {$cash['unreconciled_transfers_count']} transferencia(s) por conciliar.",
                'impact' => $this->formatCop($cash['pending_cash_total'] + $cash['unreconciled_transfers_amount']),
                'action_label' => 'Ir a arqueo',
                'to' => '/delivery/cobro',
            ];
        }

        if ($canLeakage && $m['leakages_total'] > 0) {
            $items[] = [
                'id' => 'economic_leakages',
                'priority' => 7,
                'severity' => $m['leakages_total'] > 500000 ? 'high' : 'medium',
                'severity_label' => $m['leakages_total'] > 500000 ? 'Alta' : 'Media',
                'category' => 'Fugas / Mermas',
                'title' => "Fugas operativas acumuladas por {$this->formatCop($m['leakages_total'])}",
                'detail' => "Incluye mermas piso ({$this->formatCop($m['floor_waste_cost'])}), tandas WIP ({$this->formatCop($m['production_variance_cost'])}) y devoluciones ({$this->formatCop($m['returns_refund_cost'])}).",
                'impact' => $this->formatCop($m['leakages_total']),
                'action_label' => 'Auditar mermas',
                'to' => $role === User::ROLE_SUPERVISOR_PRODUCCION ? '/cost/mermas' : '/reports',
            ];
        }

        if ($canIncidents && $routes['open_incidents_count'] > $routes['sos_alerts_count']) {
            $otherInc = $routes['open_incidents_count'] - $routes['sos_alerts_count'];
            $items[] = [
                'id' => 'route_incidents',
                'priority' => 8,
                'severity' => 'medium',
                'severity_label' => 'Media',
                'category' => 'Novedades Ruta',
                'title' => "{$otherInc} novedad(es) logística(s) abierta(s)",
                'detail' => 'Incidencias operativas de entrega reportadas por conductores.',
                'impact' => "{$otherInc} caso(s)",
                'action_label' => 'Ver novedades',
                'to' => '/delivery/incidencias',
            ];
        }

        usort($items, fn ($a, $b) => $a['priority'] <=> $b['priority']);

        return [
            'count' => count($items),
            'critical_count' => count(array_filter($items, fn ($i) => $i['severity'] === 'critical')),
            'high_count' => count(array_filter($items, fn ($i) => $i['severity'] === 'high')),
            'items' => $items,
            'metrics' => $m,
        ];
    }

    public function generateExecutiveReport(User $user, string $reportType = 'general'): array
    {
        $role = (string) $user->role;
        $type = in_array($reportType, ['general', 'financiero', 'inventario_fefo', 'mermas_produccion', 'logistica_caja'], true)
            ? $reportType
            : 'general';

        $m = $this->computeMoneyMetrics();
        $dateTag = now()->format('Ymd_Hi');

        if ($type === 'financiero') {
            $moneyRep = $this->getMoneyAndLeakageReport($user);
            $title = 'Reporte Ejecutivo Financiero, Flujo de Dinero y Fugas';
            $headers = ['Concepto / Rubro', 'Bloque', 'Detalle Operativo', 'Monto COP', 'Participación'];
            $rows = $moneyRep['rows'];
            $kpis = [
                ['label' => 'Ventas B2B conf.', 'value' => $this->formatCop($m['confirmed_sales'])],
                ['label' => 'Por cobrar / conciliar', 'value' => $this->formatCop($m['pending_collection_total'])],
                ['label' => 'Capital bodega + WIP', 'value' => $this->formatCop($m['committed_total'])],
                ['label' => 'Fugas acumuladas', 'value' => $this->formatCop($m['leakages_total'])],
            ];
            $links = [
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
            ];
            $summary = "Reporte financiero generado: ventas B2B confirmadas {$this->formatCop($m['confirmed_sales'])}, cartera/recaudo por conciliar {$this->formatCop($m['pending_collection_total'])} y fugas por {$this->formatCop($m['leakages_total'])}.";
        } elseif ($type === 'inventario_fefo') {
            $title = 'Reporte de Inventario Valorizado, Quiebres y Matriz FEFO';
            $headers = ['Tipo', 'Código / Lote', 'Insumo / Producto', 'Saldo / Mínimo', 'Vencimiento / Estado', 'Valor COP'];
            $rows = [];
            foreach ($m['_fefo']['batches'] as $b) {
                $rows[] = [
                    'Lote FEFO',
                    $b['batch_code'],
                    $b['ingredient_name'],
                    $this->formatQuantityText($b['quantity'], 'weight', $b['unit']),
                    ($b['expiration_date'] ?? '—') . ' · ' . $b['risk_label'],
                    $this->formatCop($b['value_cop']),
                ];
            }
            foreach ($m['_stock']['low_stock_items'] as $low) {
                $rows[] = [
                    'Bajo mínimo',
                    $low['sku'] ?? 'SIN-SKU',
                    $low['name'],
                    $this->formatQuantityText($low['available'], 'weight', $low['unit']) . ' / mín ' . $this->formatQuantityText($low['min_stock'], 'weight', $low['unit']),
                    'Déficit: ' . $this->formatQuantityText($low['deficit'], 'weight', $low['unit']),
                    $this->formatCop(0),
                ];
            }
            $kpis = [
                ['label' => 'Inventario apto', 'value' => $this->formatCop($m['apt_inventory_value'])],
                ['label' => 'Bajo mínimo', 'value' => (string) $m['_stock']['low_stock_count']],
                ['label' => 'Lotes alerta FEFO', 'value' => (string) $m['_fefo']['total_batches']],
                ['label' => 'Cuarentena / Venc.', 'value' => $this->formatCop($m['quarantine_expired_value'])],
            ];
            $links = [
                ['label' => 'Control de Stock & Lotes', 'to' => '/stock'],
                ['label' => 'Matriz FEFO', 'to' => '/stock/alertas'],
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
            ];
            $summary = "Reporte de bodega generado: capital apto {$this->formatCop($m['apt_inventory_value'])}, {$m['_stock']['low_stock_count']} artículo(s) bajo mínimo y {$m['_fefo']['total_batches']} lote(s) en vigilancia FEFO.";
        } elseif ($type === 'mermas_produccion') {
            $waste = $this->getWasteAndProductionReport();
            $title = 'Reporte de Mermas en Planta y Rendimiento de Tandas WIP';
            $headers = ['Origen', 'Código / SKU', 'Detalle', 'Cantidad Merma', 'Impacto Económico', 'Fecha'];
            $rows = array_map(fn ($r) => [
                $r['source'],
                $r['code'],
                $r['detail'],
                $this->formatQuantityText($r['waste_qty'], 'weight', $r['unit']),
                $this->formatCop($r['impact_cop']),
                $r['date'] ?? '—',
            ], $waste['records']);
            $kpis = [
                ['label' => 'Mermas en piso', 'value' => $this->formatCop($m['floor_waste_cost'])],
                ['label' => 'Sobrecosto WIP', 'value' => $this->formatCop($m['production_variance_cost'])],
                ['label' => 'Merma física WIP', 'value' => number_format($waste['physical_waste_kg'], 2, ',', '.') . ' kg'],
                ['label' => 'Merma invisible WIP', 'value' => number_format($waste['invisible_waste_kg'], 2, ',', '.') . ' kg'],
            ];
            $links = [
                ['label' => 'P&G y Cierres', 'to' => '/cost/cierre'],
                ['label' => 'Registro de Mermas', 'to' => '/cost/mermas'],
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
            ];
            $summary = "Reporte de planta generado: mermas de piso por {$this->formatCop($m['floor_waste_cost'])} y desviación WIP acumulada de {$this->formatCop($m['production_variance_cost'])}.";
        } elseif ($type === 'logistica_caja') {
            $title = 'Reporte de Despachos B2B, Rutas y Recaudo en Calle';
            $headers = ['Tipo', 'Código / Conductor', 'Zona / Detalle', 'Estado / Pedidos', 'Efectivo / Monto', 'Digital QR'];
            $rows = [];
            foreach ($m['_routes']['routes'] as $r) {
                $rows[] = [
                    'Ruta',
                    $r['route_code'] . ' (' . $r['driver_name'] . ')',
                    $r['delivery_zone'],
                    "{$r['status_label']} ({$r['delivered_stops']}/{$r['total_stops']})",
                    $this->formatCop($r['amount']),
                    '—',
                ];
            }
            foreach ($m['_cash']['pending_groups'] as $g) {
                $rows[] = [
                    'Arqueo pendiente',
                    $g['route_code'] . ' (' . $g['driver_name'] . ')',
                    $g['delivery_zone'],
                    $g['orders_count'] . ' pedido(s)',
                    $this->formatCop($g['expected_cash']),
                    $this->formatCop($g['digital_total']),
                ];
            }
            $kpis = [
                ['label' => 'Rutas en curso', 'value' => (string) $m['_routes']['active_routes_count']],
                ['label' => 'Pedidos sin ruta', 'value' => (string) $m['_routes']['unassigned_pending_orders']],
                ['label' => 'Efectivo por arquear', 'value' => $this->formatCop($m['pending_cash_total'])],
                ['label' => 'QR sin conciliar', 'value' => $this->formatCop($m['unreconciled_transfers_amount'])],
            ];
            $links = [
                ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
                ['label' => 'S.O.S. y Novedades', 'to' => '/delivery/incidencias'],
            ];
            $summary = "Reporte logístico generado: {$m['_routes']['active_routes_count']} ruta(s) activas, {$m['_routes']['unassigned_pending_orders']} pedido(s) sin asignar y {$this->formatCop($m['pending_cash_total'])} en efectivo por arquear.";
        } else {
            // Consolidado general adaptado por rol RBAC
            $title = 'Reporte Consolidado Gerencial de Planta y Finanzas';
            $headers = ['Bloque', 'Indicador Clave', 'Estado Actual / Conteo', 'Valor COP', 'Observación'];
            $rows = [];
            if (in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_CONTADOR], true)) {
                $rows[] = ['Finanzas', 'Ventas B2B confirmadas', 'Pedidos entregados o pagados', $this->formatCop($m['confirmed_sales']), 'Ingreso comercial acumulado'];
                $rows[] = ['Finanzas', 'Efectivo en calle + QR pendiente', "{$m['_cash']['pending_groups_count']} turno(s) · {$m['_cash']['unreconciled_transfers_count']} QR", $this->formatCop($m['pending_cash_total'] + $m['unreconciled_transfers_amount']), 'Pendiente de cierre/conciliación'];
                $rows[] = ['Finanzas', 'Cartera crédito abierta', 'Pedidos crédito por cobrar', $this->formatCop($m['open_credit_receivables']), 'Saldo pendiente'];
            }
            $rows[] = ['Bodega & FEFO', 'Inventario apto valorizado', "{$m['_stock']['active_batches_count']} lote(s) · {$m['_stock']['low_stock_count']} bajo mín.", $this->formatCop($m['apt_inventory_value']), 'Stock disponible en cava y secos'];
            $rows[] = ['Bodega & FEFO', 'Lotes en riesgo FEFO / bloqueo', "{$m['_fefo']['total_batches']} lote(s) alerta", $this->formatCop($m['_fefo']['value_at_risk']), "{$m['_fefo']['expired_count']} venc. · {$m['_fefo']['quarantined_count']} cuar."];
            if (in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_PRODUCCION, User::ROLE_CONTADOR], true)) {
                $rows[] = ['Producción', 'Tandas WIP activas & OC pendientes', "{$m['wip_orders_count']} WIP · {$m['pending_po_count']} OC", $this->formatCop($m['wip_production_value'] + $m['pending_purchases_value']), 'Capital comprometido en planta'];
                $rows[] = ['Fugas Planta', 'Mermas piso + sobrecosto tandas', 'FloorWaste + desviación BOM', $this->formatCop($m['floor_waste_cost'] + $m['production_variance_cost']), 'Pérdida directa en proceso'];
            }
            if (in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_SUPERVISOR_LOGISTICO, User::ROLE_CONTADOR], true)) {
                $rows[] = ['Logística B2B', 'Operación de rutas y novedades', "{$m['_routes']['active_routes_count']} activas · {$m['_routes']['unassigned_pending_orders']} sin ruta", $this->formatCop($m['active_orders_value']), "{$m['_routes']['open_incidents_count']} novedad(es) · {$m['_routes']['sos_alerts_count']} S.O.S."];
                $rows[] = ['Logística B2B', 'Devoluciones en entrega', 'Reintegros registrados', $this->formatCop($m['returns_refund_cost']), 'Impacto en entregas'];
            }

            $kpis = in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_CONTADOR], true)
                ? [
                    ['label' => 'Ventas B2B conf.', 'value' => $this->formatCop($m['confirmed_sales'])],
                    ['label' => 'Capital comprometido', 'value' => $this->formatCop($m['committed_total'])],
                    ['label' => 'Fugas acumuladas', 'value' => $this->formatCop($m['leakages_total'])],
                    ['label' => 'Alertas FEFO', 'value' => (string) $m['_fefo']['total_batches']],
                ]
                : [
                    ['label' => 'Inventario apto', 'value' => $this->formatCop($m['apt_inventory_value'])],
                    ['label' => 'Alertas FEFO', 'value' => (string) $m['_fefo']['total_batches']],
                    ['label' => 'Bajo mínimo', 'value' => (string) $m['_stock']['low_stock_count']],
                    ['label' => 'Rutas activas', 'value' => (string) $m['_routes']['active_routes_count']],
                ];

            $links = [
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
                ['label' => 'Stock & FEFO', 'to' => '/stock'],
                ['label' => 'P&G y Cierres', 'to' => '/cost/cierre'],
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
            ];
            $summary = "Reporte consolidado general ({$user->role_label}) listo para descarga CSV con indicadores reales de planta, inventario FEFO, rutas y flujo de dinero.";
        }

        $downloadable = $this->buildDownloadableReportPayload("reporte_{$type}_{$dateTag}", $title, $headers, $rows);

        return [
            'report_type' => $type,
            'title' => $title,
            'summary' => $summary,
            'kpis' => $kpis,
            'table' => [
                'title' => $title,
                'headers' => $headers,
                'rows' => array_slice($rows, 0, 15),
            ],
            'downloadable_report' => $downloadable,
            'links' => $links,
        ];
    }

    private function runMoneyAndLeakageAgent(User $user): array
    {
        $report = $this->getMoneyAndLeakageReport($user);
        $m = $report['metrics'];
        $title = 'Radiografía del Flujo de Dinero y Fugas Operativas (COP)';
        $headers = ['Concepto / Rubro', 'Bloque', 'Detalle Operativo', 'Monto COP', 'Participación'];

        $fallbackReply = "Radiografía financiera en tiempo real: hay {$this->formatCop($m['confirmed_sales'])} en ventas B2B confirmadas, {$this->formatCop($m['pending_collection_total'])} por recaudar/conciliar, {$this->formatCop($m['committed_total'])} comprometidos en bodega, compras y WIP, y {$this->formatCop($m['leakages_total'])} en fugas acumuladas ({$report['leakage_vs_sales_pct']}% s/ ventas). Principal fuga: {$report['top_leak_name']} ({$this->formatCop($report['top_leak_value'])}).";

        return [
            'agent' => 'Finanzas & Flujo de Caja',
            'sub_agent_id' => 'finanzas_caja',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Ventas B2B conf.', 'value' => $this->formatCop($m['confirmed_sales'])],
                    ['label' => 'Por cobrar / conciliar', 'value' => $this->formatCop($m['pending_collection_total'])],
                    ['label' => 'Invertido bodega/WIP', 'value' => $this->formatCop($m['committed_total'])],
                    ['label' => 'Fugas acumuladas', 'value' => $this->formatCop($m['leakages_total'])],
                ],
                'table' => [
                    'title' => $title,
                    'headers' => $headers,
                    'rows' => $report['rows'],
                ],
                'downloadable_report' => $this->buildDownloadableReportPayload('flujo_dinero_fugas', $title, $headers, $report['rows']),
                'links' => [
                    ['label' => 'Liquidación & Arqueo Caja', 'to' => '/delivery/cobro'],
                    ['label' => 'P&G y Cierres', 'to' => '/cost/cierre'],
                    ['label' => 'Centro de Reportes', 'to' => '/reports'],
                ],
            ],
        ];
    }

    private function runCriticalPointsMapAgent(User $user): array
    {
        $map = $this->getPlantCriticalPointsMap($user);
        $items = $map['items'];
        $title = 'Mapa Priorizado de Puntos Críticos de Planta y Logística';
        $headers = ['Prioridad', 'Área', 'Hallazgo Crítico', 'Impacto', 'Detalle Operativo'];

        $rows = array_map(fn ($item) => [
            $item['severity_label'],
            $item['category'],
            $item['title'],
            $item['impact'],
            $item['detail'],
        ], $items);

        $fallbackReply = count($items) > 0
            ? "Mapa de puntos críticos ({$user->role_label}): detecté " . count($items) . " frente(s) prioritario(s) ({$map['critical_count']} crítico(s), {$map['high_count']} de prioridad alta). El foco principal es: {$items[0]['title']} — {$items[0]['detail']}"
            : "Estado óptimo para {$user->role_label}: no hay lotes vencidos/en cuarentena, quiebres de stock ni alertas S.O.S. abiertas.";

        return [
            'agent' => 'Centro de Mando Integral',
            'sub_agent_id' => 'centro_mando',
            'fallback_reply' => $fallbackReply,
            'proposed_action' => null,
            'insights' => [
                'kpis' => [
                    ['label' => 'Puntos detectados', 'value' => (string) $map['count']],
                    ['label' => 'Nivel crítico', 'value' => (string) $map['critical_count']],
                    ['label' => 'Prioridad alta', 'value' => (string) $map['high_count']],
                    ['label' => 'Alertas FEFO', 'value' => (string) $map['metrics']['_fefo']['total_batches']],
                ],
                'table' => ! empty($rows) ? [
                    'title' => $title,
                    'headers' => $headers,
                    'rows' => $rows,
                ] : null,
                'downloadable_report' => ! empty($rows)
                    ? $this->buildDownloadableReportPayload('puntos_criticos_planta', $title, $headers, $rows)
                    : null,
                'links' => $this->defaultLinksForRole((string) $user->role),
            ],
        ];
    }

    private function runExecutiveReportAgent(User $user, string $message): array
    {
        $norm = $this->normalizeText($message);
        $reportType = $this->resolveExecutiveReportType($norm);
        $role = (string) $user->role;

        if (! $this->roleAllowsReportType($role, $reportType)) {
            $roleScope = $this->describeRoleScope($role);
            return [
                'agent' => 'Orquestador General',
                'sub_agent_id' => 'orchestrator',
                'fallback_reply' => "Tu rol actual ({$user->role_label}) no tiene autorización para generar el subreporte «{$reportType}». Puedes generar el reporte general o consultar: {$roleScope}.",
                'proposed_action' => null,
                'insights' => [
                    'kpis' => [],
                    'table' => null,
                    'links' => $this->defaultLinksForRole($role),
                ],
            ];
        }

        $report = $this->generateExecutiveReport($user, $reportType);

        return [
            'agent' => 'Centro de Mando Integral',
            'sub_agent_id' => 'centro_mando',
            'fallback_reply' => $report['summary'] . ' Usa el botón «Descargar Reporte (.csv)» para exportar los datos reales en hoja de cálculo.',
            'proposed_action' => null,
            'insights' => [
                'kpis' => $report['kpis'],
                'table' => $report['table'],
                'downloadable_report' => $report['downloadable_report'],
                'links' => $report['links'],
            ],
        ];
    }

    private function buildDownloadableReportPayload(string $slug, string $title, array $headers, array $rows): array
    {
        $cleanSlug = preg_replace('/[^a-z0-9_]+/', '_', strtolower($slug));
        return [
            'filename' => "micromaster_{$cleanSlug}_" . now()->format('Ymd_Hi') . '.csv',
            'title' => $title,
            'generated_at' => now()->format('Y-m-d H:i'),
            'headers' => array_values($headers),
            'rows' => array_values($rows),
            'row_count' => count($rows),
        ];
    }

    private function resolveExecutiveReportType(string $norm): string
    {
        if (preg_match('/\b(financier[ao]s?|finanzas|dinero|caja|fugas?|recaudo|banco|cartera)\b/u', $norm)) {
            return 'financiero';
        }
        if (preg_match('/\b(fefo|inventario|stock|lotes?|caducidad|bodega)\b/u', $norm)) {
            return 'inventario_fefo';
        }
        if (preg_match('/\b(merma|mermas|desperdicios?|produccion|wip|tandas?)\b/u', $norm)) {
            return 'mermas_produccion';
        }
        if (preg_match('/\b(logistic[ao]s?|rutas?|despachos?|entregas?|b2b)\b/u', $norm)) {
            return 'logistica_caja';
        }
        return 'general';
    }

    private function roleAllowsReportType(string $role, string $reportType): bool
    {
        if (in_array($role, [User::ROLE_ADMINISTRADOR, User::ROLE_CONTADOR], true)) {
            return true;
        }
        if ($role === User::ROLE_SUPERVISOR_LOGISTICO) {
            return in_array($reportType, ['general', 'inventario_fefo', 'logistica_caja'], true);
        }
        if ($role === User::ROLE_SUPERVISOR_PRODUCCION) {
            return in_array($reportType, ['general', 'inventario_fefo', 'mermas_produccion'], true);
        }
        return false;
    }

    private function runExecutiveOverviewAgent(User $user): array
    {
        $role = (string) $user->role;

        if ($role === User::ROLE_SUPERVISOR_PRODUCCION) {
            return $this->runCriticalPointsMapAgent($user);
        }

        if ($role === User::ROLE_CONTADOR) {
            return $this->runMoneyAndLeakageAgent($user);
        }

        if ($role === User::ROLE_SUPERVISOR_LOGISTICO) {
            return $this->runCriticalPointsMapAgent($user);
        }

        return $this->runCriticalPointsMapAgent($user);
    }

    // =========================================================================
    // ENRUTAMIENTO NLU DETERMINÍSTICO, RBAC Y CAPA LLM OPCIONAL
    // =========================================================================

    private function classifyInternalIntent(string $norm, ?string $contextModule = null): string
    {
        if (preg_match('/\b(genera|generar|exporta|exportar|descarga|descargar|prepara|preparar|armar|hacer)\b.*\b(reporte|informe|csv|resumen\s+ejecutivo|consolidado)\b/u', $norm)
            || preg_match('/\b(reporte\s+(?:general|ejecutivo|financiero|completo|integral)|informe\s+integral|descargar\s+reporte)\b/u', $norm)) {
            return 'executive_report';
        }
        if (preg_match('/\b(en\s+que\s+se\s+(?:va|esta\s+yendo|gasta)\s+la\s+plata|donde\s+esta\s+(?:el\s+dinero|la\s+plata)|flujo\s+de\s+dinero|flujo\s+de\s+caja|fugas?\s+de\s+dinero|fugas?\s+(?:economicas?|operativas?)|radiografia\s+del\s+dinero|en\s+que\s+se\s+pierde|perdidas?\s+economicas?)\b/u', $norm)) {
            return 'money_leakage';
        }
        if (preg_match('/\b(puntos?\s+criticos?|punto\s+critico|estado\s+de\s+(?:la\s+)?planta|como\s+esta\s+la\s+planta|diagnostico\s+(?:de\s+)?planta|cuellos?\s+de\s+botella|prioridades?\s+(?:de\s+)?hoy|que\s+(?:es\s+)?urgente|alertas?\s+criticas?|mapa\s+critico)\b/u', $norm)) {
            return 'critical_map';
        }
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
                'overview', 'critical_map', 'executive_report', 'fefo_risk', 'stock_summary', 'routes_deliveries',
                'zone_consolidate', 'cash_bank', 'b2b_catalog',
            ],
            User::ROLE_SUPERVISOR_PRODUCCION => [
                'overview', 'critical_map', 'executive_report', 'fefo_risk', 'stock_summary', 'production_scale', 'waste_report',
            ],
            User::ROLE_CONTADOR => [
                'overview', 'money_leakage', 'critical_map', 'executive_report', 'fefo_risk', 'stock_summary', 'waste_report', 'cash_bank', 'b2b_catalog',
            ],
            default => [],
        };

        return in_array($intent, $allowed, true);
    }

    private function describeRoleScope(string $role): string
    {
        return match ($role) {
            User::ROLE_ADMINISTRADOR => 'Acceso total: Centro de Mando, Planta & FEFO, Producción BOM, Logística & Rutas, Finanzas & Flujo de Caja',
            User::ROLE_SUPERVISOR_LOGISTICO => 'Puntos Críticos de Ruta, Inventario FEFO, Pedidos B2B, Consolidación de Zonas, Arqueo de Caja y Reportes Logísticos',
            User::ROLE_SUPERVISOR_PRODUCCION => 'Puntos Críticos de Planta, Matriz FEFO, Stock de Insumos, Simulación BOM, Mermas y Reportes de Producción',
            User::ROLE_CONTADOR => 'Radiografía de Dinero y Fugas, Valorización de Inventario, Impacto de Mermas, Arqueos, Conciliación y Reportes Ejecutivos',
            default => 'Acceso restringido',
        };
    }

    private function defaultLinksForRole(string $role): array
    {
        return match ($role) {
            User::ROLE_SUPERVISOR_PRODUCCION => [
                ['label' => 'Iniciar Tanda WIP', 'to' => '/cost/tandas'],
                ['label' => 'Matriz FEFO', 'to' => '/stock/alertas'],
                ['label' => 'Mermas Planta', 'to' => '/cost/mermas'],
            ],
            User::ROLE_CONTADOR => [
                ['label' => 'Liquidación & Caja', 'to' => '/delivery/cobro'],
                ['label' => 'P&G y Cierres', 'to' => '/cost/cierre'],
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
            ],
            User::ROLE_SUPERVISOR_LOGISTICO => [
                ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                ['label' => 'S.O.S. y Novedades', 'to' => '/delivery/incidencias'],
                ['label' => 'Pedidos B2B', 'to' => '/orders'],
            ],
            default => [
                ['label' => 'Stock & Lotes FEFO', 'to' => '/stock'],
                ['label' => 'Despachos & Rutas', 'to' => '/delivery'],
                ['label' => 'P&G y Cierres', 'to' => '/cost/cierre'],
                ['label' => 'Centro de Reportes', 'to' => '/reports'],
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
