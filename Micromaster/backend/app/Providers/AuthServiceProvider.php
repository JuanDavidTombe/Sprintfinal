<?php

namespace App\Providers;

use App\Models\Batch;
use App\Models\CashClosure;
use App\Models\User;
use App\Policies\BatchPolicy;
use App\Policies\CashClosurePolicy;
use App\Policies\UserPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    protected $policies = [
        Batch::class => BatchPolicy::class,
        CashClosure::class => CashClosurePolicy::class,
        User::class => UserPolicy::class,
    ];

    public function boot(): void
    {
        $this->registerPolicies();

        $abilities = [
            'inventory.quarantine',
            'inventory.adjust',
            'inventory.snapshot',
            'quality.release',
            'quality.recall',
            'bank.reconcile',
            'cash.close',
            'cash.read',
            'admin.users',
            'admin.approvals',
            'admin.company',
            'admin.emergency_revoke',
            'admin.audit_logs',
            'recipes.deactivate',
            'production.close',
            'routes.close',
            'returns.record',
            'payments.record',
            'driver.deliveries',
        ];

        foreach ($abilities as $ability) {
            Gate::define($ability, fn (User $user) => $user->canAccessSystem() && $user->hasAbility($ability));
        }
    }
}
