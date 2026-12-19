/* ============================================================================
   NOCTY — App
   Orkestrator layout 4 zona + state playback (AudioEngine) & pencarian nyata
   (SearchService / iTunes Search API).
   ============================================================================ */

import { useState, useEffect, useCallback, useRef } from "react";

import { mockTracks } from "@/data/mockTracks";
import type { Track } from "@/data/mockTracks";
import { audioEngine, type EngineSnapshot } from "@/engine/AudioEngine";
import { searchTracks } from "@/engine/SearchService";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainStage } from "@/components/layout/MainStage";
import { InspectorPanel } from "@/components/layout/InspectorPanel";
import { FloatingPlayerPill } from "@/components/layout/FloatingPlayerPill";

const INITIAL_TRACK: Track = mockTracks[0];

type Route = string;

export const App = () => {
  const [activeRoute, setActiveRoute] = useState<Route>("home");
  const [nowPlaying, setNowPlaying] = useState<Track | null>(INITIAL_TRACK);
  const [playback, setPlayback] = useState<EngineSnapshot>(audioEngine.getSnapshot());
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  const [queue, setQueue] = useState<Track[]>(mockTracks);
  const [queueIndex, setQueueIndex] = useState(0);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchAbortRef = useRef<AbortController | null>(null);

  const isPlaying = playback.state === "PLAYING";

  // Sync engine state -> React (position, duration, volume, state, errors).
  useEffect(() => {
    return audioEngine.subscribe((snap) => {
      setPlayback(snap);
    });
  }, []);

  const handleNavigate = useCallback((route: Route) => {
    setActiveRoute(route);
  }, []);

  const playTrack = useCallback(
    (track: Track, queueOverride?: Track[]) => {
      const base = queueOverride ?? queue;
      const idx = base.findIndex((t) => t.id === track.id);
      const q = idx >= 0 ? base : [track];
      const i = idx >= 0 ? idx : 0;
      setQueue(q);
      setQueueIndex(i);
      setNowPlaying(track);
      void audioEngine.playTrack(track);
    },
    [queue],
  );

  const handleNext = useCallback(() => {
    if (queue.length === 0) return;
    const nextIdx = (queueIndex + 1) % queue.length;
    const track = queue[nextIdx];
    setQueueIndex(nextIdx);
    setNowPlaying(track);
    void audioEngine.playTrack(track);
  }, [queue, queueIndex]);

  const handlePrev = useCallback(() => {
    if (queue.length === 0) return;
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    const track = queue[prevIdx];
    setQueueIndex(prevIdx);
    setNowPlaying(track);
    void audioEngine.playTrack(track);
  }, [queue, queueIndex]);

  // Auto-advance queue when the current track ends naturally.
  useEffect(() => {
    audioEngine.onEnded = () => {
      handleNext();
    };
  }, [handleNext]);

  const handleTogglePlay = useCallback(() => {
    void audioEngine.togglePlay();
  }, []);

  const handleToggleLike = useCallback((id: string) => {
    setNowPlaying((cur) => {
      if (!cur) return null;
      if (cur.id === id) return { ...cur, liked: !cur.liked };
      return cur;
    });
  }, []);

  const handleToggleInspector = useCallback(() => {
    setIsInspectorOpen((o) => !o);
  }, []);

  // Debounced real search via iTunes Search API; aborts stale requests.
  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError(null);
      return;
    }
    setSearchLoading(true);
    setSearchError(null);
    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchTracks(term, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setSearchResults(results);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setSearchError((err as Error)?.message ?? "Pencarian gagal");
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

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
          <Sidebar
            activeRoute={activeRoute}
            onNavigate={handleNavigate}
            query={query}
            onQueryChange={setQuery}
            searchResults={searchResults}
            searchLoading={searchLoading}
            searchError={searchError}
            onPlayTrack={playTrack}
          />
          <MainStage
            activeRoute={activeRoute}
            nowPlaying={nowPlaying}
            isPlaying={isPlaying}
            searchResults={searchResults}
            searchLoading={searchLoading}
            searchError={searchError}
            query={query}
            onPlayTrack={playTrack}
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
          onPlayTrack={playTrack}
        />
      </div>

      {/* Floating bottom player pill (Zona 4). */}
      <FloatingPlayerPill
        nowPlaying={nowPlaying}
        playback={playback}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={(seconds) => audioEngine.seek(seconds)}
        onSetVolume={(v) => audioEngine.setVolume(v)}
        onToggleMute={() => audioEngine.toggleMute()}
        onToggleLike={handleToggleLike}
        onToggleInspector={handleToggleInspector}
      />

      {/* Dev hint — remove in production. */}
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 left-4 z-[100] text-[10px] text-white/30 bg-black/40 px-2 py-1 rounded backdrop-blur">
          NOCTY · Fase 1.5 · AudioEngine + iTunes Search (preview web siap dijalankan)
        </div>
      )}
    </div>
  );
};

export default App;
