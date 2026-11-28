<?php

namespace App\Http\Controllers;

use App\Models\Batch;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\Recipe;
use App\Models\User;
use App\Services\InventoryValuationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        $now = now();
        $user = Auth::guard('sanctum')->user();

        if (! $user) {
            return $this->forbidden();
        }

        $valuation = InventoryValuationService::getValuation();
        $totalInventory = $valuation['available_kg'];
        $totalInventoryValue = $valuation['available_value'];
        $quarantinedInventoryValue = $valuation['quarantined_value'];

        $criticalBatches = Batch::where('expiration_date', '<', $now)->count();
        $warningBatches = Batch::where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))
            ->count();
        $optimalBatches = Batch::where('expiration_date', '>', $now->copy()->addDays(7))->count();

        // total_waste_kg: inventory_movements tipo waste es fuente única (storeFloorWaste ya registra en Kardex)
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $totalWaste = (float) InventoryMovement::where('type', 'waste')
            ->whereBetween('occurred_at', [$startOfMonth, $endOfMonth])
            ->sum('quantity');

        $totalBatches = Batch::count();
        $totalIngredients = Ingredient::count();
        $totalRecipes = Recipe::count();

        $pendingOrders = Order::where('payment_status', 'pending')->count();
        $completedOrders = Order::where('payment_status', 'completed')->count();
        $inTransitOrders = Order::where('status', 'in_transit')->count();
        $totalRevenue = (float) Order::where('payment_status', 'completed')->sum('amount');
        $totalCollected = (float) Order::where('payment_status', 'completed')->sum('amount');

        $expiringThisWeek = Batch::with('ingredient')
            ->where('expiration_date', '>=', $now)
            ->where('expiration_date', '<=', $now->copy()->addDays(7))
            ->orderBy('expiration_date', 'asc')
            ->take(5)
            ->get();

        $pendingUsers = User::where('status', User::STATUS_PENDING)
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'role_label' => $u->role_label,
                'requested_role' => $u->requested_role,
                'created_at' => $u->created_at?->toIso8601String(),
            ]);
        $pendingUsersCount = $pendingUsers->count();

        $modules = $user->role_permissions['modules'] ?? [];

        return response()->json([
            'user' => [
                'role' => $user->role,
                'role_label' => $user->role_label,
                'modules' => $modules,
            ],
            'kpis' => [
                'total_inventory_kg' => round($totalInventory, 2),
                'inventory_unit_breakdown' => $valuation['unit_breakdown'] ?? [],
                'total_inventory_value' => round($totalInventoryValue, 2),
                'quarantined_inventory_value' => round($quarantinedInventoryValue, 2),
                'total_batches' => $totalBatches,
                'total_ingredients' => $totalIngredients,
                'total_recipes' => $totalRecipes,
                'critical_batches' => $criticalBatches,
                'warning_batches' => $warningBatches,
                'optimal_batches' => $optimalBatches,
                'total_waste_kg' => round($totalWaste, 2),
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'in_transit_orders' => $inTransitOrders,
                'total_revenue' => round($totalRevenue, 2),
                'total_collected' => round($totalCollected, 2),
                'pending_users_count' => $pendingUsersCount,
            ],
            'pending_users' => $pendingUsers,
            'alerts' => [
                'expiring_this_week' => $expiringThisWeek,
            ],
            'fefo_matrix' => [
                ['type' => 'Óptimo', 'count' => $optimalBatches, 'color' => '#CCFF00'],
                ['type' => 'Próximo a vencer', 'count' => $warningBatches, 'color' => '#F09163'],
                ['type' => 'Crítico', 'count' => $criticalBatches, 'color' => '#FF0000'],
            ],
        ]);
    }
}
