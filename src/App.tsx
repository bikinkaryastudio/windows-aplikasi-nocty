/* ============================================================================
   NOCTY — App
   Orkestrator layout 4 zona + state playback simulasi.
   ============================================================================ */

import { useState, useCallback } from "react";

import { mockTracks } from "@/data/mockTracks";
import type { Track } from "@/data/mockTracks";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainStage } from "@/components/layout/MainStage";
import { InspectorPanel } from "@/components/layout/InspectorPanel";
import { FloatingPlayerPill } from "@/components/layout/FloatingPlayerPill";

const INITIAL_TRACK: Track = mockTracks[0];

type Route = string;

export const App = () => {
  const [activeRoute, setActiveRoute] = useState<Route>("home");
  const [nowPlaying, setNowPlaying] = useState<Track | null>(INITIAL_TRACK);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  const handleNavigate = useCallback((route: Route) => {
    setActiveRoute(route);
  }, []);

  const handlePlayTrack = useCallback((track: Track) => {
    setNowPlaying(track);
    setIsPlaying(true);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((p) => !p);
  }, []);

  const handleNext = useCallback(() => {
    if (!nowPlaying) return;
    const idx = mockTracks.findIndex((t) => t.id === nowPlaying.id);
    const next = mockTracks[(idx + 1) % mockTracks.length];
    setNowPlaying(next);
    setIsPlaying(true);
  }, [nowPlaying]);

  const handlePrev = useCallback(() => {
    if (!nowPlaying) return;
    const idx = mockTracks.findIndex((t) => t.id === nowPlaying.id);
    const prev = mockTracks[(idx - 1 + mockTracks.length) % mockTracks.length];
    setNowPlaying(prev);
    setIsPlaying(true);
  }, [nowPlaying]);

  const handleToggleLike = useCallback((id: string) => {
    setNowPlaying((cur) => {
      if (!cur) return null;
      if (cur.id === id) {
        return { ...cur, liked: !cur.liked };
      }
      return cur;
    });
  }, []);

  const handleToggleInspector = useCallback(() => {
    setIsInspectorOpen((o) => !o);
  }, []);

  return (
    <div className="app-shell">
      {/* Ambient radial glow behind the shell, follows active track color. */}
      <div className="ambient-glow" />

      {/* Shell window — rounded corners reveal transparent desktop behind. */}
      <div
        className="
          fixed inset-2 z-10 glass glass-rounded
          overflow-hidden pointer-events-none
        "
        style={{
          background: "rgba(18, 18, 22, 0.5)",
          backdropFilter: "blur(24px) saturate(140%)",
          WebkitBackdropFilter: "blur(24px) saturate(140%)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 24px 60px -12px rgba(0,0,0,0.7)",
        }}
      />
      <div
        className="
          fixed inset-2 z-20 glass-rounded overflow-hidden
          pointer-events-auto flex flex-col
        "
        style={{
          background: "rgba(12, 12, 14, 0.45)",
          backdropFilter: "blur(28px) saturate(160%)",
          WebkitBackdropFilter: "blur(28px) saturate(160%)",
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        {/* 3-column layout: Sidebar | MainStage | (Inspector) */}
        <div className="flex-1 flex h-full">
          <Sidebar activeRoute={activeRoute} onNavigate={handleNavigate} />
          <MainStage
            activeRoute={activeRoute}
            nowPlaying={nowPlaying}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onToggleLike={handleToggleLike}
            onToggleInspector={handleToggleInspector}
          />
        </div>

        {/* Inspector panel (Zona 3) — overlay right, spring open/close. */}
        <InspectorPanel
          isOpen={isInspectorOpen}
          onClose={handleToggleInspector}
          nowPlaying={nowPlaying}
          isPlaying={isPlaying}
          onToggleLike={handleToggleLike}
          onPlayTrack={handlePlayTrack}
        />
      </div>

      {/* Floating bottom player pill (Zona 4). */}
      <FloatingPlayerPill
        nowPlaying={nowPlaying}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onToggleLike={handleToggleLike}
        onToggleInspector={handleToggleInspector}
      />

      {/* Dev hint — remove in production. */}
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 left-4 z-[100] text-[10px] text-white/30 bg-black/40 px-2 py-1 rounded backdrop-blur">
          NOCTY · Fase 1 · Tauri v2 + React (preview web siap dijalankan)
        </div>
      )}
    </div>
  );
};

export default App;
