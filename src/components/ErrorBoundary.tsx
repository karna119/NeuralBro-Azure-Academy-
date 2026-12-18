import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090C12] p-6 text-slate-100">
          <div className="max-w-lg rounded-xl border border-white/10 bg-[#101520] p-6 space-y-4">
            <h1 className="font-display text-xl font-semibold text-white">
              Workspace Recovery
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              The learning workspace encountered a runtime issue. Your local progress remains safely saved.
            </p>
            <p className="rounded-lg border border-white/8 bg-[#090C12] p-3 font-mono text-xs text-amber-300 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
