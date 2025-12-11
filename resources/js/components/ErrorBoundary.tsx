import React, { Component, type ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { dashboard } from '@/routes';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
    errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
        };
    }

    static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
        this.setState({
            error,
            errorInfo,
        });
    }

    handleReset = (): void => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
        });
    };

    render(): ReactNode {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center p-8">
                    <div className="max-w-2xl w-full">
                        <div className="bg-slate-800/40 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-red-500/30">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
                                    <AlertCircle className="h-6 w-6 text-red-400" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-red-400">
                                        Something went wrong
                                    </h1>
                                    <p className="text-slate-400 text-sm mt-1">
                                        An unexpected error occurred
                                    </p>
                                </div>
                            </div>

                            {process.env.NODE_ENV === 'development' && this.state.error && (
                                <div className="mb-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                                    <p className="text-sm font-mono text-red-400 mb-2">
                                        {this.state.error.toString()}
                                    </p>
                                    {this.state.errorInfo && (
                                        <details className="mt-2">
                                            <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-300">
                                                Stack Trace
                                            </summary>
                                            <pre className="mt-2 text-xs text-slate-500 overflow-auto max-h-48">
                                                {this.state.errorInfo.componentStack}
                                            </pre>
                                        </details>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-4">
                                <button
                                    onClick={this.handleReset}
                                    className="flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-semibold transition"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                    Try Again
                                </button>
                                <Link
                                    href={dashboard()}
                                    className="flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white transition"
                                >
                                    <Home className="h-4 w-4" />
                                    Go to Dashboard
                                </Link>
                            </div>

                            <p className="mt-6 text-sm text-slate-400">
                                If this problem persists, please contact support or try refreshing
                                the page.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

