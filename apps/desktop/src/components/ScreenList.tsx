import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store";
import { toggleQRDialog } from "../store/slices/ui";
import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../lib/sidecar";

const ROLE_OPTIONS = [
  { value: "", label: "Nenhum" },
  { value: ScreenRole.Public, label: "Publico" },
  { value: ScreenRole.Stage, label: "Retorno" },
  { value: ScreenRole.Stream, label: "Stream" },
  { value: ScreenRole.Monitor, label: "Monitor" },
  { value: ScreenRole.Bible, label: "Biblia" },
  { value: ScreenRole.Tech, label: "Tecnica" },
];

export function ScreenList() {
  const screens = useSelector((s: RootState) => s.screens.connected);
  const dispatch = useDispatch();

  const assignRole = async (socketId: string, role: string) => {
    await fetch(`${getSidecarUrl()}/api/screens/${socketId}/role`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
  };

  const identify = async (socketId: string) => {
    await fetch(`${getSidecarUrl()}/api/screens/${socketId}/identify`, { method: "POST" });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="section-label">Telas ({screens.length})</h3>
        <button
          onClick={() => dispatch(toggleQRDialog())}
          className="text-xs"
          style={{ color: "var(--color-accent)" }}
          aria-label="Exibir código QR"
        >
          QR Code
        </button>
      </div>
      {screens.map((screen) => (
        <div key={screen.id} className="card p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: "var(--color-text-primary)" }}>
              {screen.name || "Sem nome"}
            </p>
            <button
              onClick={() => identify(screen.id)}
              className="text-xs hover:underline"
              style={{ color: "var(--color-text-muted)" }}
              aria-label="Identificar tela"
            >
              Identificar
            </button>
          </div>
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            {screen.resolution.width}x{screen.resolution.height}
          </p>
          <select
            value={screen.role ?? ""}
            onChange={(e) => assignRole(screen.id, e.target.value)}
            className="input-field"
            aria-label="Selecionar papel da tela"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
