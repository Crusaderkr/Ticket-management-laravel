<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class UserController extends Controller
{
    use AuthorizesRequests;

    /**
     * List all users.
     * Admin only.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);

        $users = User::with('role')
            ->latest()
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role_id' => $user->role_id,
                    'role' => $user->role ? [
                        'id' => $user->role->id,
                        'name' => $user->role->name,
                    ] : null,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                    'deleted_at' => $user->deleted_at,
                ];
            });

        $deletedUsers = User::onlyTrashed()
            ->with('role')
            ->latest('deleted_at')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role_id' => $user->role_id,
                    'role' => $user->role ? [
                        'id' => $user->role->id,
                        'name' => $user->role->name,
                    ] : null,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                    'deleted_at' => $user->deleted_at,
                ];
            });

        return Inertia::render('Users/Index', [
            'users' => $users,
            'deletedUsers' => $deletedUsers,
            'auth' => ['user' => Auth::user()],
        ]);
    }

    /**
     * Show the form for creating a new user.
     * Admin only.
     */
    public function showCreateForm()
    {
        $this->authorize('create', User::class);

        $roles = Role::where('id', '!=', 1)
        ->get()
        ->map(fn($role) => [
            'id' => $role->id,
            'name' => $role->name,
        ]);

        return Inertia::render('Users/Create', [
            'roles' => $roles,
        ]);
    }

    /**
     * Store a newly created user.
     * Admin only.
     */
    public function store(StoreUserRequest $request)
    {
        $this->authorize('create', User::class);

        $validated = $request->validated();
        
        if ($validated['role_id'] == 1) {
        abort(403, 'You cannot create new Admin accounts.');
}

        User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role_id' => $validated['role_id'],
        ]);

        return redirect()
            ->route('users.index')
            ->with('success', 'User created successfully!');
    }

    /**
     * Delete (soft delete) a user.
     * Admin only.
     * Cannot delete themselves.
     */
    public function destroy(User $user)
    {
        $this->authorize('delete', $user);

        $user->delete();

        return redirect()
            ->route('users.index')
            ->with('success', 'User deleted successfully.');
    }

    /**
     * Restore soft-deleted user.
     * Admin only.
     */
    public function restore($id)
    {
        $user = User::onlyTrashed()->findOrFail($id);

        $this->authorize('restore', $user);

        $user->restore();

        return redirect()
            ->route('users.index')
            ->with('success', 'User restored successfully.');
    }
}
