import React, { useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";

function isActivePath(currentPath: string, linkPath: string): boolean {
    if (linkPath === '/dashboard') {
        return currentPath === '/dashboard';
    }
    return currentPath.startsWith(linkPath);
}

interface User {
    id: number;
    name: string;
    email: string;
    role_id: number;
    role?: {
        id: number;
        name: string;
    };
}

interface Auth {
    user: User;
}

export default function Navbar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const page = usePage<{ url: string }>();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const user = auth.user;
    const currentPath = page.url;
    
    const isAdmin = user.role_id === 1;
    const isManager = user.role_id === 2;
    const isPrivileged = isAdmin || isManager;

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    const navLinks = [
        { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { href: '/tickets', label: 'Tickets', icon: '🎫' },
        { href: '/tickets/create', label: 'Create Ticket', icon: '➕' },
        ...(isPrivileged ? [{ href: '/reassignments', label: 'Reassignments', icon: '🔄' }] : []),
        ...(isAdmin ? [{ href: '/users', label: 'Users', icon: '👥' }] : []),
    ];

    return (
        <nav className="bg-slate-800/90 backdrop-blur-lg border-b border-slate-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo and Desktop Navigation */}
                    <div className="flex items-center space-x-8">
                        <Link href="/dashboard" className="flex items-center space-x-2">
                            <span className="text-2xl font-bold text-sky-400">TMS</span>
                        </Link>
                        
                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex items-center space-x-1">
                            {navLinks.map((link) => {
                                const isActive = isActivePath(currentPath, link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center space-x-2 ${
                                            isActive
                                                ? 'text-white bg-sky-500/20 border border-sky-500/30'
                                                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                                        }`}
                                    >
                                        <span>{link.icon}</span>
                                        <span>{link.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center space-x-4">
                        {/* User Info */}
                        <div className="hidden sm:flex items-center space-x-3">
                            <div className="text-right">
                                <p className="text-sm font-medium text-white">{user.name}</p>
                                <p className="text-xs text-slate-400 capitalize">
                                    {user.role?.name || 'User'}
                                </p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-semibold">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors"
                            aria-label="Toggle menu"
                        >
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                {isMenuOpen ? (
                                    <path d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>

                        {/* Desktop Logout */}
                        <form onSubmit={handleLogout} className="hidden md:block">
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-red-600/20 transition-colors duration-200"
                            >
                                Logout
                            </button>
                        </form>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden py-4 border-t border-slate-700">
                        <div className="flex flex-col space-y-2">
                            {navLinks.map((link) => {
                                const isActive = isActivePath(currentPath, link.href);
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center space-x-2 ${
                                            isActive
                                                ? 'text-white bg-sky-500/20 border border-sky-500/30'
                                                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                                        }`}
                                    >
                                        <span>{link.icon}</span>
                                        <span>{link.label}</span>
                                    </Link>
                                );
                            })}
                            <div className="px-4 py-2 flex items-center justify-between border-t border-slate-700 mt-2 pt-2">
                                <div className="flex items-center space-x-3">
                                    <div className="h-10 w-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-semibold">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">{user.name}</p>
                                        <p className="text-xs text-slate-400 capitalize">
                                            {user.role?.name || 'User'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <form onSubmit={handleLogout} className="px-4">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-red-600/20 transition-colors duration-200 text-left"
                                >
                                    Logout
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

