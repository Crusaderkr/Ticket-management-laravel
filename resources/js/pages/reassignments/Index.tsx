import React, { useState } from "react";
import { router, Head, useForm } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";

interface User {
    id: number;
    name: string;
    email: string;
}

interface Ticket {
    id: number;
    title: string;
    creator?: User;
}

interface ReassignmentRequest {
    id: number;
    ticket_id: number;
    ticket: Ticket;
    requester: User;
    requestedUser?: User;
    reason: string;
    status: string;
    created_at: string;
}

interface IndexProps {
    reassignments: ReassignmentRequest[];
    users?: User[];
}

export default function ReassignmentsIndex({ reassignments, users = [] }: IndexProps) {
    const [processingId, setProcessingId] = useState<number | null>(null);

    const handleApprove = (reassignment: ReassignmentRequest, assignedTo: string) => {
        if (!assignedTo) {
            alert('Please select a user to assign the ticket to');
            return;
        }

        setProcessingId(reassignment.id);
        router.put(`/reassignments/${reassignment.id}`, {
            status: 'approved',
            assigned_to: assignedTo,
        }, {
            onSuccess: () => {
                setProcessingId(null);
                router.reload();
            },
            onError: (errors) => {
                console.error('Approve error:', errors);
                setProcessingId(null);
            },
        });
    };

    const handleReject = (reassignment: ReassignmentRequest) => {
        setProcessingId(reassignment.id);
        router.put(`/reassignments/${reassignment.id}`, {
            status: 'rejected',
        }, {
            onSuccess: () => {
                setProcessingId(null);
                router.reload();
            },
            onError: (errors) => {
                console.error('Reject error:', errors);
                setProcessingId(null);
            },
        });
    };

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

    if (reassignments.length === 0) {
        return (
            <AppLayout>
                <Head title="Reassignment Requests" />
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
                    <div className="w-full max-w-7xl mx-auto">
                        <div className="mb-6">
                            <button
                                onClick={() => router.visit("/dashboard")}
                                className="text-sky-400 hover:text-sky-300 transition mb-4"
                            >
                                ← Back to Dashboard
                            </button>
                        </div>
                        <h1 className="text-4xl font-bold mb-8">
                            Reassignment <span className="text-sky-400">Requests</span>
                        </h1>
                        <div className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl border border-slate-700 text-center">
                            <p className="text-slate-400">No pending reassignment requests</p>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title="Reassignment Requests" />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
                <div className="w-full max-w-7xl mx-auto">
                    <div className="mb-6">
                        <button
                            onClick={() => router.visit("/dashboard")}
                            className="text-sky-400 hover:text-sky-300 transition mb-4"
                        >
                            ← Back to Dashboard
                        </button>
                    </div>
                    <h1 className="text-4xl font-bold mb-8">
                        Reassignment <span className="text-sky-400">Requests</span>
                    </h1>

                    <div className="grid grid-cols-1 gap-6">
                        {reassignments.map((reassignment) => (
                            <ReassignmentCard
                                key={reassignment.id}
                                reassignment={reassignment}
                                users={users}
                                isProcessing={processingId === reassignment.id}
                                onApprove={handleApprove}
                                onReject={handleReject}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function ReassignmentCard({
    reassignment,
    users,
    isProcessing,
    onApprove,
    onReject,
}: {
    reassignment: ReassignmentRequest;
    users: User[];
    isProcessing: boolean;
    onApprove: (reassignment: ReassignmentRequest, assignedTo: string) => void;
    onReject: (reassignment: ReassignmentRequest) => void;
}) {
    const [selectedUser, setSelectedUser] = useState<string>('');

    return (
        <div className="bg-slate-800/40 backdrop-blur-lg p-6 rounded-2xl border border-slate-700">
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className="text-xl font-semibold text-sky-400 mb-2">
                        {reassignment.ticket.title}
                    </h3>
                    <div className="space-y-2 text-sm text-slate-300">
                        <p>
                            <span className="text-slate-400">Requested by:</span>{" "}
                            {reassignment.requester.name}
                        </p>
                        <p>
                            <span className="text-slate-400">Ticket ID:</span>{" "}
                            #{reassignment.ticket.id}
                        </p>
                        <p>
                            <span className="text-slate-400">Created:</span>{" "}
                            {new Date(reassignment.created_at).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mb-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Reason:</p>
                <p className="text-slate-300 whitespace-pre-wrap">
                    {reassignment.reason}
                </p>
            </div>

            <div className="mb-4">
                <label className="block text-slate-300 mb-2 text-sm">
                    Assign to (required for approval)
                </label>
                <select
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                    disabled={isProcessing}
                    className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 text-white focus:border-sky-400 outline-none disabled:opacity-50"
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
                    onClick={() => onApprove(reassignment, selectedUser)}
                    disabled={isProcessing || !selectedUser}
                    className="flex-1 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-400 text-black font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isProcessing ? "Processing..." : "Approve & Assign"}
                </button>
                <button
                    onClick={() => onReject(reassignment)}
                    disabled={isProcessing}
                    className="flex-1 px-4 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-black font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isProcessing ? "Processing..." : "Reject"}
                </button>
            </div>
        </div>
    );
}

