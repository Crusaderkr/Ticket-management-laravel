import React, { useState } from "react";
import { router, Head } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";
import { destroy, restore } from "@/actions/App/Http/Controllers/UserController";
import { Trash2, UserPlus, RotateCcw, X } from "lucide-react";

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    role_id: number;
    role?: Role;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
}

interface IndexProps {
    users: User[];
    deletedUsers?: User[];
    auth: {
        user: User;
    };
}

export default function UsersIndex({ users, deletedUsers = [], auth }: IndexProps) {
    const [deletingUserId, setDeletingUserId] = useState<number | null>(null);
    const [restoringUserId, setRestoringUserId] = useState<number | null>(null);
    const [userView, setUserView] = useState<'active' | 'deleted'>('active');

    const handleDelete = async (e: React.MouseEvent, userId: number) => {
        e.stopPropagation();

        if (!confirm('Are you sure you want to delete this user? This action can be undone.')) {
            return;
        }

        setDeletingUserId(userId);
        router.delete(destroy.url({ user: userId }), {
            onSuccess: () => {
                setDeletingUserId(null);
            },
            onError: () => {
                setDeletingUserId(null);
            },
        });
    };

    const handleRestore = async (e: React.MouseEvent, userId: number) => {
        e.stopPropagation();

        setRestoringUserId(userId);
        router.post(restore.url({ id: userId }), {}, {
            onSuccess: () => {
                setRestoringUserId(null);
            },
            onError: () => {
                setRestoringUserId(null);
            },
        });
    };

    const canDelete = (user: User): boolean => {
        return auth.user.id !== user.id;
    };

    return (
        <AppLayout>
            <Head title="Users" />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">
                            <span className="text-sky-400">Users</span> Management
                        </h1>
                        <button
                            onClick={() => router.visit("/users/create")}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-semibold transition"
                        >
                            <UserPlus className="h-5 w-5" />
                            Create User
                        </button>
                    </div>

                    {/* View Toggle */}
                    {deletedUsers.length > 0 && (
                        <div className="mb-6 flex gap-2">
                            <button
                                onClick={() => setUserView('active')}
                                className={`px-4 py-2 rounded-lg font-medium transition ${
                                    userView === 'active'
                                        ? 'bg-sky-500 text-black'
                                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            >
                                Active Users ({users.length})
                            </button>
                            <button
                                onClick={() => setUserView('deleted')}
                                className={`px-4 py-2 rounded-lg font-medium transition ${
                                    userView === 'deleted'
                                        ? 'bg-sky-500 text-black'
                                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                                }`}
                            >
                                Deleted Users ({deletedUsers.length})
                            </button>
                        </div>
                    )}

                    {/* Active Users Table */}
                    {userView === 'active' && (
                        <>
                            {users.length === 0 ? (
                                <div className="bg-slate-800/40 backdrop-blur-lg p-12 rounded-2xl shadow-xl border border-slate-700 text-center">
                                    <p className="text-slate-400 text-lg">No active users found.</p>
                                </div>
                            ) : (
                                <div className="bg-slate-800/40 backdrop-blur-lg rounded-2xl shadow-xl border border-slate-700 overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-slate-700/50">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Name
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Email
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Role
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Created At
                                                    </th>
                                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-700">
                                                {users.map((user) => (
                                                    <tr
                                                        key={user.id}
                                                        className="hover:bg-slate-700/30 transition-colors"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-10 w-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-semibold">
                                                                    {user.name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <span className="font-medium">{user.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-300">
                                                            {user.email}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-sky-500/20 text-sky-400 border border-sky-500/30 capitalize">
                                                                {user.role?.name || 'User'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-400 text-sm">
                                                            {new Date(user.created_at).toLocaleDateString()}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center justify-end gap-2">
                                                                {canDelete(user) ? (
                                                                    <button
                                                                        onClick={(e) => handleDelete(e, user.id)}
                                                                        disabled={deletingUserId === user.id}
                                                                        className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/20 transition disabled:opacity-50"
                                                                        title="Delete user"
                                                                    >
                                                                        <Trash2 className="h-5 w-5" />
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-xs text-slate-500 italic">
                                                                        Cannot delete yourself
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    {/* Deleted Users Table */}
                    {userView === 'deleted' && (
                        <>
                            {deletedUsers.length === 0 ? (
                                <div className="bg-slate-800/40 backdrop-blur-lg p-12 rounded-2xl shadow-xl border border-slate-700 text-center">
                                    <p className="text-slate-400 text-lg">No deleted users found.</p>
                                </div>
                            ) : (
                                <div className="bg-slate-800/40 backdrop-blur-lg rounded-2xl shadow-xl border border-slate-700 overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-slate-700/50">
                                                <tr>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Name
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Email
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Role
                                                    </th>
                                                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">
                                                        Deleted At
                                                    </th>
                                                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">
                                                        Actions
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-700">
                                                {deletedUsers.map((user) => (
                                                    <tr
                                                        key={user.id}
                                                        className="hover:bg-slate-700/30 transition-colors opacity-75"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-10 w-10 rounded-full bg-slate-600 flex items-center justify-center text-white font-semibold">
                                                                    {user.name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <span className="font-medium">{user.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-400">
                                                            {user.email}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-600/20 text-slate-400 border border-slate-600/30 capitalize">
                                                                {user.role?.name || 'User'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-500 text-sm">
                                                            {user.deleted_at
                                                                ? new Date(user.deleted_at).toLocaleDateString()
                                                                : '-'}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center justify-end gap-2">
                                                                <button
                                                                    onClick={(e) => handleRestore(e, user.id)}
                                                                    disabled={restoringUserId === user.id}
                                                                    className="p-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 text-green-400 hover:text-green-300 transition disabled:opacity-50"
                                                                    title="Restore user"
                                                                >
                                                                    {restoringUserId === user.id ? (
                                                                        <X className="h-5 w-5 animate-spin" />
                                                                    ) : (
                                                                        <RotateCcw className="h-5 w-5" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}

