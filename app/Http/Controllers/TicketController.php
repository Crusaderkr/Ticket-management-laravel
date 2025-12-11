<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTicketRequest;
use App\Models\Assignment;
use App\Models\Ticket;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class TicketController extends Controller
{
    use AuthorizesRequests;

    /**
     * List tickets based on user role.
     * Admin & Manager → see all
     * User → see created by or assigned to them (separated)
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $isPrivileged = in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);

        if ($isPrivileged) {
            // Admin and Manager see all tickets
            $allTickets = Ticket::with(['creator', 'assignments.assignedTo'])
                ->latest()
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            // Get tickets created by this admin/manager
            $createdTickets = Ticket::with(['creator', 'assignments.assignedTo'])
                ->where('created_by', $user->id)
                ->latest()
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            // Get tickets assigned to this admin/manager through assignments
            $assignedTicketIds = \App\Models\Assignment::where('assigned_to', $user->id)
                ->pluck('ticket_id')
                ->toArray();

            $assignedTickets = Ticket::with(['creator', 'assignments.assignedTo'])
                ->whereIn('id', $assignedTicketIds)
                ->latest()
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            // Get deleted tickets for admin/manager
            $deletedTickets = Ticket::onlyTrashed()
                ->with(['creator', 'assignments.assignedTo'])
                ->latest('deleted_at')
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            return Inertia::render('tickets/Index', [
                'allTickets' => $allTickets,
                'createdTickets' => $createdTickets,
                'assignedTickets' => $assignedTickets,
                'deletedTickets' => $deletedTickets,
                'isPrivileged' => true,
            ]);
        } else {
            // Regular users see tickets separated by created vs assigned
            $createdTickets = Ticket::with(['creator', 'assignments.assignedTo'])
                ->where('created_by', $user->id)
                ->latest()
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            // Get tickets assigned to this user through assignments
            $assignedTicketIds = \App\Models\Assignment::where('assigned_to', $user->id)
                ->pluck('ticket_id')
                ->toArray();

            $assignedTickets = Ticket::with(['creator', 'assignments.assignedTo'])
                ->whereIn('id', $assignedTicketIds)
                ->latest()
                ->get()
                ->map(function ($ticket) {
                    return [
                        ...$ticket->toArray(),
                        'assignments' => $ticket->assignments->map(fn ($a) => $a->toArray())->toArray(),
                    ];
                });

            return Inertia::render('tickets/Index', [
                'createdTickets' => $createdTickets,
                'assignedTickets' => $assignedTickets,
                'isPrivileged' => false,
            ]);
        }
    }

    /**
     * Create a ticket.
     * Anyone can create.
     */
    public function showCreateForm()
    {
        return inertia('tickets/Create', [
            'priorities' => [
                ['id' => 1, 'name' => 'Low'],
                ['id' => 2, 'name' => 'Medium'],
                ['id' => 3, 'name' => 'High'],
            ],
            'statuses' => [
                ['id' => 'open', 'name' => 'Open'],
                ['id' => 'pending', 'name' => 'Pending'],
                ['id' => 'closed', 'name' => 'Closed'],
            ],
        ]);
    }

    public function store(StoreTicketRequest $request)
    {
        $validated = $request->validated();

        // Create Ticket
        $ticket = Ticket::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? '',
            'priority' => $validated['priority'],
            'status' => $validated['status'],
            'created_by' => Auth::id(),
        ]);

        // Auto-assign ticket to creator
        Assignment::create([
            'ticket_id' => $ticket->id,
            'assigned_by' => Auth::id(),
            'assigned_to' => Auth::id(),
        ]);

        // Add initial comment if provided
        if (! empty($validated['initial_comment'])) {
            $ticket->comments()->create([
                'user_id' => Auth::id(),
                'comment' => $validated['initial_comment'],
            ]);
        }

        // Redirect to dashboard with success flash message
        return redirect()
            ->route('tickets.index')
            ->with('success', 'Ticket created successfully!');
    }

    /**
     * View a single ticket.
     */
    public function show(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $user = Auth::user();
        $isPrivileged = in_array($user->role_id, [
            config('constants.roles.admin'),
            config('constants.roles.manager'),
        ]);

        $ticket->load(['creator', 'assignments.assignedTo', 'assignments.assignedBy', 'comments.user']);

        // Get all users for reassignment (both admin/manager and regular users need this for request reassignment)
        $users = \App\Models\User::with('role')->get();

        return Inertia::render('tickets/Show', [
            'ticket' => $ticket,
            'users' => $users,
            'isPrivileged' => $isPrivileged,
            'auth' => ['user' => $user],
        ]);
    }

    /**
     * Update a ticket.
     * Admin + Manager → full
     * User → only if creator or assigned
     */
    public function update(Request $request, Ticket $ticket)
    {
        $this->authorize('update', $ticket);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priority' => 'required|in:1,2,3',
            'status' => 'required|in:open,pending,closed',
        ]);

        $ticket->update($validated);

        return redirect()->back()->with('success', 'Ticket updated successfully!');

    }

    /**
     * Soft delete a ticket.
     */
    public function destroy(Ticket $ticket)
    {
        $this->authorize('delete', $ticket);

        $ticket->delete();

        return redirect()
            ->route('tickets.index')
            ->with('success', 'Ticket deleted successfully.');
    }

    /**
     * Restore soft-deleted tickets.
     */
    public function restore($id)
    {
        $ticket = Ticket::onlyTrashed()->findOrFail($id);

        $this->authorize('restore', $ticket);

        $ticket->restore();

        return redirect()
            ->route('tickets.index')
            ->with('success', 'Ticket restored successfully.');
    }

    /**
     * Add a comment to a ticket.
     */
    public function addComment(Request $request, Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $validated = $request->validate([
            'comment' => 'required|string|max:5000',
        ]);

        $comment = $ticket->comments()->create([
            'user_id' => Auth::id(),
            'comment' => $validated['comment'],
        ]);

        $comment->load('user');

        return redirect()
            ->route('tickets.show', $ticket)
            ->with('success', 'Comment added successfully!');
    }
}
