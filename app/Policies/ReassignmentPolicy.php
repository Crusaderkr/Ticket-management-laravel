<?php

namespace App\Policies;

use App\Models\User;
use App\Models\ReassignmentRequest;
use App\Models\Ticket;

class ReassignmentPolicy
{
    /**
     * A user may request reassignment if:
     * - they created the ticket
     * - OR they are assigned to the ticket through assignments
     */
    public function request(User $user, Ticket $ticket): bool
    {
        if ($ticket->created_by === $user->id) {
            return true;
        }

        // Check if user is assigned to the ticket through assignments
        return $ticket->assignments()
            ->where('assigned_to', $user->id)
            ->exists();
    }

    /**
     * Only Admin and Manager can approve or reject.
     */
    public function approve(User $user, ReassignmentRequest $request): bool
    {
         return in_array($user->role_id, [
        config('constants.roles.admin'),
        config('constants.roles.manager'),
    ]);
    }
}
