<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, ...$roles)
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

        if (! in_array($user->role, $roles, true)) {
            return response()->json(['error' => '403 Forbidden: Insufficient permissions'], 403);
        }

        return $next($request);
    }
}
