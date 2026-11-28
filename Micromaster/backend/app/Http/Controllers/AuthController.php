<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    // Control de registro y roles: verifica correo, contrasena y que la cuenta ya este aprobada; si es valido genera el token Sanctum y lo devuelve en JSON junto con los datos del usuario
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if ($user->isPending()) {
            return response()->json([
                'error' => 'Tu cuenta aún está pendiente de aprobación por el Administrador.',
                'status' => User::STATUS_PENDING,
            ], 403);
        }

        if ($user->status === User::STATUS_REJECTED) {
            return response()->json([
                'error' => 'Tu solicitud de registro fue rechazada. Contacta al Administrador de MicroMaster.',
                'status' => User::STATUS_REJECTED,
            ], 403);
        }

        if (! $user->is_active) {
            return response()->json(['error' => 'Usuario inactivo: contacta al administrador'], 403);
        }

        if (strtolower($request->header('X-Client-App', '')) === 'web' && $user->isMobileOnly()) {
            return response()->json([
                'error' => "El rol {$user->role_label} opera exclusivamente desde la aplicación móvil de MicroMaster.",
            ], 403);
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $device = User::describeDevice($request->userAgent());
        $token = $user->createToken($device)->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user->profileArray(),
            'device' => $device,
        ]);
    }

    // Control de registro y roles: elimina el token actual cuando el usuario cierra sesion
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    // Control de registro y roles: devuelve en JSON la sesion activa del usuario y los modulos a los que tiene acceso segun su rol
    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user || ! $user->canAccessSystem()) {
            return response()->json([
                'error' => 'Tu cuenta se encuentra inactiva o suspendida.',
            ], 403);
        }

        return response()->json([
            'user' => array_merge($user->profileArray(), [
                'modules' => $user->role_permissions['modules'] ?? [],
                'default_module' => $this->getDefaultModule($user->role),
            ]),
        ]);
    }

    private function getDefaultModule(string $role): string
    {
        return match ($role) {
            User::ROLE_SUPERVISOR_LOGISTICO => 'stock',
            User::ROLE_SUPERVISOR_PRODUCCION => 'recipes_production',
            User::ROLE_CONTADOR => 'reports_simulations',
            default => 'dashboard',
        };
    }
}
