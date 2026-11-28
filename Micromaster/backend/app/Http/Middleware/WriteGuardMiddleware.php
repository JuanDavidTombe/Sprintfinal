<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WriteGuardMiddleware
{
    protected const WRITE_ACTIONS = [
        'POST' => 'create',
        'PUT' => 'update',
        'PATCH' => 'update',
        'DELETE' => 'delete',
    ];

    protected const SELF_SERVICE_PREFIXES = ['auth/logout', 'profile'];

    protected const ABILITY_RULES = [
        ['methods' => ['POST'], 'pattern' => '#^reports/reconcile-order/#', 'ability' => 'bank.reconcile'],
        ['methods' => ['POST'], 'pattern' => '#^reports/inventory-snapshots$#', 'ability' => 'inventory.snapshot'],
        ['methods' => ['POST'], 'pattern' => '#^cash-closures$#', 'ability' => 'cash.close'],
        ['methods' => ['DELETE'], 'pattern' => '#^cost/recipes/#', 'ability' => 'recipes.deactivate'],
        ['methods' => ['DELETE'], 'pattern' => '#^suppliers/#', 'ability' => 'suppliers.delete'],
        ['methods' => ['POST'], 'pattern' => '#^traceability/batch/[^/]+/recall$#', 'ability' => 'quality.recall'],
        ['methods' => ['POST', 'PATCH'], 'pattern' => '#^stock/batches/[^/]+/block$#', 'ability' => 'inventory.quarantine'],
        ['methods' => ['POST'], 'pattern' => '#^admin/users/[^/]+/emergency-revoke$#', 'ability' => 'admin.emergency_revoke'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/orders/[^/]+/return$#', 'ability' => 'returns.record'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/routes/[^/]+/close$#', 'ability' => 'routes.close'],
        ['methods' => ['POST'], 'pattern' => '#^delivery/incidents$#', 'ability' => 'driver.incidents'],
        ['methods' => ['PATCH'], 'pattern' => '#^delivery/update-payment$#', 'ability' => 'payments.record'],
        ['methods' => ['POST'], 'pattern' => '#^driver/deliveries/[^/]+/complete$#', 'ability' => 'driver.deliveries'],
        ['methods' => ['POST'], 'pattern' => '#^driver/deliveries/[^/]+/reject$#', 'ability' => 'driver.deliveries'],
    ];

    public function handle(Request $request, Closure $next)
    {
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        if (! $user->canAccessSystem()) {
            return response()->json([
                'error' => '403 Forbidden: Account suspended or inactive',
                'message' => 'Tu cuenta fue suspendida o inactivada por el Administrador.',
            ], 403);
        }

        $method = strtoupper($request->method());
        $action = self::WRITE_ACTIONS[$method] ?? null;
        $cleanPath = preg_replace('#^api(/|$)#', '', $request->path());

        if ($action === null || $this->isSelfService($cleanPath)) {
            return $next($request);
        }

        $requiredAbility = $this->resolveAbilityRule($method, $cleanPath);
        if ($requiredAbility !== null) {
            if (! $user->hasAbility($requiredAbility)) {
                return response()->json([
                    'error' => '403 Forbidden',
                    'message' => "El rol {$user->role} no tiene permiso granular '{$requiredAbility}'.",
                    'role' => $user->role,
                    'required_ability' => $requiredAbility,
                ], 403);
            }

            return $next($request);
        }

        if (! in_array($action, $user->role_permissions['can'] ?? [], true)) {
            return response()->json([
                'error' => '403 Forbidden',
                'message' => "El rol {$user->role} no tiene permiso '{$action}' para esta operación.",
                'role' => $user->role,
                'required_permission' => $action,
            ], 403);
        }

        return $next($request);
    }

    private function isSelfService(string $cleanPath): bool
    {
        foreach (self::SELF_SERVICE_PREFIXES as $prefix) {
            if ($cleanPath === $prefix || str_starts_with($cleanPath, $prefix . '/')) {
                return true;
            }
        }

        return false;
    }

    private function resolveAbilityRule(string $method, string $cleanPath): ?string
    {
        foreach (self::ABILITY_RULES as $rule) {
            if (in_array($method, $rule['methods'], true) && preg_match($rule['pattern'], $cleanPath)) {
                return $rule['ability'];
            }
        }

        return null;
    }
}
