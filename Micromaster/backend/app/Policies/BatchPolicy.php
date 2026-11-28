<?php

namespace App\Policies;

use App\Models\Batch;
use App\Models\User;

class BatchPolicy
{
    public function quarantine(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('inventory.quarantine');
    }

    public function release(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('quality.release');
    }

    public function recall(User $user, ?Batch $batch = null): bool
    {
        return $user->canAccessSystem() && $user->hasAbility('quality.recall');
    }
}
