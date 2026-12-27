import { useRef } from "react";
import { useDispatch } from "react-redux";
import { useGetSlideSetsQuery, useImportSlidesMutation, useDeleteSlideSetMutation } from "../../store/api";
import { presentSlide } from "../../store/slices/presentation";
import { ScreenRole } from "@castlight/shared";
import { getSidecarUrl } from "../../lib/sidecar";
import { LoadingState } from "../LoadingSpinner";
import { EmptyState } from "../EmptyState";

export function SlidesTab() {
  const fileRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const { data: slideSets = [], isLoading } = useGetSlideSetsQuery();
  const [importSlides, { isLoading: importing }] = useImportSlidesMutation();
  const [deleteSlideSet] = useDeleteSlideSetMutation();

  const handleImport = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    await importSlides(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleProject = (slideSet: any, index: number) => {
    dispatch(presentSlide({ slideSet, index }));
    fetch(`${getSidecarUrl()}/api/screens/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "content:slide",
        roles: [ScreenRole.Public, ScreenRole.Stage, ScreenRole.Stream, ScreenRole.Monitor],
        data: { slideSetId: slideSet.id, slides: slideSet.slides, currentIndex: index, name: slideSet.name },
      }),
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept=".pptx" className="hidden" onChange={handleImport} />
        <button onClick={() => fileRef.current?.click()} disabled={importing} className="btn btn-primary disabled:opacity-50">
          {importing ? "Importando..." : "📊 Importar PPTX"}
        </button>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingState message="Carregando apresentações..." />
        </div>
      ) : slideSets.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <line x1="8" y1="21" x2="16" y2="21"/>
              <line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
          }
          title="Nenhuma apresentação importada"
          description="Importe arquivos PPTX para usar como slides na projeção"
          action={{
            label: "📊 Importar PPTX",
            onClick: () => fileRef.current?.click()
          }}
        />
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {slideSets.map((set) => (
            <div key={set.id} className="card p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>{set.name}</p>
                <button onClick={() => deleteSlideSet(set.id)} className="text-xs" style={{ color: "var(--color-danger)" }}>Excluir</button>
              </div>
              <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>{set.slideCount} slides</p>
              <div className="grid grid-cols-4 gap-1">
                {set.slides.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => handleProject(set, i)}
                    className="aspect-video rounded overflow-hidden"
                    style={{ background: "var(--color-surface-400)" }}
                  >
                    <img src={`${getSidecarUrl()}${url}`} alt={`Slide ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
