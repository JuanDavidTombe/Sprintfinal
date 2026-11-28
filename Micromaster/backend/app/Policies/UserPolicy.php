<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function manage(User $user): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('admin.users');
    }

    public function emergencyRevoke(User $user, User $target): bool
    {
        return $user->canAccessSystem()
            && $user->hasAbility('admin.emergency_revoke')
            && $user->id !== $target->id;
    }
}
