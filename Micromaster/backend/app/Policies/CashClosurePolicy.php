<?php

namespace App\Policies;

use App\Models\CashClosure;
use App\Models\User;

class CashClosurePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('cash.read');
    }

    public function create(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('cash.close');
    }
}
