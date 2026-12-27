import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useGetMediaFilesQuery, useUploadMediaMutation, useDeleteMediaMutation } from "../../store/api";
import { presentVideo } from "../../store/slices/presentation";
import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../../lib/sidecar";
import { LoadingState } from "../LoadingSpinner";
import { EmptyState } from "../EmptyState";

export function VideosTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const { data: videos = [], isLoading } = useGetMediaFilesQuery("video");
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation();
  const [deleteMedia] = useDeleteMediaMutation();
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    await uploadMedia({ file, type: "video" });
    if (fileRef.current) fileRef.current.value = "";
  };

  const sendVideoCommand = (id: string, action: "play" | "pause" | "seek", timestamp = 0) => {
    const url = `/api/media/file/${id}`;
    const cmd = { action, url, timestamp };
    dispatch(presentVideo(cmd));
    fetch(`${getSidecarUrl()}/api/screens/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "content:video",
        roles: [ScreenRole.Public, ScreenRole.Stage, ScreenRole.Stream, ScreenRole.Monitor],
        data: cmd,
      }),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={handleUpload} />
        <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn btn-primary disabled:opacity-50">
          {uploading ? "Enviando..." : "🎬 Importar Vídeo"}
          {!uploading && (
            <span className="text-[10px] ml-1" style={{ color: "rgba(255,255,255,0.5)" }}>
              MP4, WebM
            </span>
          )}
        </button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingState message="Carregando vídeos..." />
        </div>
      ) : videos.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polygon points="23 7 16 12 23 17 23 7"/>
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
          }
          title="Nenhum vídeo importado"
          description="Adicione vídeos para reproduzir durante o culto"
          action={{
            label: "🎬 Importar Vídeo",
            onClick: () => fileRef.current?.click()
          }}
        />
      ) : (
        <div className="space-y-3">
          {videos.map((vid) => (
            <div key={vid.id} className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{vid.originalFilename}</p>
                <button onClick={() => deleteMedia(vid.id)} className="text-xs" style={{ color: "var(--color-danger)" }}>Excluir</button>
              </div>
              {activeVideo === vid.id ? (
                <div className="space-y-2">
                  <video src={`${getSidecarUrl()}/api/media/file/${vid.id}`} className="w-full rounded-lg" controls />
                  <div className="flex gap-2">
                    <button onClick={() => sendVideoCommand(vid.id, "play")} className="btn btn-primary" style={{ background: "var(--color-success)" }}>Projetar</button>
                    <button onClick={() => sendVideoCommand(vid.id, "pause")} className="btn btn-primary" style={{ background: "var(--color-warning)" }}>Pausar</button>
                    <button onClick={() => setActiveVideo(null)} className="btn btn-secondary">Fechar</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setActiveVideo(vid.id)} className="text-sm hover:underline" style={{ color: "var(--color-accent)" }}>Abrir player</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
