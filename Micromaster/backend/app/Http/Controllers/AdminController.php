<?php

namespace App\Http\Controllers;

use App\Models\ApprovalRequest;
use App\Models\AuditLog;
use App\Models\Batch;
use App\Models\CompanySetting;
use App\Models\DeliveryIncident;
use App\Models\FloorWaste;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\Route as DeliveryRoute;
use App\Models\SystemAlert;
use App\Models\User;
use App\Services\AuditLogService;
use App\Services\InventoryValuationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Password;

class AdminController extends Controller
{
    public function indexUsers(Request $request)
    {
        $users = User::query()
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => $this->serializeUser($u));

        return response()->json([
            'users' => $users,
            'roles' => $this->roleCatalog(),
            'total' => $users->count(),
            'active' => $users->where('status', User::STATUS_ACTIVE)->where('is_active', true)->count(),
            'inactive' => $users->where('status', User::STATUS_ACTIVE)->where('is_active', false)->count(),
            'pending' => $users->where('status', User::STATUS_PENDING)->count(),
            'rejected' => $users->where('status', User::STATUS_REJECTED)->count(),
        ]);
    }

    public function storeUser(Request $request)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:150|unique:users,email',
            'password' => ['required', 'string', Password::min(10)->mixedCase()->numbers()],
            'role' => 'required|string|in:' . implode(',', $this->roleCatalogKeys()),
            'phone' => 'nullable|string|max:40',
            'vehicle' => 'nullable|string|max:60',
            'identity_document' => 'nullable|string|max:40',
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $data['role'],
            'phone' => $data['phone'] ?? null,
            'vehicle' => $data['vehicle'] ?? null,
            'identity_document' => $data['identity_document'] ?? null,
            'status' => User::STATUS_ACTIVE,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
            'is_active' => true,
        ]);

        AuditLogService::log('user.created', 'User', $user->id, null, [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return response()->json([
            'message' => 'Usuario registrado correctamente',
            'user' => $this->serializeUser($user),
        ], 201);
    }

    public function updateUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:120',
            'email' => 'sometimes|required|email|max:150|unique:users,email,' . $user->id,
            'role' => 'sometimes|required|string|in:' . implode(',', $this->roleCatalogKeys()),
            'password' => ['nullable', 'string', Password::min(10)->mixedCase()->numbers()],
            'phone' => 'nullable|string|max:40',
            'vehicle' => 'nullable|string|max:60',
            'identity_document' => 'nullable|string|max:40',
        ]);

        $payload = array_intersect_key($data, array_flip(['name', 'email', 'role', 'phone', 'vehicle', 'identity_document']));

        if (! empty($data['password'])) {
            $payload['password'] = $data['password'];
        }

        if ($user->id === $request->user()->id && isset($payload['role']) && $payload['role'] !== User::ROLE_ADMINISTRADOR) {
            return response()->json(['message' => 'No puedes cambiar tu propio rol de administrador'], 422);
        }

        $oldValues = $user->only(['name', 'email', 'role', 'phone', 'vehicle', 'is_active']);
        $user->update($payload);

        AuditLogService::log('user.updated', 'User', $user->id, $oldValues, array_intersect_key(
            $user->fresh()->only(['name', 'email', 'role', 'phone', 'vehicle', 'is_active']),
            array_flip(['name', 'email', 'role', 'phone', 'vehicle', 'is_active'])
        ));

        return response()->json([
            'message' => 'Usuario actualizado correctamente',
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function toggleUserStatus(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'No puedes desactivar tu propia cuenta'], 422);
        }

        if ($user->isPending()) {
            return response()->json([
                'message' => 'Esta cuenta está pendiente de aprobación: apruébala o recházala primero.',
            ], 422);
        }

        $oldActive = (bool) $user->is_active;
        $user->is_active = ! $user->is_active;
        $user->save();

        if (! $user->is_active) {
            DB::table('personal_access_tokens')->where('tokenable_id', $user->id)->delete();
        }

        AuditLogService::log(
            $user->is_active ? 'user.reactivated' : 'user.deactivated',
            'User',
            $user->id,
            ['is_active' => $oldActive],
            ['is_active' => (bool) $user->is_active]
        );

        return response()->json([
            'message' => $user->is_active ? 'Usuario reactivado' : 'Usuario inactivado',
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function emergencyRevoke(Request $request, User $user)
    {
        if (! Gate::allows('admin.emergency_revoke')) {
            return $this->forbidden();
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'No puedes ejecutar revocación de emergencia sobre tu propia cuenta.'], 422);
        }

        $data = $request->validate([
            'reason' => 'nullable|string|max:240',
        ]);

        $result = DB::transaction(function () use ($user, $data) {
            $oldValues = [
                'is_active' => (bool) $user->is_active,
                'role' => $user->role,
            ];

            $user->is_active = false;
            $user->save();

            $revokedTokens = DB::table('personal_access_tokens')
                ->where('tokenable_id', $user->id)
                ->delete();

            AuditLogService::log('user.emergency_revoke', 'User', $user->id, $oldValues, [
                'is_active' => false,
                'revoked_tokens' => $revokedTokens,
                'reason' => $data['reason'] ?? 'Suspensión inmediata desde Centro de Control',
            ]);

            return $revokedTokens;
        });

        return response()->json([
            'message' => "Switch de Emergencia aplicado: {$user->name} bloqueado y {$result} sesión(es) revocadas al instante.",
            'revoked_tokens' => $result,
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function pendingUsers()
    {
        $users = User::query()
            ->where('status', User::STATUS_PENDING)
            ->orderBy('created_at')
            ->get()
            ->map(fn (User $u) => $this->serializeUser($u));

        return response()->json([
            'users' => $users,
            'pending' => $users->count(),
        ]);
    }

    public function approveUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if (! $user->isPending()) {
            return response()->json([
                'message' => "Esta solicitud ya fue resuelta (estado: {$user->status_label}).",
            ], 422);
        }

        $data = $request->validate([
            'role' => 'nullable|string|in:' . implode(',', $this->roleCatalogKeys()),
        ]);

        $assignedRole = $data['role'] ?? $user->requested_role ?: $user->role;

        $user->update([
            'status' => User::STATUS_ACTIVE,
            'is_active' => true,
            'role' => $assignedRole,
            'approved_at' => now(),
            'approved_by' => $request->user()->id,
            'rejection_reason' => null,
        ]);

        AuditLogService::log('user.approved', 'User', $user->id, ['status' => User::STATUS_PENDING], [
            'status' => User::STATUS_ACTIVE,
            'role' => $assignedRole,
        ]);

        return response()->json([
            'message' => "Usuario aprobado. {$user->name} ya puede iniciar sesión como {$user->fresh()->role_label}.",
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function rejectUser(Request $request, User $user)
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        if (! $user->isPending()) {
            return response()->json([
                'message' => "Esta solicitud ya fue resuelta (estado: {$user->status_label}).",
            ], 422);
        }

        $data = $request->validate([
            'reason' => 'nullable|string|max:200',
        ]);

        $user->update([
            'status' => User::STATUS_REJECTED,
            'is_active' => false,
            'rejection_reason' => $data['reason'] ?? null,
        ]);

        DB::table('personal_access_tokens')->where('tokenable_id', $user->id)->delete();

        AuditLogService::log('user.rejected', 'User', $user->id, ['status' => User::STATUS_PENDING], [
            'status' => User::STATUS_REJECTED,
            'reason' => $data['reason'] ?? null,
        ]);

        return response()->json([
            'message' => "Solicitud de {$user->name} rechazada.",
            'user' => $this->serializeUser($user->fresh()),
        ]);
    }

    public function showCompany()
    {
        $company = CompanySetting::current();

        return response()->json([
            'company' => [
                'company_name' => $company->company_name,
                'tax_id' => $company->tax_id,
                'warehouse_address' => $company->warehouse_address,
                'phone' => $company->phone,
                'email' => $company->email,
            ],
            'system' => [
                'version' => '2.5.0',
                'environment' => $company->environment ?: 'Produccion',
            ],
        ]);
    }

    public function updateCompany(Request $request)
    {
        if (! Gate::allows('admin.company')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'company_name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:60',
            'warehouse_address' => 'required|string|max:200',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
        ]);

        $company = CompanySetting::current();
        $oldValues = $company->only(['company_name', 'tax_id', 'warehouse_address', 'phone', 'email']);
        $company->update(array_merge($data, ['version' => '2.5.0']));

        AuditLogService::log('company.updated', 'CompanySetting', $company->id, $oldValues, $data);

        return response()->json([
            'message' => 'Perfil de la empresa actualizado correctamente',
            'company' => $company->fresh()->only([
                'company_name', 'tax_id', 'warehouse_address', 'phone', 'email',
            ]),
        ]);
    }

    public function auditLogs(Request $request)
    {
        if (! Gate::allows('admin.audit_logs')) {
            return $this->forbidden();
        }

        $query = AuditLog::with('user:id,name,email,role')
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        if ($request->filled('user_id')) {
            $query->where('user_id', (int) $request->user_id);
        }

        if ($request->filled('from')) {
            $query->whereDate('created_at', '>=', $request->from);
        }

        if ($request->filled('to')) {
            $query->whereDate('created_at', '<=', $request->to);
        }

        if ($request->filled('search')) {
            $s = trim((string) $request->search);
            $query->where(function ($q) use ($s) {
                $q->where('action', 'like', "%{$s}%")
                    ->orWhere('model_type', 'like', "%{$s}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%"));
            });
        }

        $logs = $query->paginate(25);
        $actions = AuditLog::distinct()->orderBy('action')->pluck('action');
        $users = User::orderBy('name')->get(['id', 'name', 'role']);

        return response()->json([
            'logs' => $logs->items(),
            'actions' => $actions,
            'users' => $users,
            'meta' => [
                'total' => $logs->total(),
                'current_page' => $logs->currentPage(),
                'pages' => $logs->lastPage(),
            ],
        ]);
    }

    public function rbacMatrix()
    {
        if (! Gate::allows('admin.users')) {
            return $this->forbidden();
        }

        return response()->json([
            'roles' => $this->roleCatalog(),
            'web_roles' => User::WEB_ROLES,
            'mobile_only_roles' => User::MOBILE_ONLY_ROLES,
        ]);
    }

    public function financialDashboard(Request $request)
    {
        $today = now()->toDateString();

        $cashInStreet = (float) Order::where('payment_method', 'cash')
            ->where('status', '!=', 'cancelled')
            ->whereNull('cash_closure_id')
            ->where(function ($q) use ($today) {
                $q->whereHas('route', function ($rq) {
                    $rq->where('status', DeliveryRoute::STATUS_IN_PROGRESS)
                        ->whereNull('closed_at');
                })->orWhere(function ($dq) use ($today) {
                    $dq->where('status', 'delivered')
                        ->whereDate('updated_at', $today)
                        ->where(function ($sub) {
                            $sub->whereNull('route_id')
                                ->orWhereHas('route', fn ($rq) => $rq->whereNull('closed_at'));
                        });
                });
            })
            ->sum('amount');

        $valuation = InventoryValuationService::getValuation();
        $inventoryValue = $valuation['available_value'];
        $dailyWasteCost = (float) FloorWaste::whereDate('created_at', $today)->sum('total_cost');

        $pendingUsersCount = User::where('status', User::STATUS_PENDING)->count();
        $pendingApprovalRequests = ApprovalRequest::where('status', ApprovalRequest::STATUS_PENDING)->count();
        $pendingCount = $pendingUsersCount + $pendingApprovalRequests;

        $alerts = $this->buildCriticalAlerts();
        $criticalCount = count(array_filter($alerts, fn ($a) => empty($a['dismissed'])));

        $routesScope = DeliveryRoute::where(function ($q) use ($today) {
            $q->whereDate('scheduled_date', $today)
                ->orWhere('status', DeliveryRoute::STATUS_IN_PROGRESS)
                ->orWhereDate('closed_at', $today);
        });
        $routesTotal = (clone $routesScope)->count();
        $routesCompleted = (clone $routesScope)->where('status', DeliveryRoute::STATUS_COMPLETED)->count();
        if ($routesTotal === 0) {
            $routesTotal = DeliveryRoute::count();
            $routesCompleted = DeliveryRoute::where('status', DeliveryRoute::STATUS_COMPLETED)->count();
        }

        return response()->json([
            'kpis' => [
                'cash_in_street' => round($cashInStreet, 2),
                'inventory_value' => round($inventoryValue, 2),
                'daily_waste_cost' => round($dailyWasteCost, 2),
                'routes_completed' => $routesCompleted,
                'routes_total' => $routesTotal,
            ],
            'summary' => [
                'pending_approvals_count' => $pendingCount,
                'pending_users_count' => $pendingUsersCount,
                'critical_alerts_count' => $criticalCount,
                'routes_completed' => $routesCompleted,
                'routes_total' => $routesTotal,
                'currency' => 'COP',
                'updated_at' => now()->toIso8601String(),
            ],
        ]);
    }

    public function approvals(Request $request)
    {
        $allApprovals = $this->getApprovalsFromDatabase();
        $approvals = $allApprovals;
        $filter = $request->query('status');

        if ($filter && $filter !== 'all') {
            $approvals = array_values(array_filter($approvals, fn ($a) => ($a['status'] ?? 'PENDING') === $filter));
        }

        return response()->json([
            'approvals' => $approvals,
            'pending_count' => count(array_filter($allApprovals, fn ($a) => ($a['status'] ?? 'PENDING') === 'PENDING')),
        ]);
    }

    public function actionApproval(Request $request, $id)
    {
        if (! Gate::allows('admin.approvals')) {
            return $this->forbidden();
        }

        $action = $request->input('action');
        $comment = (string) $request->input('comment', '');

        if (! in_array($action, ['approve', 'reject'], true)) {
            return response()->json(['error' => 'Acción inválida. Debe ser approve o reject.'], 422);
        }

        if (str_starts_with((string) $id, 'user-')) {
            $userId = (int) substr((string) $id, 5);
            $targetUser = User::find($userId);
            if (! $targetUser) {
                return response()->json(['error' => 'Usuario pendiente no encontrado.'], 404);
            }

            if ($action === 'approve') {
                $targetUser->update([
                    'status' => User::STATUS_ACTIVE,
                    'is_active' => true,
                    'role' => $targetUser->requested_role ?: $targetUser->role,
                    'approved_at' => now(),
                    'approved_by' => $request->user()->id,
                    'rejection_reason' => null,
                ]);
            } else {
                $targetUser->update([
                    'status' => User::STATUS_REJECTED,
                    'is_active' => false,
                    'rejection_reason' => $comment ?: 'Rechazado desde Centro de Aprobaciones',
                ]);
                DB::table('personal_access_tokens')->where('tokenable_id', $targetUser->id)->delete();
            }

            AuditLogService::log(
                $action === 'approve' ? 'user.approved' : 'user.rejected',
                'User',
                $targetUser->id,
                null,
                ['status' => $targetUser->fresh()->status, 'comment' => $comment]
            );

            $fresh = $targetUser->fresh();

            return response()->json([
                'message' => $action === 'approve'
                    ? "Personal autorizado: {$fresh->name} ya puede iniciar sesión."
                    : "Solicitud de {$fresh->name} rechazada.",
                'approval' => $this->mapUserToApprovalItem($fresh),
            ]);
        }

        $approvalRequest = ApprovalRequest::with(['requester', 'reviewer'])->find($id);
        if (! $approvalRequest) {
            return response()->json(['error' => 'Solicitud de aprobación no encontrada.'], 404);
        }

        $oldStatus = $approvalRequest->status;
        $newStatus = $action === 'approve' ? ApprovalRequest::STATUS_APPROVED : ApprovalRequest::STATUS_REJECTED;

        $approvalRequest->update([
            'status' => $newStatus,
            'reviewed_by' => $request->user()->id,
            'admin_comment' => $comment !== '' ? $comment : null,
            'reviewed_at' => now(),
        ]);

        AuditLogService::log(
            'approval_request.' . ($action === 'approve' ? 'approved' : 'rejected'),
            'ApprovalRequest',
            $approvalRequest->id,
            ['status' => $oldStatus],
            ['status' => $newStatus, 'comment' => $comment, 'amount' => (float) $approvalRequest->amount]
        );

        return response()->json([
            'message' => $action === 'approve' ? 'Solicitud autorizada correctamente' : 'Solicitud rechazada',
            'approval' => $this->mapApprovalRequestItem($approvalRequest->fresh(['requester', 'reviewer'])),
        ]);
    }

    public function criticalAlerts(Request $request)
    {
        $alerts = $this->buildCriticalAlerts();

        return response()->json([
            'alerts' => $alerts,
            'active_count' => count(array_filter($alerts, fn ($a) => empty($a['dismissed']))),
        ]);
    }

    public function dismissCriticalAlert(Request $request, $id)
    {
        $idStr = (string) $id;

        if (str_starts_with($idStr, 'sos-')) {
            $incidentId = (int) substr($idStr, 4);
            $incident = DeliveryIncident::find($incidentId);
            if (! $incident) {
                return response()->json(['error' => 'Alerta S.O.S. no encontrada.'], 404);
            }

            $incident->update([
                'status' => DeliveryIncident::STATUS_RESOLVED,
                'resolved_at' => now(),
                'resolution' => $request->input('resolution', 'Alerta S.O.S. atendida desde Centro de Mando'),
            ]);

            AuditLogService::log('alert.sos_resolved', 'DeliveryIncident', $incident->id, ['status' => 'OPEN'], ['status' => 'RESOLVED']);

            return response()->json([
                'message' => 'Alerta S.O.S. marcada como atendida.',
                'alert' => ['id' => $idStr, 'dismissed' => true],
            ]);
        }

        if (str_starts_with($idStr, 'stockout-')) {
            return response()->json([
                'message' => 'Alerta de quiebre de stock reconocida (se resolverá automáticamente al ingresar inventario apto).',
                'alert' => ['id' => $idStr, 'dismissed' => false],
            ]);
        }

        $alertId = str_starts_with($idStr, 'sys-') ? (int) substr($idStr, 4) : (int) $idStr;
        $systemAlert = SystemAlert::find($alertId);
        if (! $systemAlert) {
            return response()->json(['error' => 'Alerta no encontrada.'], 404);
        }

        $systemAlert->update([
            'is_dismissed' => true,
            'dismissed_by' => $request->user()->id,
            'dismissed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Alerta marcada como atendida',
            'alert' => $this->mapSystemAlert($systemAlert->fresh()),
        ]);
    }

    private function getApprovalsFromDatabase(): array
    {
        $dbRequests = ApprovalRequest::with(['requester', 'reviewer'])
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (ApprovalRequest $r) => $this->mapApprovalRequestItem($r))
            ->all();

        $userRequests = User::where(function ($q) {
            $q->where('status', User::STATUS_PENDING)
                ->orWhereNotNull('requested_role');
        })
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (User $u) => $this->mapUserToApprovalItem($u))
            ->all();

        return array_merge($userRequests, $dbRequests);
    }

    private function mapApprovalRequestItem(ApprovalRequest $r): array
    {
        $statusLabel = match ($r->status) {
            ApprovalRequest::STATUS_APPROVED => 'Autorizado',
            ApprovalRequest::STATUS_REJECTED => 'Rechazado',
            default => 'Pendiente de Autorización',
        };

        return [
            'id' => $r->id,
            'event_type' => $r->event_type,
            'title' => $r->title,
            'description' => $r->description,
            'requester_name' => $r->requester?->name ?? 'Sistema MicroMaster',
            'requester_role' => $r->requester?->role_label ?? 'Operación',
            'amount' => (float) $r->amount,
            'target_client' => $r->reference_type ? "{$r->reference_type} #{$r->reference_id}" : '-',
            'details' => $r->description,
            'severity' => $r->severity,
            'status' => $r->status,
            'status_label' => $statusLabel,
            'reference_type' => $r->reference_type,
            'reference_id' => $r->reference_id,
            'admin_comment' => $r->admin_comment,
            'created_at' => ($r->created_at ?? now())->toIso8601String(),
            'reviewed_at' => $r->reviewed_at?->toIso8601String(),
            'reviewed_by' => $r->reviewer?->name,
        ];
    }

    private function mapUserToApprovalItem(User $u): array
    {
        $roleKey = $u->requested_role ?: $u->role;
        $roleLabel = (new User(['role' => $roleKey]))->role_label;

        $mappedStatus = match ($u->status) {
            User::STATUS_PENDING => 'PENDING',
            User::STATUS_REJECTED => 'REJECTED',
            default => 'APPROVED',
        };

        $mappedStatusLabel = match ($mappedStatus) {
            'PENDING' => 'Pendiente de Autorización',
            'REJECTED' => 'Rechazado',
            default => 'Autorizado',
        };

        return [
            'id' => 'user-' . $u->id,
            'event_type' => 'USER_REGISTRATION',
            'title' => "Alta de Personal: {$u->name}",
            'description' => "Solicitud de acceso al sistema MicroMaster como {$roleLabel}.",
            'requester_name' => $u->name,
            'requester_role' => $roleLabel,
            'amount' => 0.00,
            'target_client' => $u->email,
            'details' => 'Documento: ' . ($u->identity_document ?: 'N/A') . ' | Tel: ' . ($u->phone ?: 'N/A') . " | Correo: {$u->email}",
            'severity' => 'HIGH',
            'status' => $mappedStatus,
            'status_label' => $mappedStatusLabel,
            'created_at' => ($u->created_at ?? now())->toIso8601String(),
            'reviewed_at' => $u->approved_at?->toIso8601String(),
            'reviewed_by' => 'Administrador',
        ];
    }

    private function buildCriticalAlerts(): array
    {
        $alerts = [];

        $systemAlerts = SystemAlert::where('is_dismissed', false)
            ->orderByDesc('created_at')
            ->get();

        foreach ($systemAlerts as $sa) {
            $alerts[] = $this->mapSystemAlert($sa);
        }

        $sosIncidents = DeliveryIncident::with(['route:id,route_code,delivery_zone', 'driver:id,name', 'order:id,client_name'])
            ->where('type', DeliveryIncident::TYPE_SOS_ALERT)
            ->where('status', DeliveryIncident::STATUS_OPEN)
            ->orderByDesc('reported_at')
            ->get();

        foreach ($sosIncidents as $inc) {
            $hasCoords = $inc->latitude !== null && $inc->longitude !== null;
            $mapsUrl = $hasCoords ? "https://maps.google.com/?q={$inc->latitude},{$inc->longitude}" : null;

            $routeTag = $inc->route?->route_code ?? ($inc->route_id ? '#' . $inc->route_id : 'Sin Ruta');
            $orderTag = $inc->order_id ? ' · Pedido #PED-' . $inc->order_id : ' · Emergencia en carretera';

            $alerts[] = [
                'id' => 'sos-' . $inc->id,
                'type' => 'SOS_ALERT',
                'title' => 'Emergencia S.O.S. en Ruta ' . $routeTag,
                'message' => $inc->description ?: 'El conductor activó botón de emergencia en ruta.',
                'severity' => 'EMERGENCY',
                'category' => 'LOGÍSTICA / SEGURIDAD',
                'affected_entity' => trim(($inc->driver?->name ?? 'Conductor') . $orderTag),
                'trigger_reason' => 'Alerta S.O.S. reportada desde ruta',
                'latitude' => $inc->latitude !== null ? (float) $inc->latitude : null,
                'longitude' => $inc->longitude !== null ? (float) $inc->longitude : null,
                'maps_url' => $mapsUrl,
                'created_at' => $inc->reported_at?->toIso8601String() ?? now()->toIso8601String(),
                'dismissed' => false,
            ];
        }

        $today = now()->toDateString();
        $aptSums = Batch::where('is_quarantined', false)
            ->whereDate('expiration_date', '>=', $today)
            ->where('quantity', '>', 0)
            ->selectRaw('ingredient_id, SUM(quantity) as total_apt')
            ->groupBy('ingredient_id')
            ->pluck('total_apt', 'ingredient_id');

        $zeroStockIngredients = Ingredient::orderBy('name')->get()->filter(
            fn (Ingredient $ing) => round((float) ($aptSums[$ing->id] ?? 0), 4) <= 0
        );

        foreach ($zeroStockIngredients as $ing) {
            $alerts[] = [
                'id' => 'stockout-' . $ing->id,
                'type' => 'VITAL_STOCK_DEPLETED',
                'title' => "Quiebre de Stock: {$ing->name}",
                'message' => "El stock disponible apto (no vencido y fuera de cuarentena) de {$ing->name} (" . ($ing->sku ?? 'sin SKU') . ') llegó a CERO.',
                'severity' => 'EMERGENCY',
                'category' => 'PRODUCCIÓN & BODEGA',
                'affected_entity' => "{$ing->sku} · {$ing->name}",
                'trigger_reason' => 'Stock apto agotado en MySQL',
                'created_at' => now()->toIso8601String(),
                'dismissed' => false,
            ];
        }

        return $alerts;
    }

    private function mapSystemAlert(SystemAlert $sa): array
    {
        return [
            'id' => 'sys-' . $sa->id,
            'type' => $sa->type,
            'title' => $sa->title,
            'message' => $sa->message,
            'severity' => $sa->severity,
            'category' => $sa->category,
            'affected_entity' => $sa->affected_entity,
            'trigger_reason' => $sa->category,
            'created_at' => ($sa->created_at ?? now())->toIso8601String(),
            'dismissed' => (bool) $sa->is_dismissed,
            'dismissed_at' => $sa->dismissed_at?->toIso8601String(),
        ];
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'identity_document' => $user->identity_document,
            'role' => $user->role,
            'role_label' => $user->role_label,
            'channel' => $user->role_permissions['channel'] ?? 'web',
            'role_permissions' => $user->role_permissions,
            'requested_role' => $user->requested_role,
            'requested_role_label' => $user->requested_role
                ? (new User(['role' => $user->requested_role]))->role_label
                : null,
            'status' => $user->status ?: User::STATUS_ACTIVE,
            'status_label' => $user->status_label,
            'phone' => $user->phone,
            'vehicle' => $user->vehicle,
            'is_active' => (bool) $user->is_active,
            'approved_at' => $user->approved_at?->toIso8601String(),
            'rejection_reason' => $user->rejection_reason,
            'last_login_at' => $user->last_login_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }

    private function roleCatalogKeys(): array
    {
        return array_keys(User::ROLE_PERMISSIONS);
    }

    private function roleCatalog(): array
    {
        return collect(User::ROLE_PERMISSIONS)
            ->map(fn (array $perms, string $key) => [
                'value' => $key,
                'label' => (new User(['role' => $key]))->role_label,
                'channel' => $perms['channel'] ?? 'web',
                'description' => $perms['description'] ?? '',
                'modules' => $perms['modules'] ?? [],
                'read_modules' => $perms['read_modules'] ?? [],
                'can' => $perms['can'] ?? [],
                'abilities' => $perms['abilities'] ?? [],
            ])
            ->values()
            ->all();
    }
}
