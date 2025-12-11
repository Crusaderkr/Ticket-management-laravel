<?php

namespace App\Http\Controllers;

use App\Models\ReassignmentRequest;
use App\Models\Ticket;
use App\Models\Assignment;
use Illuminate\Support\Facades\Auth;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Inertia\Inertia;

use App\Http\Requests\StoreReassignmentRequest;
use App\Http\Requests\UpdateReassignmentRequest;

class ReassignmentController extends Controller
{
    use AuthorizesRequests;

    /**
     * List all pending reassignment requests (Admin/Manager only).
     */
    public function index()
    {
        $user = Auth::user();
        $isPrivileged = in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);

        if (!$isPrivileged) {
            abort(403, 'Unauthorized');
        }

        $reassignments = ReassignmentRequest::with(['ticket.creator', 'requester', 'requestedUser'])
            ->where('status', 'pending')
            ->latest()
            ->get();

        // Get all users for assignment dropdown
        $users = \App\Models\User::with('role')->get();

        return Inertia::render('reassignments/Index', [
            'reassignments' => $reassignments,
            'users' => $users,
        ]);
    }

    /**
     * User creates a reassignment request.
     */
    public function store(StoreReassignmentRequest $request)
    {
        $validated = $request->validated();

        // Ensure ticket exists and load relationships
        $ticket = Ticket::with('assignments')->findOrFail($validated['ticket_id']);

        // Authorization using TicketPolicy@requestReassignment
        $this->authorize('requestReassignment', $ticket);

        // Create reassignment request
        $reassign = ReassignmentRequest::create([
            'ticket_id'     => $ticket->id,
            'requested_by'  => Auth::id(),
            'requested_to'  => $validated['requested_to'] ?? null,
            'reason'        => $validated['reason'],
            'status'        => 'pending',
        ]);

        return redirect()->route('tickets.show', $ticket)
            ->with('success', 'Reassignment request created successfully.');
    }

    /**
     * Admin / Manager approves or rejects the reassignment.
     */
    public function update(UpdateReassignmentRequest $request, ReassignmentRequest $reassignmentRequest)
    {
        $validated = $request->validated();

        // Authorization using ReassignmentPolicy@approve
        $this->authorize('approve', $reassignmentRequest);

        // Update reassignment status
        $reassignmentRequest->update([
            'status'      => $validated['status'],
            'approved_by' => Auth::id(),
        ]);

        /**
         * If approved → create assignment record
         */
        if ($validated['status'] === 'approved' && isset($validated['assigned_to'])) {
            $ticket = Ticket::find($reassignmentRequest->ticket_id);

            if ($ticket) {
                // Create assignment record
                Assignment::create([
                    'ticket_id'   => $ticket->id,
                    'assigned_by' => Auth::id(),
                    'assigned_to' => $validated['assigned_to'],
                ]);
            }
        }

        return redirect()->route('reassignments.index')
            ->with('success', 'Reassignment request processed successfully.');
    }
}
