<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $query = Client::query()->orderBy('business_name', 'asc');

        if ($request->filled('search')) {
            $s = trim((string) $request->search);
            $query->where(function ($q) use ($s) {
                $q->where('business_name', 'like', "%{$s}%")
                    ->orWhere('tax_id', 'like', "%{$s}%")
                    ->orWhere('phone_whatsapp', 'like', "%{$s}%")
                    ->orWhere('address', 'like', "%{$s}%");
            });
        }

        if ($request->filled('delivery_zone')) {
            $query->where('delivery_zone', $request->delivery_zone);
        }

        if ($request->filled('client_type')) {
            $query->where('client_type', $request->client_type);
        }

        if ($request->boolean('only_active', false)) {
            $query->where('is_active', true);
        }

        return response()->json([
            'clients' => $query->get(),
            'zones' => Client::ZONES,
            'types' => Client::TYPES,
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->canWrite('create')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'business_name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:clients,tax_id',
            'client_type' => 'nullable|in:' . implode(',', Client::TYPES),
            'delivery_zone' => 'nullable|string|max:60',
            'address' => 'required|string|max:220',
            'phone_whatsapp' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'credit_limit' => 'nullable|numeric|min:0',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'is_active' => 'nullable|boolean',
        ]);

        $client = Client::create([
            'business_name' => trim($data['business_name']),
            'tax_id' => ! empty($data['tax_id']) ? trim($data['tax_id']) : null,
            'client_type' => $data['client_type'] ?? 'restaurant',
            'delivery_zone' => ! empty($data['delivery_zone']) ? trim($data['delivery_zone']) : 'Centro',
            'address' => trim($data['address']),
            'phone_whatsapp' => ! empty($data['phone_whatsapp']) ? trim($data['phone_whatsapp']) : null,
            'email' => ! empty($data['email']) ? trim($data['email']) : null,
            'credit_limit' => (float) ($data['credit_limit'] ?? 0),
            'credit_days' => (int) ($data['credit_days'] ?? 0),
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json([
            'client' => $client,
            'message' => "Cliente B2B «{$client->business_name}» registrado correctamente.",
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $this->canWrite('update')) {
            return $this->forbidden();
        }

        $client = Client::findOrFail($id);

        $data = $request->validate([
            'business_name' => 'sometimes|required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:clients,tax_id,' . $client->id,
            'client_type' => 'nullable|in:' . implode(',', Client::TYPES),
            'delivery_zone' => 'nullable|string|max:60',
            'address' => 'sometimes|required|string|max:220',
            'phone_whatsapp' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'credit_limit' => 'nullable|numeric|min:0',
            'credit_days' => 'nullable|integer|min:0|max:365',
            'is_active' => 'nullable|boolean',
        ]);

        foreach (['business_name', 'tax_id', 'delivery_zone', 'address', 'phone_whatsapp', 'email'] as $strField) {
            if (array_key_exists($strField, $data)) {
                $val = $data[$strField];
                $data[$strField] = ($val !== null && trim((string) $val) !== '') ? trim((string) $val) : null;
            }
        }

        $client->fill($data)->save();

        return response()->json([
            'client' => $client->fresh(),
            'message' => "Cliente B2B «{$client->business_name}» actualizado correctamente.",
        ]);
    }

    public function destroy($id)
    {
        if (! $this->canWrite('delete')) {
            return $this->forbidden();
        }

        $client = Client::findOrFail($id);
        $client->delete();

        return response()->json([
            'message' => "Cliente B2B «{$client->business_name}» archivado correctamente.",
        ]);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasReadModuleAccess('orders_delivery')
            || $user->hasReadModuleAccess('reports_simulations')
            || $user->hasAbility('clients.read');
    }

    protected function canWrite(string $action): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return in_array($user->role, ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO'], true)
            && ($user->hasPermission($action) || $user->hasAbility("clients.{$action}"));
    }
}
