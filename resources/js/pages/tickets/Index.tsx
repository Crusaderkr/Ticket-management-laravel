import React, { useState } from "react";
import { router, Head } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";
import { destroy, restore } from "@/actions/App/Http/Controllers/TicketController";
import { Trash2, RotateCcw, X } from "lucide-react";

interface Ticket {
    id: number;
    title: string;
    description: string;
    priority: string;
    status: string;
    created_by: number;
    deleted_at?: string | null;
    creator?: {
        id: number;
        name: string;
        email: string;
    };
    assignments?: Array<{
        id: number;
        assignedTo: {
            id: number;
            name: string;
            email: string;
        };
    }>;
    created_at: string;
    updated_at: string;
}

interface IndexProps {
    allTickets?: Ticket[];
    deletedTickets?: Ticket[];
    createdTickets?: Ticket[];
    assignedTickets?: Ticket[];
    isPrivileged: boolean;
}

export default function TicketsIndex({
    allTickets,
    deletedTickets,
    createdTickets,
    assignedTickets,
    isPrivileged,
}: IndexProps) {
    const [viewMode, setViewMode] = useState<'created' | 'assigned'>('created');
    const [ticketView, setTicketView] = useState<'all' | 'created' | 'assigned' | 'deleted'>('all');
    const [deletingTicketId, setDeletingTicketId] = useState<number | null>(null);
    const [restoringTicketId, setRestoringTicketId] = useState<number | null>(null);

    const handleTicketClick = (ticketId: number, isDeleted: boolean = false) => {
        if (isDeleted) {
            return; // Don't navigate to deleted tickets
        }
        router.visit(`/tickets/${ticketId}`);
    };

    const handleDelete = async (e: React.MouseEvent, ticketId: number) => {
        e.stopPropagation();
        
        if (!confirm('Are you sure you want to delete this ticket? This action can be undone.')) {
            return;
        }

        setDeletingTicketId(ticketId);
        router.delete(destroy.url({ ticket: ticketId }), {
            onSuccess: () => {
                setDeletingTicketId(null);
            },
            onError: () => {
                setDeletingTicketId(null);
            },
        });
    };

    const handleRestore = async (e: React.MouseEvent, ticketId: number) => {
        e.stopPropagation();

        setRestoringTicketId(ticketId);
        router.post(restore.url({ id: ticketId }), {}, {
            onSuccess: () => {
                setRestoringTicketId(null);
            },
            onError: () => {
                setRestoringTicketId(null);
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

    const TicketCard = ({ 
        ticket, 
        isDeleted = false 
    }: { 
        ticket: Ticket; 
        isDeleted?: boolean;
    }) => {
        const assignments = ticket.assignments ?? [];
        const assignedUsers = assignments.length > 0
            ? assignments
                .map(a => a.assignedTo?.name)
                .filter((name): name is string => Boolean(name))
                .join(', ') || "Unassigned"
            : "Unassigned";

        return (
            <div className="relative group">
                <button
                    onClick={() => handleTicketClick(ticket.id, isDeleted)}
                    disabled={isDeleted}
                    className={`w-full p-6 rounded-xl bg-slate-800/60 backdrop-blur 
                               shadow-xl hover:shadow-2xl transition duration-300 text-left 
                               border ${isDeleted ? 'border-red-500/30 opacity-75 cursor-not-allowed' : 'border-slate-700 hover:border-sky-400'} 
                               group`}
                >
                    <div className="flex items-start justify-between mb-3">
                        <h3 className={`text-lg font-semibold flex-1 pr-4 transition ${
                            isDeleted 
                                ? 'text-red-400' 
                                : 'text-sky-400 group-hover:text-sky-300'
                        }`}>
                            {ticket.title}
                        </h3>
                        <div className="flex gap-2 flex-shrink-0">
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
                        </div>
                    </div>

                    <p className="text-slate-300 text-sm mb-4 line-clamp-2">
                        {ticket.description || "No description provided"}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <div className="flex items-center gap-4">
                            <span>
                                Created by: <span className="text-slate-300">{ticket.creator?.name}</span>
                            </span>
                            <span>
                                Assigned to: <span className="text-slate-300">{assignedUsers}</span>
                            </span>
                        </div>
                        <span className="text-slate-500">
                            {new Date(ticket.created_at).toLocaleDateString()}
                        </span>
                    </div>

                    {isDeleted && ticket.deleted_at && (
                        <div className="mt-3 pt-3 border-t border-red-500/20">
                            <span className="text-xs text-red-400">
                                Deleted on: {new Date(ticket.deleted_at).toLocaleDateString()}
                            </span>
                        </div>
                    )}
                </button>

                {/* Action buttons */}
                {isPrivileged && (
                    <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!isDeleted ? (
                            <button
                                onClick={(e) => handleDelete(e, ticket.id)}
                                disabled={deletingTicketId === ticket.id}
                                className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 
                                         text-red-400 hover:text-red-300 transition 
                                         disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete ticket"
                            >
                                {deletingTicketId === ticket.id ? (
                                    <X className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="h-4 w-4" />
                                )}
                            </button>
                        ) : (
                            <button
                                onClick={(e) => handleRestore(e, ticket.id)}
                                disabled={restoringTicketId === ticket.id}
                                className="p-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 
                                         text-green-400 hover:text-green-300 transition 
                                         disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Restore ticket"
                            >
                                {restoringTicketId === ticket.id ? (
                                    <X className="h-4 w-4 animate-spin" />
                                ) : (
                                    <RotateCcw className="h-4 w-4" />
                                )}
                            </button>
                        )}
                    </div>
                )}
            </div>
        );
    };

    const TicketSection = ({
        title,
        tickets,
        isDeleted = false,
    }: {
        title: string;
        tickets: Ticket[];
        isDeleted?: boolean;
    }) => {
        if (tickets.length === 0) {
            return (
                <div className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 text-sky-400">{title}</h2>
                    <div className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl border border-slate-700 text-center">
                        <p className="text-slate-400">
                            {isDeleted ? "No deleted tickets found" : "No tickets found"}
                        </p>
                    </div>
                </div>
            );
        }

        return (
            <div className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-sky-400">{title}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tickets.map((ticket) => (
                        <TicketCard key={ticket.id} ticket={ticket} isDeleted={isDeleted} />
                    ))}
                </div>
            </div>
        );
    };

    return (
        <AppLayout>
            <Head title="Tickets" />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">
                <div className="w-full max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">
                            All <span className="text-sky-400">Tickets</span>
                        </h1>
                        <button
                            onClick={() => router.visit("/tickets/create")}
                            className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 
                                       text-black font-semibold transition"
                        >
                            Create Ticket
                        </button>
                    </div>

                    {isPrivileged ? (
                        <>
                            {/* Tab switcher for admin/manager */}
                            <div className="mb-6 flex items-center gap-4">
                                <div className="flex gap-2 bg-slate-800/60 p-1 rounded-lg border border-slate-700">
                                    <button
                                        onClick={() => setTicketView('all')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            ticketView === 'all'
                                                ? 'bg-sky-500 text-black'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        All Tickets
                                    </button>
                                    <button
                                        onClick={() => setTicketView('created')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            ticketView === 'created'
                                                ? 'bg-sky-500 text-black'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Created by Me
                                    </button>
                                    <button
                                        onClick={() => setTicketView('assigned')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            ticketView === 'assigned'
                                                ? 'bg-sky-500 text-black'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Assigned to Me
                                    </button>
                                    <button
                                        onClick={() => setTicketView('deleted')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            ticketView === 'deleted'
                                                ? 'bg-red-500 text-white'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Deleted Tickets
                                        {deletedTickets && deletedTickets.length > 0 && (
                                            <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs">
                                                {deletedTickets.length}
                                            </span>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {ticketView === 'all' ? (
                                <TicketSection
                                    title="All Tickets"
                                    tickets={allTickets || []}
                                />
                            ) : ticketView === 'created' ? (
                                <TicketSection
                                    title="Created by Me"
                                    tickets={createdTickets || []}
                                />
                            ) : ticketView === 'assigned' ? (
                                <TicketSection
                                    title="Assigned to Me"
                                    tickets={assignedTickets || []}
                                />
                            ) : (
                                <TicketSection
                                    title="Deleted Tickets"
                                    tickets={deletedTickets || []}
                                    isDeleted={true}
                                />
                            )}
                        </>
                    ) : (
                        <>
                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-2xl font-bold text-sky-400">My Tickets</h2>
                                <div className="flex gap-2 bg-slate-800/60 p-1 rounded-lg border border-slate-700">
                                    <button
                                        onClick={() => setViewMode('created')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            viewMode === 'created'
                                                ? 'bg-sky-500 text-black'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Created by Me
                                    </button>
                                    <button
                                        onClick={() => setViewMode('assigned')}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                            viewMode === 'assigned'
                                                ? 'bg-sky-500 text-black'
                                                : 'text-slate-300 hover:text-white'
                                        }`}
                                    >
                                        Assigned to Me
                                    </button>
                                </div>
                            </div>
                            {viewMode === 'created' ? (
                                <TicketSection
                                    title="Created by Me"
                                    tickets={createdTickets || []}
                                />
                            ) : (
                                <TicketSection
                                    title="Assigned to Me"
                                    tickets={assignedTickets || []}
                                />
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
