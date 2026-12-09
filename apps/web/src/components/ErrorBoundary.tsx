import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-lg rounded-xl border border-red-200 bg-red-50 p-6 text-red-900">
          <h2 className="text-lg font-bold">Something went wrong</h2>
          <p className="mt-2 text-sm">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
