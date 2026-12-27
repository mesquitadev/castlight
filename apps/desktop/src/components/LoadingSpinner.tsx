interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className = "" }: LoadingSpinnerProps) {
  const sizeMap = {
    sm: "16px",
    md: "24px",
    lg: "32px",
  };

  return (
    <div
      className={`inline-block rounded-full animate-spin border-2 ${className}`}
      style={{
        borderColor: "var(--color-surface-500)",
        borderTopColor: "var(--color-accent)",
        width: sizeMap[size],
        height: sizeMap[size],
      }}
      role="status"
      aria-label="Carregando"
    />
  );
}

interface LoadingStateProps {
  size?: "sm" | "md" | "lg";
  message?: string;
}

export function LoadingState({ size = "md", message = "Carregando..." }: LoadingStateProps) {
  return (
    <div className="flex items-center gap-2">
      <LoadingSpinner size={size} />
      <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>
        {message}
      </span>
    </div>
  );
}
