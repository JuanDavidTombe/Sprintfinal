<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SupplierController extends Controller
{
    public function index(Request $request)
    {
        if (! $this->canRead()) {
            return $this->forbidden();
        }

        $query = Supplier::query()->orderBy('name', 'asc');

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                    ->orWhere('tax_id', 'like', "%{$s}%")
                    ->orWhere('contact_name', 'like', "%{$s}%");
            });
        }

        if ($request->boolean('only_active', false)) {
            $query->where('is_active', true);
        }

        return response()->json([
            'suppliers' => $query->get(),
        ]);
    }

    public function store(Request $request)
    {
        if (! $this->canWrite('create')) {
            return $this->forbidden();
        }

        $data = $request->validate([
            'name' => 'required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:suppliers,tax_id',
            'sanitary_registry' => 'nullable|string|max:100',
            'contact_name' => 'nullable|string|max:120',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:200',
            'is_active' => 'nullable|boolean',
        ]);

        $supplier = Supplier::create([
            'name' => trim($data['name']),
            'tax_id' => $data['tax_id'] ?? null,
            'sanitary_registry' => $data['sanitary_registry'] ?? null,
            'contact_name' => $data['contact_name'] ?? null,
            'phone' => $data['phone'] ?? null,
            'email' => $data['email'] ?? null,
            'address' => $data['address'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);

        return response()->json([
            'supplier' => $supplier,
            'message' => "Proveedor «{$supplier->name}» registrado correctamente.",
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (! $this->canWrite('update')) {
            return $this->forbidden();
        }

        $supplier = Supplier::findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:150',
            'tax_id' => 'nullable|string|max:40|unique:suppliers,tax_id,' . $supplier->id,
            'sanitary_registry' => 'nullable|string|max:100',
            'contact_name' => 'nullable|string|max:120',
            'phone' => 'nullable|string|max:40',
            'email' => 'nullable|email|max:150',
            'address' => 'nullable|string|max:200',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
        }

        $supplier->fill($data)->save();

        return response()->json([
            'supplier' => $supplier->fresh(),
            'message' => 'Proveedor actualizado correctamente.',
        ]);
    }

    public function destroy($id)
    {
        if (! $this->canWrite('delete')) {
            return $this->forbidden();
        }

        $supplier = Supplier::findOrFail($id);
        $supplier->delete();

        return response()->json([
            'message' => "Proveedor «{$supplier->name}» desactivado/archivado.",
        ]);
    }

    protected function canRead(): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return $user->hasReadModuleAccess('inventory_stock')
            || $user->hasReadModuleAccess('recipes_production')
            || $user->hasReadModuleAccess('reports_simulations');
    }

    protected function canWrite(string $action): bool
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user) {
            return false;
        }

        return in_array($user->role, ['ADMINISTRADOR', 'SUPERVISOR_LOGISTICO'], true)
            && ($user->hasPermission($action) || $user->hasAbility("suppliers.{$action}"));
    }
}
