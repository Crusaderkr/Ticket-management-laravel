import React from "react";
import { router } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";

export default function Dashboard({ auth }: any) {
    const user = auth.user;

    const goTo = (url: string) => router.visit(url);

    const isAdmin = user.role_id === 1;
    const isManager = user.role_id === 2;
    const isPrivileged = isAdmin || isManager;

    return (
        <AppLayout>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8">

            <div className="w-full max-w-6xl">
                <h1 className="text-4xl font-bold mb-10 text-center">
                    Welcome, <span className="text-sky-400">{user.name}</span>
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    <Card
                        title="Create Ticket"
                        desc="Open a new ticket"
                        onClick={() => goTo("/tickets/create")}
                    />

                    <Card
                        title="View Tickets"
                        desc="All tickets list"
                        onClick={() => goTo("/tickets")}
                    />

                    {isPrivileged && (
                        <Card
                            title="Reassignment Requests"
                            desc="Approve or Reject requests"
                            onClick={() => goTo("/reassignments")}
                        />
                    )}

                    {isAdmin && (
                        <Card
                            title="Manage Users"
                            desc="Create or modify system users"
                            onClick={() => goTo("/users")}
                        />
                    )}
                </div>
            </div>
        </div>
        </AppLayout>
    );
}

function Card({ title, desc, onClick }) {
    return (
        <button
            onClick={onClick}
            className="
                p-6 rounded-2xl w-full 
                bg-slate-800/60 backdrop-blur 
                shadow-xl hover:shadow-2xl 
                hover:bg-slate-700/60 
                transition duration-300 text-left 
                border border-slate-700 
                hover:border-sky-400 
                group
            "
        >
            <h2 className="text-2xl font-semibold text-sky-400 group-hover:text-sky-300 transition">
                {title}
            </h2>
            <p className="text-slate-300 text-sm mt-3">{desc}</p>
        </button>
    );
}
