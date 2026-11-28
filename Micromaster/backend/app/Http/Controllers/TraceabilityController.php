<?php

namespace App\Http\Controllers;

use App\Services\AuditLogService;
use App\Services\TraceabilityService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;

class TraceabilityController extends Controller
{
    public function __construct(private TraceabilityService $traceabilityService)
    {
    }

    public function show($code)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $result = $this->traceabilityService->traceBatchByCode((string) $code);

        if (! $result) {
            return response()->json([
                'error' => 'BATCH_NOT_FOUND',
                'message' => "No se encontró ningún lote ni código QR coincidente con «{$code}».",
            ], 404);
        }

        return response()->json($result);
    }

    public function recall(Request $request, $id)
    {
        if (! Gate::allows('quality.recall')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'reason' => 'required|string|min:5|max:240',
        ]);

        $user = Auth::guard('sanctum')->user();
        $result = $this->traceabilityService->executeRecall(
            (int) $id,
            trim($data['reason']),
            $user?->id
        );

        AuditLogService::log('quality.recall_executed', 'Batch', (int) $id, null, [
            'reason' => trim($data['reason']),
            'quarantined_batches_count' => count($result['quarantined_batches'] ?? []),
            'affected_clients_count' => count($result['affected_clients'] ?? []),
        ]);

        return response()->json($result);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasAbility('traceability.read') || in_array($user->role, [
            'ADMINISTRADOR',
            'SUPERVISOR_LOGISTICO',
            'SUPERVISOR_PRODUCCION',
            'CONTADOR',
        ], true);
    }
}
