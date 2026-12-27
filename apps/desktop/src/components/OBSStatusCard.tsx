import { useSelector } from "react-redux";
import type { RootState } from "../store";

export function OBSStatusCard() {
  const obs = useSelector((s: RootState) => s.obs.status);
  return (
    <div className="card p-4">
      <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>OBS Studio</p>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="w-2 h-2 rounded-full"
          style={{
            background: obs.connected ? "var(--color-success)" : "var(--color-danger)",
            boxShadow: obs.connected ? "0 0 6px rgba(52, 211, 153, 0.5)" : "none",
          }}
          role="status"
          aria-label={obs.connected ? "OBS conectado" : "OBS desconectado"}
        />
        <p className="text-sm" style={{ color: "var(--color-text-primary)" }}>
          {obs.connected ? obs.currentScene ?? "Conectado" : "Desconectado"}
        </p>
      </div>
      {obs.connected && obs.recording && (
        <div className="flex items-center gap-2 mt-2">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "var(--color-danger)" }} />
          <span className="badge badge-danger">REC</span>
        </div>
      )}
    </div>
  );
}
