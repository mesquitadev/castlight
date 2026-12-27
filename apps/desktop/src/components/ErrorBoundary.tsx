import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center h-screen p-8">
          <div className="card p-8 max-w-lg text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center" style={{ background: "rgba(244, 63, 94, 0.1)" }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h2 className="text-xl font-bold" style={{ color: "var(--color-text-primary)" }}>
              Algo deu errado
            </h2>
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              A aplicação encontrou um erro inesperado. Por favor, recarregue a página.
            </p>
            {this.state.error && (
              <details className="text-left text-xs p-3 rounded" style={{ background: "var(--color-surface-300)" }}>
                <summary className="cursor-pointer" style={{ color: "var(--color-text-secondary)" }}>
                  Detalhes do erro
                </summary>
                <pre className="mt-2 whitespace-pre-wrap" style={{ color: "var(--color-danger)" }}>
                  {this.state.error.message}
                </pre>
              </details>
            )}
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
