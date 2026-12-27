import { useRef } from "react";
import { useDispatch } from "react-redux";
import { useGetMediaFilesQuery, useUploadMediaMutation, useDeleteMediaMutation } from "../../store/api";
import { presentImage } from "../../store/slices/presentation";
import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../../lib/sidecar";
import { LoadingState } from "../LoadingSpinner";
import { EmptyState } from "../EmptyState";

export function ImagesTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const { data: images = [], isLoading } = useGetMediaFilesQuery("image");
  const [uploadMedia, { isLoading: uploading }] = useUploadMediaMutation();
  const [deleteMedia] = useDeleteMediaMutation();

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    await uploadMedia({ file, type: "image" });
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleProject = (id: string, filename: string) => {
    const url = `/api/media/file/${id}`;
    dispatch(presentImage(url));
    fetch(`${getSidecarUrl()}/api/screens/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "content:image",
        roles: [ScreenRole.Public, ScreenRole.Stage, ScreenRole.Stream, ScreenRole.Monitor],
        data: { url, filename },
      }),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        <button onClick={() => fileRef.current?.click()} disabled={uploading} className="btn btn-primary disabled:opacity-50">
          {uploading ? "Enviando..." : "🖼️ Importar Imagem"}
          {!uploading && (
            <span className="text-[10px] ml-1" style={{ color: "rgba(255,255,255,0.5)" }}>
              JPG, PNG
            </span>
          )}
        </button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingState message="Carregando imagens..." />
        </div>
      ) : images.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          }
          title="Nenhuma imagem importada"
          description="Adicione imagens para usar em slides ou como plano de fundo"
          action={{
            label: "🖼️ Importar Imagem",
            onClick: () => fileRef.current?.click()
          }}
        />
      ) : (
        <div className="grid grid-cols-4 gap-3">
          {images.map((img) => (
            <div key={img.id} className="group relative card overflow-hidden" style={{ padding: 0 }}>
              <button onClick={() => handleProject(img.id, img.originalFilename)} className="w-full">
                <img src={`${getSidecarUrl()}/api/media/file/${img.id}`} alt={img.originalFilename} className="w-full aspect-video object-cover" />
              </button>
              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => deleteMedia(img.id)} className="btn btn-danger text-xs px-2 py-1">X</button>
              </div>
              <p className="text-xs p-2 truncate" style={{ color: "var(--color-text-secondary)" }}>{img.originalFilename}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
