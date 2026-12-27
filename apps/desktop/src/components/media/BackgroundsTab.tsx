import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useGetMediaFilesQuery, useUploadMediaMutation, useDeleteMediaMutation } from "../../store/api";
import { setBackground } from "../../store/slices/presentation";
import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../../lib/sidecar";
import type { BackgroundConfig } from "@castlight/shared";

export function BackgroundsTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const { data: backgrounds = [] } = useGetMediaFilesQuery("background");
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation();
  const [deleteMedia] = useDeleteMediaMutation();
  const [color, setColor] = useState("#000000");

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    await uploadMedia({ file, type: "background" });
    if (fileRef.current) fileRef.current.value = "";
  };

  const applyBackground = (config: BackgroundConfig) => {
    dispatch(setBackground(config));
    fetch(`${getSidecarUrl()}/api/screens/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "background:change",
        roles: [ScreenRole.Public, ScreenRole.Stage, ScreenRole.Stream, ScreenRole.Monitor],
        data: config,
      }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleUpload} />
        <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn btn-primary disabled:opacity-50">
          {uploading ? "Enviando..." : "Importar Background"}
        </button>
      </div>
      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-medium uppercase" style={{ color: "var(--color-text-secondary)" }}>Cor solida</h3>
        <div className="flex items-center gap-3">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-10 rounded cursor-pointer" />
          <span className="text-sm" style={{ color: "var(--color-text-secondary)", fontFamily: "var(--font-mono)" }}>{color}</span>
          <button onClick={() => applyBackground({ type: "color", value: color })} className="btn btn-secondary">Aplicar</button>
          <button onClick={() => { dispatch(setBackground(null)); }} className="btn btn-secondary">Limpar</button>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {backgrounds.map((bg) => (
          <div key={bg.id} className="group relative card overflow-hidden" style={{ padding: 0 }}>
            <button onClick={() => applyBackground({ type: "image", value: `/api/media/file/${bg.id}` })} className="w-full">
              <img src={`${getSidecarUrl()}/api/media/file/${bg.id}`} alt={bg.originalFilename} className="w-full aspect-video object-cover" />
            </button>
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => deleteMedia(bg.id)} className="btn btn-danger text-xs px-2 py-1">X</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
