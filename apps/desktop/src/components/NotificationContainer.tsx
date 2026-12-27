import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import { removeNotification } from "../store/slices/notifications";

export function NotificationContainer() {
  const notifications = useSelector((s: RootState) => s.notifications.notifications);
  const dispatch = useDispatch();

  useEffect(() => {
    notifications.forEach((notification) => {
      if (notification.autoClose) {
        const timer = setTimeout(() => {
          dispatch(removeNotification(notification.id));
        }, notification.duration || 5000);

        return () => clearTimeout(timer);
      }
    });
  }, [notifications, dispatch]);

  if (notifications.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
        );
      case "error":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
        );
      case "warning":
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        );
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="16" x2="12" y2="12"/>
            <line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
        );
    }
  };

  const getColors = (type: string) => {
    switch (type) {
      case "success":
        return { bg: "rgba(52, 211, 153, 0.1)", border: "var(--color-success)", text: "var(--color-success)" };
      case "error":
        return { bg: "rgba(244, 63, 94, 0.1)", border: "var(--color-danger)", text: "var(--color-danger)" };
      case "warning":
        return { bg: "rgba(251, 191, 36, 0.1)", border: "var(--color-warning)", text: "var(--color-warning)" };
      default:
        return { bg: "var(--color-surface-200)", border: "var(--color-surface-400)", text: "var(--color-text-primary)" };
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2" style={{ maxWidth: "400px" }}>
      {notifications.map((notification) => {
        const colors = getColors(notification.type);
        return (
          <div
            key={notification.id}
            className="card flex items-start gap-3 p-4 shadow-lg animate-in fade-in slide-in-from-top-5"
            style={{
              background: colors.bg,
              borderColor: colors.border,
              borderLeftWidth: "3px",
            }}
          >
            <div style={{ color: colors.text }}>{getIcon(notification.type)}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>
                {notification.message}
              </p>
            </div>
            <button
              onClick={() => dispatch(removeNotification(notification.id))}
              className="flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity"
              style={{ color: "var(--color-text-secondary)" }}
              aria-label="Fechar notificação"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}
