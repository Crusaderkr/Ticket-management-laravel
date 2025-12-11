<?php

namespace App\Http\Controllers;

use App\Models\Assignment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class AssignmentController extends Controller
{
    use AuthorizesRequests;

    /**
     * Assign a ticket to a user.
     * Only Admin + Manager
     */
    public function store(Request $request, Ticket $ticket)
    {
        $this->authorize('assign', $ticket);

        $validated = $request->validate([
            'assigned_to' => 'required|exists:users,id',
        ]);

        // Create assignment history
        Assignment::create([
            'ticket_id'   => $ticket->id,
            'assigned_by' => Auth::id(),
            'assigned_to' => $validated['assigned_to'],
        ]);

        return redirect()
            ->route('tickets.show', $ticket)
            ->with('success', 'Ticket assigned successfully!');
    }

    /**
     * Update an assignment (e.g., change assigned user)
     */
    public function update(Request $request, Assignment $assignment)
    {
        $ticket = $assignment->ticket;

        $this->authorize('assign', $ticket);

        $validated = $request->validated();


        $assignment->update([
            'assigned_to' => $validated['assigned_to'],
            'notes'       => $validated['notes'] ?? null,
        ]);

        // Sync ticket table
        $ticket->update([
            'assigned_to' => $validated['assigned_to'],
        ]);

        return response()->json([
            'message' => 'Assignment updated successfully',
            'assignment' => $assignment
        ]);
    }

    /**
     * List all assignments for a ticket
     * Admin + Manager see all
     * User sees only theirs
     */
    public function ticketAssignments(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $assignments = Assignment::with(['assignedBy', 'assignedTo'])
            ->where('ticket_id', $ticket->id)
            ->latest()
            ->get();

        return response()->json($assignments);
    }
}
