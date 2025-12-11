import React, { useState, useEffect } from "react";
import { router, Head, useForm } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";
import { destroy } from "@/actions/App/Http/Controllers/TicketController";
import { Trash2, X } from "lucide-react";

interface User {
    id: number;
    name: string;
    email: string;
    role?: {
        id: number;
        name: string;
    };
}

interface Assignment {
    id: number;
    assignedTo: User;
    assignedBy: User;
}

interface Comment {
    id: number;
    comment: string;
    user: User;
    created_at: string;
}

interface Ticket {
    id: number;
    title: string;
    description: string;
    priority: string;
    status: string;
    created_by: number;
    creator?: User;
    assignments?: Assignment[];
    comments?: Comment[];
    created_at: string;
    updated_at: string;
}

interface ShowProps {
    ticket: Ticket;
    users?: User[];
    isPrivileged: boolean;
    auth: {
        user: User;
    };
}

export default function TicketShow({ ticket: initialTicket, users = [], isPrivileged, auth }: ShowProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [showReassignModal, setShowReassignModal] = useState(false);
    const [showRequestReassignModal, setShowRequestReassignModal] = useState(false);
    const [ticket, setTicket] = useState(initialTicket);
    const [deleting, setDeleting] = useState(false);

    // Sync local state with props when they update
    useEffect(() => {
        setTicket(initialTicket);
    }, [initialTicket]);

    const { data: editData, setData: setEditData, put: updateTicket, processing: updating } = useForm({
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
    });

    const { data: commentData, setData: setCommentData, post: addComment, processing: commenting, reset: resetComment } = useForm({
        comment: '',
    });

    const { data: reassignData, setData: setReassignData, post: reassign, processing: reassigning, reset: resetReassign } = useForm({
        assigned_to: '',
    });

    const { data: requestReassignData, setData: setRequestReassignData, post: requestReassign, processing: requesting, reset: resetRequestReassign } = useForm({
        ticket_id: 0,
        reason: '',
    });

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "1":
            case "Low":
                return "bg-green-500/20 text-green-400 border-green-500/30";
            case "2":
            case "Medium":
                return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
            case "3":
            case "High":
                return "bg-red-500/20 text-red-400 border-red-500/30";
            default:
                return "bg-slate-500/20 text-slate-400 border-slate-500/30";
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case "open":
                return "bg-blue-500/20 text-blue-400 border-blue-500/30";
            case "pending":
                return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
            case "closed":
                return "bg-gray-500/20 text-gray-400 border-gray-500/30";
            default:
                return "bg-slate-500/20 text-slate-400 border-slate-500/30";
        }
    };

    const handleEdit = () => {
        setEditData({
            title: ticket.title,
            description: ticket.description,
            priority: ticket.priority,
            status: ticket.status,
        });
        setIsEditing(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        updateTicket(`/tickets/${ticket.id}`, {
            onSuccess: () => {
                setIsEditing(false);
                router.visit(`/tickets/${ticket.id}`, { only: ['ticket'] });
            },
        });
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
    };

    const handleAddComment = (e: React.FormEvent) => {
        e.preventDefault();
        addComment(`/tickets/${ticket.id}/comments`, {
            onSuccess: () => {
                resetComment();
                router.visit(`/tickets/${ticket.id}`, {
                    only: ['ticket'],
                    preserveState: false,
                    preserveScroll: false,
                });
            },
        });
    };

    const handleDelete = () => {
        if (!confirm('Are you sure you want to delete this ticket? This action can be undone.')) {
            return;
        }

        setDeleting(true);
        router.delete(destroy.url({ ticket: ticket.id }), {
            onSuccess: () => {
                router.visit('/tickets');
            },
            onError: () => {
                setDeleting(false);
            },
        });
    };

    const handleReassign = (e: React.FormEvent) => {
        e.preventDefault();
        reassign(`/tickets/${ticket.id}/assign`, {
            onSuccess: () => {
                setShowReassignModal(false);
                resetReassign();
                router.reload();
            },
        });
    };

    const handleRequestReassign = (e: React.FormEvent) => {
        e.preventDefault();
        requestReassign('/reassignments', {
            onSuccess: () => {
                setShowRequestReassignModal(false);
                resetRequestReassign();
                router.reload();
            },
            onError: (errors) => {
                console.error('Reassignment request error:', errors);
            },
        });
    };

    const assignments = ticket.assignments ?? [];
    const assignedUsers = assignments.length > 0
        ? assignments
            .map(a => a.assignedTo?.name)
            .filter((name): name is string => Boolean(name))
            .join(', ') || "Unassigned"
        : "Unassigned";
    const canEdit = isPrivileged || ticket.created_by === auth.user.id || 
                    ticket.assignments?.some(a => a.assignedTo.id === auth.user.id);

    return (
        <AppLayout>
            <Head title={`Ticket: ${ticket.title}`} />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
                <div className="w-full max-w-4xl mx-auto">
                    <div className="mb-6">
                        <button
                            onClick={() => router.visit("/tickets")}
                            className="text-sky-400 hover:text-sky-300 transition mb-4"
                        >
                            ← Back to Tickets
                        </button>
                    </div>

                    <div className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-slate-700">
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex-1 pr-4">
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={editData.title}
                                        onChange={(e) => setEditData('title', e.target.value)}
                                        className="w-full text-3xl font-bold bg-slate-900 border border-slate-700 rounded-lg p-2 text-sky-400 focus:border-sky-400 outline-none"
                                    />
                                ) : (
                                    <h1 className="text-3xl font-bold text-sky-400">
                                        {ticket.title}
                                    </h1>
                                )}
                            </div>
                            <div className="flex gap-2 flex-shrink-0 items-start">
                                {isEditing ? (
                                    <>
                                        <select
                                            value={editData.priority}
                                            onChange={(e) => setEditData('priority', e.target.value)}
                                            className="px-3 py-1 rounded-full text-xs font-medium border bg-slate-900 border-slate-700 text-white focus:border-sky-400 outline-none"
                                        >
                                            <option value="1">Low</option>
                                            <option value="2">Medium</option>
                                            <option value="3">High</option>
                                        </select>
                                        <select
                                            value={editData.status}
                                            onChange={(e) => setEditData('status', e.target.value)}
                                            className="px-3 py-1 rounded-full text-xs font-medium border bg-slate-900 border-slate-700 text-white focus:border-sky-400 outline-none"
                                        >
                                            <option value="open">Open</option>
                                            <option value="pending">Pending</option>
                                            <option value="closed">Closed</option>
                                        </select>
                                    </>
                                ) : (
                                    <>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(
                                                ticket.priority
                                            )}`}
                                        >
                                            {ticket.priority === "1" ? "Low" : ticket.priority === "2" ? "Medium" : ticket.priority === "3" ? "High" : ticket.priority}
                                        </span>
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                                                ticket.status
                                            )}`}
                                        >
                                            {ticket.status}
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>

                        <form onSubmit={handleSave}>
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-300 mb-2">Description</h2>
                                    {isEditing ? (
                                        <textarea
                                            value={editData.description}
                                            onChange={(e) => setEditData('description', e.target.value)}
                                            rows={5}
                                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 outline-none"
                                        />
                                    ) : (
                                        <p className="text-slate-400 whitespace-pre-wrap">
                                            {ticket.description || "No description provided"}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700">
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">Created by</p>
                                        <p className="text-slate-300">{ticket.creator?.name || "Unknown"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">Assigned to</p>
                                        <p className="text-slate-300">{assignedUsers}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">Created at</p>
                                        <p className="text-slate-300">
                                            {new Date(ticket.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-400 mb-1">Last updated</p>
                                        <p className="text-slate-300">
                                            {new Date(ticket.updated_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                {isEditing && (
                                    <div className="flex gap-4 pt-4 border-t border-slate-700">
                                        <button
                                            type="submit"
                                            disabled={updating}
                                            className="px-6 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-black font-semibold transition disabled:opacity-50"
                                        >
                                            {updating ? "Saving..." : "Save Changes"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCancelEdit}
                                            className="px-6 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white transition"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        </form>

                        {!isEditing && (
                            <div className="flex gap-4 pt-6 border-t border-slate-700">
                                {canEdit && (
                                    <button
                                        onClick={handleEdit}
                                        className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition"
                                    >
                                        Edit Ticket
                                    </button>
                                )}
                                {isPrivileged && (
                                    <>
                                        <button
                                            onClick={() => setShowReassignModal(true)}
                                            className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-semibold transition"
                                        >
                                            Reassign
                                        </button>
                                        <button
                                            onClick={handleDelete}
                                            disabled={deleting}
                                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition disabled:opacity-50 disabled:cursor-not-allowed border border-red-500/30"
                                        >
                                            {deleting ? (
                                                <>
                                                    <X className="h-4 w-4 animate-spin" />
                                                    Deleting...
                                                </>
                                            ) : (
                                                <>
                                                    <Trash2 className="h-4 w-4" />
                                                    Delete Ticket
                                                </>
                                            )}
                                        </button>
                                    </>
                                )}
                                {!isPrivileged && (ticket.created_by === auth.user.id || 
                                    ticket.assignments?.some(a => a.assignedTo.id === auth.user.id)) && (
                                    <button
                                        onClick={() => {
                                            setRequestReassignData('ticket_id', ticket.id);
                                            setShowRequestReassignModal(true);
                                        }}
                                        className="px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-black font-semibold transition"
                                    >
                                        Request Reassignment
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="pt-6 border-t border-slate-700 mt-6">
                            <h2 className="text-lg font-semibold text-slate-300 mb-4">Comments</h2>
                            
                            {ticket.comments && ticket.comments.length > 0 && (
                                <div className="space-y-4 mb-6">
                                    {ticket.comments.map((comment) => (
                                        <div
                                            key={comment.id}
                                            className="bg-slate-900/50 p-4 rounded-lg border border-slate-700"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <p className="text-sm font-semibold text-sky-400">
                                                    {comment.user?.name || "Unknown"}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {new Date(comment.created_at).toLocaleString()}
                                                </p>
                                            </div>
                                            <p className="text-slate-300 text-sm whitespace-pre-wrap">
                                                {comment.comment}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <form onSubmit={handleAddComment} className="space-y-4">
                                <textarea
                                    value={commentData.comment}
                                    onChange={(e) => setCommentData('comment', e.target.value)}
                                    rows={3}
                                    placeholder="Add a comment..."
                                    className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 outline-none"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={commenting}
                                    className="px-6 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-semibold transition disabled:opacity-50"
                                >
                                    {commenting ? "Adding..." : "Add Comment"}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reassign Modal for Admin/Manager */}
            {showReassignModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-slate-700">
                        <h3 className="text-xl font-bold text-sky-400 mb-4">Reassign</h3>
                        <form onSubmit={handleReassign}>
                            <div className="mb-4">
                                <label className="block text-slate-300 mb-2">Assign to</label>
                                <select
                                    value={reassignData.assigned_to}
                                    onChange={(e) => setReassignData('assigned_to', e.target.value)}
                                    className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 outline-none"
                                    required
                                >
                                    <option value="">Select User</option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name} ({user.email})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={reassigning}
                                    className="flex-1 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-semibold transition disabled:opacity-50"
                                >
                                    {reassigning ? "Assigning..." : "Assign"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowReassignModal(false);
                                        resetReassign();
                                    }}
                                    className="flex-1 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Request Reassignment Modal for Users */}
            {showRequestReassignModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 rounded-2xl p-6 max-w-md w-full border border-slate-700">
                        <h3 className="text-xl font-bold text-sky-400 mb-4">Request Reassignment</h3>
                        <form onSubmit={handleRequestReassign}>
                            <div className="mb-4">
                                <label className="block text-slate-300 mb-2">Reason</label>
                                <textarea
                                    value={requestReassignData.reason}
                                    onChange={(e) => setRequestReassignData('reason', e.target.value)}
                                    rows={4}
                                    className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 outline-none"
                                    placeholder="Explain why you need this ticket to be reassigned..."
                                    required
                                />
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={requesting}
                                    className="flex-1 px-4 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-400 text-black font-semibold transition disabled:opacity-50"
                                >
                                    {requesting ? "Submitting..." : "Submit Request"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowRequestReassignModal(false);
                                        resetRequestReassign();
                                        setRequestReassignData('ticket_id', ticket.id);
                                    }}
                                    className="flex-1 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
