<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\MicroMasterAgentService;
use Illuminate\Http\Request;

class AiAgentController extends Controller
{
    public function __construct(
        private readonly MicroMasterAgentService $agentService
    ) {}

    /**
     * Endpoint público para el Asistente Comercial B2B en portal-clientes/.
     * Invoca exclusivamente al sub-agente ComercialB2B con consultas reales a MySQL.
     */
    public function publicB2bChat(Request $request)
    {
        $data = $request->validate([
            'message' => 'required|string|min:1|max:1000',
            'client_identifier' => 'nullable|string|max:60',
            'history' => 'nullable|array|max:20',
        ]);

        $response = $this->agentService->handlePublicB2bChat(
            trim((string) $data['message']),
            ! empty($data['client_identifier']) ? trim((string) $data['client_identifier']) : null,
            $data['history'] ?? []
        );

        return response()->json($response);
    }

    /**
     * Endpoint protegido con Sanctum para el Copiloto Operativo Multi-Agente en frontend/.
     * Aplica validación estricta de usuario activo y filtro RBAC por rol web.
     */
    public function internalCopilotBriefing(Request $request)
    {
        $guard = $this->guardWebCopilotUser($request);
        if (! ($guard instanceof User)) {
            return $guard;
        }

        return response()->json($this->agentService->buildAutomaticBriefing($guard));
    }

    public function internalCopilotChat(Request $request)
    {
        $guard = $this->guardWebCopilotUser($request);
        if (! ($guard instanceof User)) {
            return $guard;
        }

        $data = $request->validate([
            'message' => 'required|string|min:1|max:1200',
            'context_module' => 'nullable|string|max:60',
            'history' => 'nullable|array|max:20',
        ]);

        $response = $this->agentService->handleInternalCopilotChat(
            $guard,
            trim((string) $data['message']),
            ! empty($data['context_module']) ? trim((string) $data['context_module']) : null,
            $data['history'] ?? []
        );

        return response()->json($response);
    }

    private function guardWebCopilotUser(Request $request): User|\Illuminate\Http\JsonResponse
    {
        $user = $request->user();

        if (! $user || ! $user->canAccessSystem()) {
            return response()->json([
                'error' => '403 Forbidden: Account suspended or inactive',
                'message' => 'Tu cuenta fue suspendida o inactivada por el Administrador.',
            ], 403);
        }

        if (! in_array($user->role, User::WEB_ROLES, true)) {
            return response()->json([
                'error' => '403 Forbidden: Web Copilot restricted to web roles',
                'message' => 'El Copiloto Operativo Web está reservado para roles administrativos y de supervisión.',
            ], 403);
        }

        return $user;
    }
}
