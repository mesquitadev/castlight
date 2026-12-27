import { useState } from "react";
import { useGetSongsQuery, useGetSongQuery, useDeleteSongMutation } from "../store/api";
import { LyricsPresenter } from "../components/LyricsPresenter";
import { LyricsEditor } from "../components/LyricsEditor";
import { EmptyState } from "../components/EmptyState";
import { LoadingState } from "../components/LoadingSpinner";

type View = "list" | "present" | "create";

export function Lyrics() {
  const [view, setView] = useState<View>("list");
  const [search, setSearch] = useState("");
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const { data: songs = [], isLoading } = useGetSongsQuery(search || undefined);
  const { data: selectedSong } = useGetSongQuery(selectedSongId!, { skip: !selectedSongId });
  const [deleteSong] = useDeleteSongMutation();

  if (view === "create") {
    return (
      <div className="p-6">
        <LyricsEditor
          onClose={() => setView("list")}
          onCreated={(id) => { setSelectedSongId(id); setView("present"); }}
        />
      </div>
    );
  }

  if (view === "present" && selectedSong) {
    return (
      <div className="h-full">
        <LyricsPresenter song={selectedSong} onClose={() => { setView("list"); setSelectedSongId(null); }} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2 className="page-title">Letras</h2>
          <p className="page-subtitle">Gerencie e apresente letras de músicas</p>
        </div>
        <button
          onClick={() => setView("create")}
          className="btn btn-primary"
        >
          + Nova Música
        </button>
      </div>
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Buscar música..."
        className="input-field"
        aria-label="Buscar música"
      />
      
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingState message="Carregando músicas..." />
        </div>
      ) : songs.length === 0 ? (
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M9 18V5l12-2v13"/>
              <circle cx="6" cy="18" r="3"/>
              <circle cx="18" cy="16" r="3"/>
            </svg>
          }
          title={search ? "Nenhuma música encontrada" : "Nenhuma música cadastrada"}
          description={search ? `Não encontramos resultados para "${search}"` : "Comece adicionando sua primeira música ao repertório"}
          action={!search ? {
            label: "+ Nova Música",
            onClick: () => setView("create")
          } : undefined}
        />
      ) : (
        <ul className="space-y-2">
          {songs.map((song) => (
            <li
              key={song.id}
              className="card card-interactive p-4 flex items-center justify-between"
            >
              <button
                onClick={() => { setSelectedSongId(song.id); setView("present"); }}
                className="flex-1 text-left"
              >
                <p className="font-semibold text-[0.9375rem]" style={{ color: "var(--color-text-primary)" }}>{song.title}</p>
                <p className="text-sm mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{song.artist}{song.key ? ` • Tom: ${song.key}` : ""}</p>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); if (window.confirm(`Excluir "${song.title}"?`)) deleteSong(song.id); }}
                className="btn btn-danger btn-sm ml-3"
              >
                Excluir
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
