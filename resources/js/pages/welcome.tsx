import { dashboard, login, register } from '@/routes';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Ticket, Users, BarChart3, Shield } from 'lucide-react';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=inter:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                {/* Navigation */}
                <nav className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
                    <div className="mx-auto max-w-7xl px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500">
                                    <Ticket className="h-6 w-6 text-white" />
                                </div>
                                <span className="text-xl font-bold text-white">
                                    Ticket System
                                </span>
                            </div>
                            <div className="flex items-center gap-4">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="rounded-lg bg-sky-500 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600"
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={login()}
                                            className="rounded-lg px-6 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
                                        >
                                            Log in
                                        </Link>
                                        {canRegister && (
                                            <Link
                                                href={register()}
                                                className="rounded-lg bg-sky-500 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600"
                                            >
                                                Get Started
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Hero Section */}
                <div className="mx-auto max-w-7xl px-6 py-20">
                    <div className="text-center">
                        <h1 className="mb-6 text-5xl font-bold text-white md:text-6xl lg:text-7xl">
                            Welcome to{' '}
                            <span className="bg-gradient-to-r from-sky-400 to-sky-600 bg-clip-text text-transparent">
                                Ticket Management System
                            </span>
                        </h1>
                        <p className="mx-auto mb-12 max-w-2xl text-xl text-slate-300">
                            Streamline your workflow with our powerful ticket
                            management solution. Create, track, and resolve
                            tickets efficiently.
                        </p>

                        {!auth.user && (
                            <div className="mb-20 flex flex-col items-center justify-center gap-4 sm:flex-row">
                                <Link
                                    href={login()}
                                    className="rounded-lg bg-sky-500 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-sky-500/50 transition-all hover:bg-sky-600 hover:shadow-xl hover:shadow-sky-500/50"
                                >
                                    Sign In
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="rounded-lg border-2 border-slate-600 bg-slate-800/50 px-8 py-4 text-lg font-semibold text-white backdrop-blur-sm transition-all hover:border-slate-500 hover:bg-slate-800/70"
                                    >
                                        Create Account
                                    </Link>
                                )}
                            </div>
                        )}

                        {/* Features Grid */}
                        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                            <FeatureCard
                                icon={Ticket}
                                title="Create Tickets"
                                description="Quickly create and submit support tickets for any issue"
                            />
                            <FeatureCard
                                icon={Users}
                                title="Team Collaboration"
                                description="Assign tickets to team members and track progress"
                            />
                            <FeatureCard
                                icon={BarChart3}
                                title="Track Progress"
                                description="Monitor ticket status and analytics in real-time"
                            />
                            <FeatureCard
                                icon={Shield}
                                title="Secure & Reliable"
                                description="Enterprise-grade security for your data"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
                    <div className="mx-auto max-w-7xl px-6 py-8">
                        <p className="text-center text-sm text-slate-400">
                            © {new Date().getFullYear()} Ticket Management
                            System. All rights reserved.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}

function FeatureCard({
    icon: Icon,
    title,
    description,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
}) {
    return (
        <div className="group rounded-xl border border-slate-700/50 bg-slate-800/40 p-6 backdrop-blur-sm transition-all hover:border-sky-500/50 hover:bg-slate-800/60">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 transition-colors group-hover:bg-sky-500/20">
                <Icon className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-white">
                {title}
            </h3>
            <p className="text-sm text-slate-400">{description}</p>
        </div>
    );
}
