import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('FORMA ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] px-6 text-[#111111]">
          <div className="max-w-md w-full border border-[#E5E2DC] bg-white p-8">
            <p className="text-xs uppercase tracking-[0.16em] text-[#5E5E66]">FORMA Storefront Notice</p>
            <h1 className="mt-3 text-2xl font-bold font-display">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#5E5E66]">
              We encountered a temporary issue loading this view. Reloading the storefront resolves most interruptions.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 w-full bg-[#111111] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#EA580C] transition-colors cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
