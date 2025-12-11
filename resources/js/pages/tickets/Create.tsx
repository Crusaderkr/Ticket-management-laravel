import React from "react";
import { router, useForm } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";

export default function CreateTicket({ priorities = [], statuses = [] }: any) {
    const { data, setData, post, processing, errors } = useForm({
        title: "",
        description: "",
        priority: "",
        status: "",
        initial_comment: "",
    });

    const submit = (e: any) => {
        e.preventDefault();
        post("/tickets");
    };

    return (
        <AppLayout>
        <div className="min-h-screen flex items-center justify-center 
                        bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 
                        text-white p-8">

            <div className="w-full max-w-3xl">
                <h1 className="text-3xl font-bold mb-8 text-center">
                    Create <span className="text-sky-400">Ticket</span>
                </h1>

                <form
                    onSubmit={submit}
                    className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl 
                               shadow-xl border border-slate-700"
                >
                    {/* Title */}
                    <div className="mb-6">
                        <label className="block text-slate-300 mb-2">
                            Ticket Title
                        </label>
                        <input
                            type="text"
                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                       focus:border-sky-400 outline-none text-white"
                            placeholder="Enter a short, clear subject"
                            value={data.title}
                            onChange={(e) => setData("title", e.target.value)}
                        />
                        {errors.title && (
                            <p className="text-red-400 text-sm mt-1">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <label className="block text-slate-300 mb-2">
                            Description
                        </label>
                        <textarea
                            rows={5}
                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                       focus:border-sky-400 outline-none text-white"
                            placeholder="Describe the issue in detail..."
                            value={data.description}
                            onChange={(e) => setData("description", e.target.value)}
                        />
                        {errors.description && (
                            <p className="text-red-400 text-sm mt-1">
                                {errors.description}
                            </p>
                        )}
                    </div>

                    {/* Priority */}
                    <div className="mb-6">
                        <label className="block text-slate-300 mb-2">
                            Priority
                        </label>
                        <select
                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                       focus:border-sky-400 outline-none text-white"
                            value={data.priority}
                            onChange={(e) => setData("priority", e.target.value)}
                        >
                            <option value="">Select Priority</option>

                            {priorities?.map((p: any) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>

                        {errors.priority && (
                            <p className="text-red-400 text-sm mt-1">
                                {errors.priority}
                            </p>
                        )}
                    </div>

                    {/* Status */}
                    <div className="mb-6">
                        <label className="block text-slate-300 mb-2">
                            Status
                        </label>
                        <select
                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                       focus:border-sky-400 outline-none text-white"
                            value={data.status}
                            onChange={(e) => setData("status", e.target.value)}
                        >
                            <option value="">Select Status</option>

                            {statuses?.map((s: any) => (
                                <option key={s.id} value={s.id}>
                                    {s.name}
                                </option>
                            ))}
                        </select>

                        {errors.status && (
                            <p className="text-red-400 text-sm mt-1">
                                {errors.status}
                            </p>
                        )}
                    </div>

                    {/* Initial Comment */}
                    <div className="mb-6">
                        <label className="block text-slate-300 mb-2">
                            Initial Comment (optional)
                        </label>
                        <textarea
                            rows={3}
                            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                       focus:border-sky-400 outline-none text-white"
                            placeholder="Write your first comment..."
                            value={data.initial_comment}
                            onChange={(e) =>
                                setData("initial_comment", e.target.value)
                            }
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-center gap-4 mt-8">
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 
                                       text-black font-semibold transition disabled:opacity-50"
                        >
                            {processing ? "Creating..." : "Create Ticket"}
                        </button>

                        <button
                            type="button"
                            className="px-6 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 
                                       text-white transition"
                            onClick={() => router.visit("/tickets")}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
        </AppLayout>
    );
}
