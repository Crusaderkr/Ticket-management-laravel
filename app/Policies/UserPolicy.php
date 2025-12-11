<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /**
     * View all users:
     * - Admin only
     */
    public function viewAny(User $user): bool
    {
        return $user->role_id === config('constants.roles.admin');
    }

    /**
     * Create user:
     * - Admin only
     */
    public function create(User $user): bool
    {
        return $user->role_id === config('constants.roles.admin');
    }

    /**
     * View a user:
     * - Admin can view anyone
     * - Manager can view users below them
     * - User can view only themselves
     */
    public function view(User $user, User $model): bool
    {
        if ($user->role_id === config('constants.roles.admin')) {
            return true;
        }

        if ($user->role_id === config('constants.roles.manager') && $model->role_id >= 3) {
            return true;
        }

        return $user->id === $model->id;
    }

    /**
     * Update user:
     * - Admin can update anyone
     * - User can update themselves
     */
    public function update(User $user, User $model): bool
    {
        if ($user->role_id === config('constants.roles.admin')) {
            return true;
        }

        return $user->id === $model->id;
    }

    /**
     * Delete (soft delete):
     * - Admin only
     * - Cannot delete themselves
     */
    public function delete(User $user, User $model): bool
    {
        return $user->role_id === config('constants.roles.admin') && $user->id !== $model->id;
    }

    /**
     * Restore soft-deleted user:
     * - Admin only
     */
    public function restore(User $user, User $model): bool
    {
        return $user->role_id === config('constants.roles.admin');
    }
}
