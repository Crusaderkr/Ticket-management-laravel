import React from "react";
import { router, useForm } from "@inertiajs/react";
import AppLayout from "@/layouts/AppLayout";

interface Role {
    id: number;
    name: string;
}

interface CreateProps {
    roles: Role[];
}

export default function CreateUser({ roles = [] }: CreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role_id: null as number | null,

    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post("/users");
    };

    return (
        <AppLayout>
            <div className="min-h-screen flex items-center justify-center 
                            bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 
                            text-white p-8">
                <div className="w-full max-w-3xl">
                    <h1 className="text-3xl font-bold mb-8 text-center">
                        Create <span className="text-sky-400">User</span>
                    </h1>

                    <form
                        onSubmit={submit}
                        className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl 
                                   shadow-xl border border-slate-700"
                    >
                        {/* Name */}
                        <div className="mb-6">
                            <label className="block text-slate-300 mb-2">
                                Name
                            </label>
                            <input
                                type="text"
                                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                           focus:border-sky-400 outline-none text-white"
                                placeholder="Enter user name"
                                value={data.name}
                                onChange={(e) => setData("name", e.target.value)}
                            />
                            {errors.name && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="mb-6">
                            <label className="block text-slate-300 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                           focus:border-sky-400 outline-none text-white"
                                placeholder="Enter email address"
                                value={data.email}
                                onChange={(e) => setData("email", e.target.value)}
                            />
                            {errors.email && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="mb-6">
                            <label className="block text-slate-300 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                           focus:border-sky-400 outline-none text-white"
                                placeholder="Enter password (min 8 characters)"
                                value={data.password}
                                onChange={(e) => setData("password", e.target.value)}
                            />
                            {errors.password && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Password Confirmation */}
                        <div className="mb-6">
                            <label className="block text-slate-300 mb-2">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                           focus:border-sky-400 outline-none text-white"
                                placeholder="Confirm password"
                                value={data.password_confirmation}
                                onChange={(e) => setData("password_confirmation", e.target.value)}
                            />
                            {errors.password_confirmation && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        {/* Role */}
                        <div className="mb-6">
                            <label className="block text-slate-300 mb-2">
                                Role
                            </label>
                            <select
                                className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700 
                                           focus:border-sky-400 outline-none text-white"
                                value={data.role_id}
                                onChange={(e) => setData("role_id", Number(e.target.value))}
                            >
                                <option value="">Select Role</option>
                                {roles?.map((role) => (
                                    <option key={role.id} value={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                            {errors.role_id && (
                                <p className="text-red-400 text-sm mt-1">
                                    {errors.role_id}
                                </p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-center gap-4 mt-8">
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 
                                           text-black font-semibold transition disabled:opacity-50"
                            >
                                {processing ? "Creating..." : "Create User"}
                            </button>

                            <button
                                type="button"
                                className="px-6 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 
                                           text-white transition"
                                onClick={() => router.visit("/users")}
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

