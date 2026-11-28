<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Client;
use App\Models\CompanySetting;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemLot;
use App\Services\InventoryMovementService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class B2bPortalController extends Controller
{
    private const COMMERCIAL_PRICES = [
        'PT-CHO-001' => 28000.00,
        'PT-CHO-AHU' => 17500.00,
        'PT-LON-001' => 25500.00,
        'PT-SAL-CER' => 21500.00,
        'PT-CAB-001' => 19500.00,
        'PT-JAM-001' => 27500.00,
        'PT-POL-001' => 22000.00,
    ];

    private const CATEGORIES = [
        'Parrilla y Ahumados',
        'Cocidos y Tajables',
    ];

    /**
     * Devuelve el catálogo público de embutidos/productos terminados con stock apto FEFO real.
     */
    public function catalog()
    {
        $today = now()->toDateString();

        $finishedGoods = Ingredient::where('item_type', 'finished_good')
            ->orderBy('sku')
            ->get();

        $batchesByIngredient = Batch::whereIn('ingredient_id', $finishedGoods->pluck('id'))
            ->where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->orderBy('expiration_date', 'asc')
            ->orderBy('id', 'asc')
            ->get()
            ->groupBy('ingredient_id');

        $products = $finishedGoods->map(function (Ingredient $item) use ($batchesByIngredient) {
            $batches = $batchesByIngredient->get($item->id, collect());
            $nearest = $batches->first();

            return [
                'id' => $item->id,
                'sku' => $item->sku,
                'name' => $item->name,
                'category' => $this->resolveCategory($item),
                'unit' => $item->unit,
                'measurement_mode' => $item->measurement_mode,
                'is_variable_weight' => (bool) $item->is_variable_weight,
                'storage_conditions' => $item->storage_conditions,
                'unit_price' => $this->resolveUnitPrice($item),
                'available_stock' => round((float) $batches->sum('quantity'), 4),
                'batch_count' => $batches->count(),
                'nearest_expiration' => $nearest?->expiration_date?->toDateString(),
            ];
        })->values();

        $settings = CompanySetting::first();

        return response()->json([
            'products' => $products,
            'categories' => self::CATEGORIES,
            'zones' => Client::ZONES,
            'currency' => 'COP',
            'company' => $settings ? [
                'name' => $settings->company_name,
                'tax_id' => $settings->tax_id,
                'address' => $settings->warehouse_address,
                'phone' => $settings->phone,
                'email' => $settings->email,
            ] : [
                'name' => 'MICROMASTER B2B',
                'tax_id' => '901.456.789-1',
                'address' => 'Parque Industrial Norte, Bodega 4, Popayán, Cauca',
                'phone' => '+57 602 823 4567',
                'email' => 'contacto@micromaster.com',
            ],
        ]);
    }

    /**
     * Busca un cliente B2B activo por NIT o teléfono WhatsApp y reporta su cupo disponible.
     */
    public function lookupClient(Request $request)
    {
        $data = $request->validate([
            'identifier' => 'required|string|min:3|max:60',
        ]);

        $client = $this->findActiveClientByIdentifier($data['identifier']);

        if (! $client) {
            return response()->json([
                'found' => false,
                'client' => null,
                'message' => 'No se encontró un cliente activo con ese NIT o WhatsApp. Completa los datos para registrarlo al enviar el pedido.',
            ]);
        }

        $usedCredit = $this->calculateUsedCredit($client->id);
        $creditLimit = round((float) $client->credit_limit, 2);
        $availableCredit = max(0.0, round($creditLimit - $usedCredit, 2));

        return response()->json([
            'found' => true,
            'client' => [
                'id' => $client->id,
                'business_name' => $client->business_name,
                'tax_id' => $client->tax_id,
                'client_type' => $client->client_type,
                'delivery_zone' => $client->delivery_zone,
                'address' => $client->address,
                'phone_whatsapp' => $client->phone_whatsapp,
                'email' => $client->email,
                'credit_limit' => $creditLimit,
                'credit_days' => (int) $client->credit_days,
                'used_credit' => $usedCredit,
                'available_credit' => $availableCredit,
            ],
        ]);
    }

    /**
     * Crea un pedido B2B idempotente desde el portal de clientes con reserva y descuento FEFO atómico.
     */
    public function storeOrder(Request $request)
    {
        $data = $request->validate([
            'idempotency_key' => 'nullable|string|max:120',
            'client_id' => 'nullable|integer|exists:clients,id',
            'business_name' => 'required_without:client_id|nullable|string|min:2|max:150',
            'tax_id' => 'nullable|string|max:40',
            'phone_whatsapp' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'delivery_zone' => ['required_without:client_id', 'nullable', Rule::in(Client::ZONES)],
            'destination' => 'required_without:client_id|nullable|string|min:5|max:220',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'items' => 'required|array|min:1',
            'items.*.ingredient_id' => 'required|integer|exists:ingredients,id',
            'items.*.quantity' => 'required|numeric|min:0.0001',
        ]);

        $idempotencyKey = ! empty($data['idempotency_key'])
            ? trim((string) $data['idempotency_key'])
            : null;

        return DB::transaction(function () use ($data, $idempotencyKey) {
            if ($idempotencyKey !== null) {
                $existing = Order::with(['client', 'items.ingredient', 'items.lots.batch'])
                    ->where('idempotency_key', $idempotencyKey)
                    ->lockForUpdate()
                    ->first();

                if ($existing) {
                    return response()->json([
                        'order' => $existing,
                        'order_code' => 'PED-' . $existing->id,
                        'idempotent_hit' => true,
                        'message' => "Pedido #PED-{$existing->id} ya registrado previamente (idempotencia garantizada).",
                    ], 200);
                }
            }

            $clientResolution = $this->resolveOrCreateClientForOrder($data);
            if ($clientResolution instanceof \Illuminate\Http\JsonResponse) {
                return $clientResolution;
            }
            /** @var Client $client */
            $client = $clientResolution;

            // Consolidar cantidades por producto y ordenar ascendente para evitar deadlocks en lockForUpdate
            $requiredByIngredient = [];
            foreach ($data['items'] as $item) {
                $ingId = (int) $item['ingredient_id'];
                $qty = (float) $item['quantity'];
                $requiredByIngredient[$ingId] = round(($requiredByIngredient[$ingId] ?? 0.0) + $qty, 4);
            }
            ksort($requiredByIngredient);

            $ingredientIds = array_keys($requiredByIngredient);
            $ingredients = Ingredient::whereIn('id', $ingredientIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($requiredByIngredient as $ingId => $requiredQty) {
                $ing = $ingredients->get($ingId);
                if (! $ing || $ing->item_type !== 'finished_good') {
                    return response()->json([
                        'error' => 'INVALID_PORTAL_PRODUCT',
                        'message' => 'Uno de los productos seleccionados no está disponible para venta B2B.',
                    ], 422);
                }

                if ($ing->measurement_mode === 'unit' && abs($requiredQty - round($requiredQty)) > 0.0001) {
                    return response()->json([
                        'error' => 'INVALID_UNIT_QUANTITY',
                        'message' => "El producto «{$ing->name}» se despacha por unidad entera.",
                    ], 422);
                }
            }

            $today = now()->toDateString();
            $batchesByIngredient = [];
            $shortages = [];

            foreach ($requiredByIngredient as $ingId => $requiredQty) {
                $ing = $ingredients->get($ingId);
                $batches = Batch::where('ingredient_id', $ingId)
                    ->where('is_quarantined', false)
                    ->whereDate('expiration_date', '>=', $today)
                    ->where('quantity', '>', 0)
                    ->orderBy('expiration_date', 'asc')
                    ->orderBy('id', 'asc')
                    ->lockForUpdate()
                    ->get();

                $availableQty = round((float) $batches->sum('quantity'), 4);
                if ($availableQty + 0.00001 < round($requiredQty, 4)) {
                    $shortages[] = [
                        'ingredient_id' => $ingId,
                        'sku' => $ing->sku,
                        'name' => $ing->name,
                        'unit' => $ing->unit,
                        'required' => round($requiredQty, 4),
                        'available' => $availableQty,
                        'shortage' => round(max(0.0, $requiredQty - $availableQty), 4),
                    ];
                }

                $batchesByIngredient[$ingId] = $batches;
            }

            if (! empty($shortages)) {
                $details = implode('; ', array_map(
                    fn ($s) => "{$s['name']}: solicitado {$s['required']} {$s['unit']}, disponible {$s['available']} {$s['unit']}",
                    $shortages
                ));

                return response()->json([
                    'error' => 'INSUFFICIENT_APT_STOCK',
                    'message' => "Stock apto insuficiente para completar el pedido: {$details}.",
                    'shortages' => $shortages,
                ], 422);
            }

            $totalAmount = 0.0;
            $preparedLines = [];
            foreach ($requiredByIngredient as $ingId => $qty) {
                $ing = $ingredients->get($ingId);
                $unitPrice = $this->resolveUnitPrice($ing);
                $subtotal = round($qty * $unitPrice, 2);
                $totalAmount = round($totalAmount + $subtotal, 2);

                $preparedLines[] = [
                    'ingredient' => $ing,
                    'ingredient_id' => $ingId,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'subtotal' => $subtotal,
                ];
            }

            if ($data['payment_method'] === 'credit') {
                $creditLimit = round((float) $client->credit_limit, 2);
                $usedCredit = $this->calculateUsedCredit($client->id, true);
                $availableCredit = max(0.0, round($creditLimit - $usedCredit, 2));

                if ($creditLimit <= 0) {
                    return response()->json([
                        'error' => 'CREDIT_LIMIT_EXCEEDED',
                        'message' => "El cliente «{$client->business_name}» no cuenta con cupo de crédito B2B aprobado. Selecciona otro método de pago.",
                    ], 422);
                }

                if ($totalAmount > $availableCredit + 0.01) {
                    $fmtAvail = number_format($availableCredit, 0, ',', '.');
                    $fmtTotal = number_format($totalAmount, 0, ',', '.');

                    return response()->json([
                        'error' => 'CREDIT_LIMIT_EXCEEDED',
                        'message' => "El pedido (\$ {$fmtTotal} COP) supera el cupo de crédito disponible (\$ {$fmtAvail} COP) de «{$client->business_name}».",
                    ], 422);
                }
            }

            $destination = ! empty($data['destination'])
                ? trim((string) $data['destination'])
                : $client->address;

            $deliveryZone = ! empty($data['delivery_zone'])
                ? trim((string) $data['delivery_zone'])
                : ($client->delivery_zone ?: 'Centro');

            $creditDays = $data['payment_method'] === 'credit'
                ? (int) ($client->credit_days ?: 30)
                : 0;

            $order = Order::create([
                'route_id' => null,
                'driver_id' => null,
                'client_id' => $client->id,
                'client_name' => $client->business_name,
                'destination' => $destination,
                'delivery_zone' => $deliveryZone,
                'source_channel' => 'b2b_portal',
                'idempotency_key' => $idempotencyKey,
                'amount' => $totalAmount,
                'received_amount' => 0.00,
                'change_due' => 0.00,
                'payment_method' => $data['payment_method'],
                'payment_status' => 'pending',
                'credit_days' => $creditDays,
                'status' => 'pending',
                'otp_code' => str_pad((string) random_int(1000, 9999), 4, '0', STR_PAD_LEFT),
            ]);

            foreach ($preparedLines as $line) {
                /** @var Ingredient $ing */
                $ing = $line['ingredient'];
                $needed = (float) $line['quantity'];

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'ingredient_id' => $ing->id,
                    'quantity_ordered' => $needed,
                    'quantity_dispatched' => 0,
                    'quantity_delivered' => 0,
                    'unit_price' => $line['unit_price'],
                    'unit_cost_snapshot' => round((float) $ing->cost_per_unit, 2),
                    'subtotal' => $line['subtotal'],
                ]);

                $remaining = $needed;
                $totalCost = 0.0;
                $totalDispatched = 0.0;

                foreach ($batchesByIngredient[$ing->id] as $batch) {
                    if ($remaining <= 0.00001) {
                        break;
                    }

                    $batchAvail = (float) $batch->quantity;
                    if ($batchAvail <= 0) {
                        continue;
                    }

                    $take = round(min($remaining, $batchAvail), 4);
                    $batch->quantity = round($batchAvail - $take, 4);
                    $batch->save();

                    $batchUnitCost = round((float) $batch->unit_cost, 2);

                    OrderItemLot::create([
                        'order_item_id' => $orderItem->id,
                        'batch_id' => $batch->id,
                        'quantity_dispatched' => $take,
                        'unit_cost' => $batchUnitCost,
                    ]);

                    InventoryMovementService::record(
                        $batch,
                        'out_sale',
                        $take,
                        'Order',
                        $order->id,
                        "Pedido Portal B2B #PED-{$order->id} ({$client->business_name} · {$batch->batch_code})",
                        null
                    );

                    $totalCost += $take * $batchUnitCost;
                    $totalDispatched = round($totalDispatched + $take, 4);
                    $remaining = round($remaining - $take, 4);
                }

                $orderItem->quantity_dispatched = $totalDispatched;
                $orderItem->unit_cost_snapshot = $totalDispatched > 0
                    ? round($totalCost / $totalDispatched, 2)
                    : round((float) $ing->cost_per_unit, 2);
                $orderItem->save();
            }

            $order->load(['client', 'items.ingredient', 'items.lots.batch']);

            return response()->json([
                'order' => $order,
                'order_code' => 'PED-' . $order->id,
                'idempotent_hit' => false,
                'message' => "Pedido #PED-{$order->id} registrado exitosamente para «{$client->business_name}».",
            ], 201);
        });
    }

    private function resolveCategory(Ingredient $item): string
    {
        return self::resolveCategoryForIngredient($item);
    }

    private function resolveUnitPrice(Ingredient $item): float
    {
        return self::resolveUnitPriceForIngredient($item);
    }

    public static function resolveCategoryForIngredient(Ingredient $item): string
    {
        if (in_array($item->sku, ['PT-SAL-CER', 'PT-JAM-001'], true)) {
            return 'Cocidos y Tajables';
        }

        $nameLower = mb_strtolower((string) $item->name, 'UTF-8');
        if (str_contains($nameLower, 'salchich') || str_contains($nameLower, 'jamón') || str_contains($nameLower, 'jamon') || str_contains($nameLower, 'mortadela')) {
            return 'Cocidos y Tajables';
        }

        return 'Parrilla y Ahumados';
    }

    public static function resolveUnitPriceForIngredient(Ingredient $item): float
    {
        if (isset(self::COMMERCIAL_PRICES[$item->sku])) {
            return self::COMMERCIAL_PRICES[$item->sku];
        }

        return round(((float) $item->cost_per_unit) * 1.24, -2);
    }

    private function normalizeTaxId(?string $taxId): string
    {
        return mb_strtolower((string) preg_replace('/[^a-zA-Z0-9]/', '', (string) $taxId), 'UTF-8');
    }

    private function findActiveClientByIdentifier(string $identifier, bool $lock = false): ?Client
    {
        $clean = trim($identifier);
        $query = fn () => $lock ? Client::where('is_active', true)->lockForUpdate() : Client::where('is_active', true);

        $exactTax = $query()->where('tax_id', $clean)->first();
        if ($exactTax) {
            return $exactTax;
        }

        $normalizedInput = $this->normalizeTaxId($clean);
        if ($normalizedInput !== '') {
            $withTax = $query()->whereNotNull('tax_id')->get();
            foreach ($withTax as $candidate) {
                if ($this->normalizeTaxId($candidate->tax_id) === $normalizedInput) {
                    return $candidate;
                }
            }
        }

        $exactPhone = $query()->where('phone_whatsapp', $clean)->first();
        if ($exactPhone) {
            return $exactPhone;
        }

        $digits = preg_replace('/\D+/', '', $clean);
        if ($digits !== '' && strlen($digits) >= 7) {
            $withPhone = $query()->whereNotNull('phone_whatsapp')->get();
            foreach ($withPhone as $candidate) {
                $cDigits = preg_replace('/\D+/', '', (string) $candidate->phone_whatsapp);
                if ($cDigits !== '' && ($cDigits === $digits || str_ends_with($cDigits, $digits) || str_ends_with($digits, $cDigits))) {
                    return $candidate;
                }
            }
        }

        return null;
    }

    private function resolveOrCreateClientForOrder(array $data)
    {
        if (! empty($data['client_id'])) {
            $client = Client::withTrashed()->lockForUpdate()->find((int) $data['client_id']);
            if (! $client || $client->trashed() || ! $client->is_active) {
                return response()->json([
                    'error' => 'CLIENT_INACTIVE',
                    'message' => 'El cliente seleccionado no se encuentra activo para realizar pedidos.',
                ], 422);
            }

            return $client;
        }

        $cleanTax = ! empty($data['tax_id']) ? trim((string) $data['tax_id']) : null;
        $cleanPhone = ! empty($data['phone_whatsapp']) ? trim((string) $data['phone_whatsapp']) : null;

        if ($cleanTax !== null) {
            $normInput = $this->normalizeTaxId($cleanTax);
            $byTaxAll = Client::withTrashed()->whereNotNull('tax_id')->lockForUpdate()->get();
            foreach ($byTaxAll as $candidate) {
                if ($candidate->tax_id === $cleanTax || ($normInput !== '' && $this->normalizeTaxId($candidate->tax_id) === $normInput)) {
                    if ($candidate->trashed() || ! $candidate->is_active) {
                        return response()->json([
                            'error' => 'CLIENT_INACTIVE',
                            'message' => "El cliente asociado al NIT {$cleanTax} está inactivo o archivado. Comunícate con planta.",
                        ], 422);
                    }

                    return $candidate;
                }
            }
        }

        if ($cleanPhone !== null) {
            $byPhone = $this->findActiveClientByIdentifier($cleanPhone, true);
            if ($byPhone) {
                return $byPhone;
            }
        }

        return Client::create([
            'business_name' => trim((string) $data['business_name']),
            'tax_id' => $cleanTax,
            'client_type' => 'other',
            'delivery_zone' => trim((string) $data['delivery_zone']),
            'address' => trim((string) $data['destination']),
            'phone_whatsapp' => $cleanPhone,
            'email' => ! empty($data['email']) ? trim((string) $data['email']) : null,
            'credit_limit' => 0.00,
            'credit_days' => 0,
            'is_active' => true,
        ]);
    }

    private function calculateUsedCredit(int $clientId, bool $lock = false): float
    {
        $query = Order::where('client_id', $clientId)
            ->where('payment_method', 'credit')
            ->where('status', '!=', 'cancelled')
            ->whereNotIn('payment_status', ['confirmed', 'completed']);

        if ($lock) {
            $query->lockForUpdate();
        }

        return round((float) $query->sum('amount'), 2);
    }
}
