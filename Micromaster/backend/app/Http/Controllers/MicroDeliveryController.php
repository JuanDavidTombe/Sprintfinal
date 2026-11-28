<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\DeliveryIncident;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Route as DeliveryRoute;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\OrderReturnService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MicroDeliveryController extends Controller
{
    public function orders(Request $request)
    {
        if (! $this->canViewOrders()) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();

        $baseQuery = Order::query()
            ->where('status', '!=', 'cancelled')
            ->when($user && $user->isTransportista(), fn ($q) => $q->where('driver_id', $user->id))
            ->when($request->route_id, fn ($q) => $q->where('route_id', $request->route_id))
            ->when($request->driver_id, fn ($q) => $q->where('driver_id', $request->driver_id))
            ->when($request->payment_method, fn ($q) => $q->where('payment_method', $request->payment_method))
            ->when($request->status, fn ($q) => $q->where('payment_status', $request->status))
            ->when($request->boolean('unclosed_only'), fn ($q) => $q->whereNull('cash_closure_id'));

        $orders = (clone $baseQuery)
            ->with(['route:id,route_code,delivery_zone', 'driver:id,name,vehicle', 'client:id,business_name'])
            ->orderByDesc('id')
            ->paginate(20);

        $summary = [
            'total' => (clone $baseQuery)->count(),
            'cash_total' => round((float) (clone $baseQuery)->where('payment_method', 'cash')->sum('amount'), 2),
            'digital_total' => round((float) (clone $baseQuery)->whereIn('payment_method', ['qr', 'transfer'])->sum('amount'), 2),
            'credit_total' => round((float) (clone $baseQuery)->where('payment_method', 'credit')->sum('amount'), 2),
            'collected' => round((float) (clone $baseQuery)->where('payment_status', 'completed')->sum('amount'), 2),
            'pending' => round((float) (clone $baseQuery)->where('payment_status', 'pending')->sum('amount'), 2),
            'confirmed' => round((float) (clone $baseQuery)->where('payment_status', 'confirmed')->sum('amount'), 2),
        ];

        return response()->json([
            'orders' => $orders->items(),
            'meta' => [
                'total' => $orders->total(),
                'pages' => $orders->lastPage(),
                'current_page' => $orders->currentPage(),
            ],
            'summary' => $summary,
        ]);
    }

    public function updatePayment(Request $request)
    {
        if (! $this->checkModule('orders_delivery') || ! $this->canUpdate()) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'order_id' => 'required|integer|exists:orders,id',
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'received_amount' => 'required|numeric|min:0',
            'reference' => 'nullable|string|max:120',
            'proof_url' => 'nullable|string|max:255',
            'signature_url' => 'nullable|string|max:255',
            'client_event_id' => 'nullable|string|max:100',
            'contingency' => 'sometimes|boolean',
            'contingency_reason' => 'nullable|string|max:500',
        ]);

        if (! empty($data['client_event_id'])) {
            $existingPayment = Payment::with('order')
                ->where('client_event_id', trim((string) $data['client_event_id']))
                ->first();

            if ($existingPayment) {
                return response()->json([
                    'order' => $existingPayment->order,
                    'payment' => $existingPayment,
                    'idempotent_hit' => true,
                    'change_due' => (float) $existingPayment->change_due,
                    'message' => 'Pago ya sincronizado previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $data['order_id']);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        if (! empty($data['contingency'])) {
            if (! $this->canBypass()) {
                return $this->forbidden();
            }
            if (empty($data['contingency_reason'])) {
                return response()->json(['message' => 'El motivo de contingencia es obligatorio'], 422);
            }
        }

        return DB::transaction(function () use ($data, $order, $user) {
            $lockedOrder = Order::lockForUpdate()->findOrFail($order->id);

            $received = round((float) $data['received_amount'], 2);
            $changeDue = round(max(0, $received - (float) $lockedOrder->amount), 2);

            $lockedOrder->payment_method = $data['payment_method'];
            $lockedOrder->received_amount = $received;
            $lockedOrder->change_due = $changeDue;
            $lockedOrder->payment_status = $data['payment_method'] === 'credit' ? 'pending' : 'confirmed';

            if (! empty($data['reference'])) {
                $lockedOrder->bank_reference = trim((string) $data['reference']);
            }
            if (! empty($data['proof_url'])) {
                $lockedOrder->transfer_proof_url = trim((string) $data['proof_url']);
            }
            if (! empty($data['signature_url'])) {
                $lockedOrder->signature_url = trim((string) $data['signature_url']);
            }
            if (! empty($data['contingency'])) {
                $lockedOrder->contingency = true;
                $lockedOrder->contingency_reason = trim((string) $data['contingency_reason']);
            }
            $lockedOrder->save();

            $payment = Payment::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $lockedOrder->route_id,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'method' => $data['payment_method'],
                'amount' => (float) $lockedOrder->amount,
                'received_amount' => $received,
                'change_due' => $changeDue,
                'reference' => ! empty($data['reference']) ? trim((string) $data['reference']) : null,
                'proof_url' => ! empty($data['proof_url']) ? trim((string) $data['proof_url']) : null,
                'signature_url' => ! empty($data['signature_url']) ? trim((string) $data['signature_url']) : null,
                'client_event_id' => ! empty($data['client_event_id']) ? trim((string) $data['client_event_id']) : null,
                'status' => Payment::STATUS_RECORDED,
                'recorded_by' => $user->id,
                'paid_at' => now(),
            ]);

            if (! empty($data['contingency'])) {
                AuditLogService::log('payment.contingency_recorded', 'Payment', $payment->id, null, [
                    'order_id' => $lockedOrder->id,
                    'method' => $data['payment_method'],
                    'amount' => (float) $lockedOrder->amount,
                    'reason' => $lockedOrder->contingency_reason,
                ]);
            }

            return response()->json([
                'order' => $lockedOrder->fresh(),
                'payment' => $payment,
                'message' => $lockedOrder->contingency ? 'Pago registrado por contingencia' : 'Pago registrado exitosamente',
                'change_due' => $changeDue,
            ]);
        });
    }

    public function completeDelivery(Request $request, $id)
    {
        if (! $this->checkAbility('driver.deliveries') && ! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $id);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        if (is_string($request->input('returns'))) {
            $decoded = json_decode($request->input('returns'), true);
            if (is_array($decoded)) {
                $request->merge(['returns' => $decoded]);
            }
        }

        $data = $request->validate([
            'payment_method' => 'required|in:cash,qr,transfer,credit',
            'received_amount' => 'nullable|numeric|min:0',
            'reference' => 'nullable|string|max:120',
            'client_event_id' => 'nullable|string|max:100',
            'pod_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'transfer_proof' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'signature_file' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:4096',
            'signature_base64' => 'nullable|string',
            'returns' => 'nullable|array',
            'returns.*.order_item_id' => 'required|integer|exists:order_items,id',
            'returns.*.quantity_returned' => 'required|numeric|min:0.0001',
            'returns.*.reason' => 'nullable|string|max:200',
            'returns.*.disposition' => 'nullable|in:quarantine,restock,waste',
        ]);

        if (! empty($data['client_event_id'])) {
            $eventId = trim((string) $data['client_event_id']);
            $existingPayment = Payment::with('order.items.ingredient', 'order.returns')
                ->where('client_event_id', $eventId)
                ->first();

            if ($existingPayment) {
                return response()->json([
                    'order' => $existingPayment->order,
                    'payment' => $existingPayment,
                    'returns' => $existingPayment->order?->returns ?? [],
                    'idempotent_hit' => true,
                    'change_due' => (float) $existingPayment->change_due,
                    'message' => 'Entrega ya sincronizada previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        return DB::transaction(function () use ($request, $data, $order, $user) {
            $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($order->id);

            $podUrl = $lockedOrder->pod_photo_url;
            if ($request->hasFile('pod_photo')) {
                $path = $request->file('pod_photo')->store('pod', 'public');
                $podUrl = Storage::url($path);
            }

            $proofUrl = $lockedOrder->transfer_proof_url;
            if ($request->hasFile('transfer_proof')) {
                $path = $request->file('transfer_proof')->store('proofs', 'public');
                $proofUrl = Storage::url($path);
            }

            $signatureUrl = $lockedOrder->signature_url;
            if ($request->hasFile('signature_file')) {
                $path = $request->file('signature_file')->store('signatures', 'public');
                $signatureUrl = Storage::url($path);
            } elseif (! empty($data['signature_base64'])) {
                $storedSig = $this->storeBase64Signature($data['signature_base64'], $lockedOrder->id);
                if ($storedSig) {
                    $signatureUrl = $storedSig;
                }
            }

            $createdReturns = [];
            $returnsInput = $data['returns'] ?? [];

            if (! empty($returnsInput)) {
                $retResult = OrderReturnService::apply($lockedOrder, [
                    'return_type' => 'partial',
                    'reason' => $returnsInput[0]['reason'] ?? 'Devolución parcial registrada en entrega',
                    'disposition' => $returnsInput[0]['disposition'] ?? 'quarantine',
                    'items' => $returnsInput,
                ], $user->id);

                if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                    return $retResult;
                }

                $createdReturns = $retResult['returns'];
                $lockedOrder->refresh();
            } else {
                foreach ($lockedOrder->items as $item) {
                    $deliveredQty = (float) ($item->quantity_dispatched > 0 ? $item->quantity_dispatched : $item->quantity_ordered);
                    $item->quantity_delivered = round($deliveredQty, 4);
                    $item->subtotal = round($deliveredQty * (float) $item->unit_price, 2);
                    $item->save();
                }

                if ($lockedOrder->items->isNotEmpty()) {
                    $lockedOrder->amount = round((float) $lockedOrder->items()->sum('subtotal'), 2);
                }
                $lockedOrder->status = 'delivered';
            }

            $orderAmount = round((float) $lockedOrder->amount, 2);
            $received = isset($data['received_amount']) && $data['received_amount'] !== null
                ? round((float) $data['received_amount'], 2)
                : ($data['payment_method'] === 'credit' ? 0.00 : $orderAmount);
            $changeDue = round(max(0, $received - $orderAmount), 2);

            $lockedOrder->payment_method = $data['payment_method'];
            $lockedOrder->received_amount = $received;
            $lockedOrder->change_due = $changeDue;
            $lockedOrder->pod_photo_url = $podUrl;
            $lockedOrder->transfer_proof_url = $proofUrl;
            $lockedOrder->signature_url = $signatureUrl;

            if (! empty($data['reference'])) {
                $lockedOrder->bank_reference = trim((string) $data['reference']);
            }

            if ($lockedOrder->status !== 'cancelled') {
                $lockedOrder->payment_status = $data['payment_method'] === 'credit' ? 'pending' : 'confirmed';
            }
            $lockedOrder->save();

            $payment = Payment::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $lockedOrder->route_id,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'method' => $data['payment_method'],
                'amount' => $orderAmount,
                'received_amount' => $received,
                'change_due' => $changeDue,
                'reference' => ! empty($data['reference']) ? trim((string) $data['reference']) : null,
                'proof_url' => $proofUrl,
                'signature_url' => $signatureUrl,
                'client_event_id' => ! empty($data['client_event_id']) ? trim((string) $data['client_event_id']) : null,
                'status' => Payment::STATUS_RECORDED,
                'recorded_by' => $user->id,
                'paid_at' => now(),
            ]);

            AuditLogService::log('driver.delivery_completed', 'Order', $lockedOrder->id, null, [
                'payment_id' => $payment->id,
                'payment_method' => $data['payment_method'],
                'amount' => $orderAmount,
                'returns_count' => count($createdReturns),
                'client_event_id' => $data['client_event_id'] ?? null,
            ]);

            $freshOrder = $lockedOrder->fresh(['items.ingredient', 'returns', 'client', 'route']);

            return response()->json([
                'order' => $freshOrder,
                'payment' => $payment,
                'returns' => $createdReturns,
                'change_due' => $changeDue,
                'message' => count($createdReturns) > 0
                    ? "Entrega completada con devolución parcial en #PED-{$lockedOrder->id}."
                    : "Entrega POD y recaudo confirmados para #PED-{$lockedOrder->id}.",
            ], 200);
        });
    }

    public function rejectDelivery(Request $request, $id)
    {
        if (! $this->checkAbility('driver.deliveries') && ! $this->checkModule('orders_delivery')) {
            return $this->forbidden();
        }

        $user = Auth::guard('sanctum')->user();
        $order = Order::findOrFail((int) $id);

        if ($user->isTransportista() && (int) $order->driver_id !== (int) $user->id) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'reason' => 'required|string|max:200',
            'disposition' => 'nullable|in:quarantine,restock,waste',
            'pod_photo' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:8192',
            'client_event_id' => 'nullable|string|max:100',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        if (! empty($data['client_event_id'])) {
            $eventId = trim((string) $data['client_event_id']);
            $existingLog = AuditLog::where('action', 'driver.delivery_rejected')
                ->where('model_id', $order->id)
                ->orderByDesc('id')
                ->take(10)
                ->get()
                ->first(fn (AuditLog $l) => ($l->new_values['client_event_id'] ?? null) === $eventId);

            if ($existingLog) {
                return response()->json([
                    'order' => $order->load(['items.ingredient', 'returns']),
                    'idempotent_hit' => true,
                    'message' => 'Rechazo ya sincronizado previamente (idempotencia confirmada).',
                ], 200);
            }
        }

        return DB::transaction(function () use ($request, $data, $order, $user) {
            $lockedOrder = Order::with(['items.ingredient', 'items.lots.batch', 'returns'])
                ->lockForUpdate()
                ->findOrFail($order->id);

            $podUrl = $lockedOrder->pod_photo_url;
            if ($request->hasFile('pod_photo')) {
                $path = $request->file('pod_photo')->store('pod', 'public');
                $podUrl = Storage::url($path);
                $lockedOrder->pod_photo_url = $podUrl;
                $lockedOrder->save();
            }

            $retResult = OrderReturnService::apply($lockedOrder, [
                'return_type' => 'full_reject',
                'reason' => $data['reason'],
                'disposition' => $data['disposition'] ?? 'quarantine',
            ], $user->id);

            if ($retResult instanceof \Illuminate\Http\JsonResponse) {
                return $retResult;
            }

            $routeId = $lockedOrder->route_id ?: DeliveryRoute::where('driver_id', $lockedOrder->driver_id ?? $user->id)
                ->orderByRaw("FIELD(status,'in_progress','pending','completed')")
                ->orderByDesc('id')
                ->value('id');

            $incident = DeliveryIncident::create([
                'order_id' => $lockedOrder->id,
                'route_id' => $routeId,
                'driver_id' => $lockedOrder->driver_id ?? $user->id,
                'type' => DeliveryIncident::TYPE_CLIENT_REJECTED,
                'description' => $data['reason'],
                'latitude' => $data['latitude'] ?? null,
                'longitude' => $data['longitude'] ?? null,
                'evidence_photo_url' => $podUrl,
                'status' => DeliveryIncident::STATUS_OPEN,
                'reported_at' => now(),
            ]);

            AuditLogService::log('driver.delivery_rejected', 'Order', $lockedOrder->id, null, [
                'incident_id' => $incident->id,
                'reason' => $data['reason'],
                'disposition' => $data['disposition'] ?? 'quarantine',
                'client_event_id' => $data['client_event_id'] ?? null,
            ]);

            return response()->json([
                'order' => $lockedOrder->fresh(['items.ingredient', 'returns', 'client', 'route']),
                'incident' => $incident->toPanelArray(),
                'returns' => $retResult['returns'],
                'message' => $retResult['message'],
            ], 200);
        });
    }

    private function storeBase64Signature(string $raw, int $orderId): ?string
    {
        $ext = 'png';
        $payload = trim($raw);

        if (preg_match('/^data:image\/(png|svg\+xml|jpeg|jpg|webp);base64,(.+)$/is', $payload, $m)) {
            $mimeSubtype = strtolower($m[1]);
            $ext = match ($mimeSubtype) {
                'svg+xml' => 'svg',
                'jpeg', 'jpg' => 'jpg',
                'webp' => 'webp',
                default => 'png',
            };
            $payload = $m[2];
        }

        $binary = base64_decode($payload, true);
        if ($binary === false || strlen($binary) === 0 || strlen($binary) > 4 * 1024 * 1024) {
            return null;
        }

        $filename = 'signatures/sig-order-' . $orderId . '-' . Str::random(8) . '.' . $ext;
        Storage::disk('public')->put($filename, $binary);

        return Storage::url($filename);
    }

    public function drivers()
    {
        if (! $this->checkModule('orders_delivery') && ! $this->checkAbility('cash.read')) {
            return $this->forbidden();
        }
        $drivers = User::where('role', User::ROLE_TRANSPORTISTA)
            ->orWhere('role', User::ROLE_SUPERVISOR_LOGISTICO)
            ->orWhere('role', User::ROLE_ADMINISTRADOR)
            ->get();
        return response()->json(['drivers' => $drivers]);
    }

    protected function canViewOrders(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && ($user->hasModuleAccess('orders_delivery') || $user->hasAbility('cash.read'));
    }

    protected function checkAbility(string $ability): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && $user->hasAbility($ability);
    }

    public function canCreate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('create', $user->role_permissions['can'] ?? [], true);
    }

    public function canUpdate(): bool
    {
        $user = Auth::guard('sanctum')->user();
        return $user && in_array('update', $user->role_permissions['can'] ?? [], true);
    }

    public function canBypass(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }
        return in_array($user->role, [
            User::ROLE_ADMINISTRADOR,
            User::ROLE_SUPERVISOR_LOGISTICO,
            User::ROLE_SUPERVISOR_PRODUCCION,
        ], true);
    }
}
