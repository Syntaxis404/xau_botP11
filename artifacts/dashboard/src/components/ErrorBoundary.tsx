import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  label?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.props.label ?? "unknown"}]`, error, info.componentStack);
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="border border-red-500/30 bg-red-500/5 rounded-md p-4 text-xs text-red-400 font-mono">
          <div className="font-bold mb-1">
            [{this.props.label ?? "Component"}] Render error — isolated from rest of dashboard
          </div>
          <div className="opacity-70 break-all">
            {this.state.error?.message ?? "Unknown error"}
          </div>
          <button
            className="mt-2 text-red-400/60 hover:text-red-400 underline"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
