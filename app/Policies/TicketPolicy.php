<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    /**
     * Anyone can create a ticket
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Viewing rules:
     * - Admin + Manager → can view all tickets
     * - User → can view tickets created by them OR assigned to them
     */
    public function view(User $user, Ticket $ticket): bool
    {
        if (in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ])) {
            return true;
        }

        // Check if user created the ticket
        if ($ticket->created_by === $user->id) {
            return true;
        }

        // Check if user is assigned to the ticket through assignments
        return $ticket->assignments()
            ->where('assigned_to', $user->id)
            ->exists();
    }

    /**
     * Update rules:
     * - Admin + Manager → can update all tickets
     * - User → can update only if assigned to them
     */
    public function update(User $user, Ticket $ticket): bool
    {
        if (in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ])) {
            return true;
        }

        // Check if user is assigned to the ticket through assignments
        return $ticket->assignments()
            ->where('assigned_to', $user->id)
            ->exists();
    }

    /**
     * Delete rules:
     * - Admin + Manager → can delete
     * - User → cannot delete
     */
    public function delete(User $user, Ticket $ticket): bool
    {
        return in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);
    }

    /**
     * Restore soft-deleted ticket:
     * - Admin + Manager
     */
    public function restore(User $user, Ticket $ticket): bool
    {
        return in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);
    }

    /**
     * Assign ticket:
     * - Admin + Manager can assign
     */
    public function assign(User $user, Ticket $ticket): bool
    {
        return in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);
    }

    public function requestReassignment(User $user, Ticket $ticket): bool
    {
        if (in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ])) {
            return true;
        }

        // Check if user created the ticket
        if ($ticket->created_by === $user->id) {
            return true;
        }

        // Check if user is assigned to the ticket through assignments
        return $ticket->assignments()
            ->where('assigned_to', $user->id)
            ->exists();
    }
}
