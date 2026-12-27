import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="card p-10 text-center space-y-3">
      {icon && (
        <div className="flex justify-center mb-3" style={{ opacity: 0.6 }}>
          {icon}
        </div>
      )}
      <p className="text-lg font-medium" style={{ color: "var(--color-text-secondary)" }}>
        {title}
      </p>
      {description && (
        <p className="text-sm max-w-md mx-auto" style={{ color: "var(--color-text-muted)" }}>
          {description}
        </p>
      )}
      {action && (
        <button onClick={action.onClick} className="btn btn-primary mt-3">
          {action.label}
        </button>
      )}
    </div>
  );
}
