/* ============================================================================
   NOCTY — MainStage (Zona 2: Area konten tengah, scrollable)
   ============================================================================ */

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  User,
  Menu,
  MoreHorizontal,
  Heart,
  Clock,
  Loader2,
} from "lucide-react";
import { mockTracks, formatDuration, formatPlays } from "@/data/mockTracks";
import type { Track } from "@/data/mockTracks";
import { isTauri, startDragging } from "@/lib/tauri";
import { WindowControls } from "@/components/window/WindowControls";

type MainStageProps = {
  activeRoute: string;
  nowPlaying: Track | null;
  isPlaying: boolean;
  searchResults: Track[];
  searchLoading: boolean;
  searchError: string | null;
  query: string;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
  onToggleLike: (id: string) => void;
  onToggleInspector: () => void;
};

const tabVariants: Variants = {
  hidden: { x: 20, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
  exit: {
    x: 20,
    opacity: 0,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
};

const listItemVariants: Variants = {
  hidden: { y: 10, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
};

export const MainStage = ({
  activeRoute,
  nowPlaying,
  isPlaying,
  searchResults,
  searchLoading,
  searchError,
  query,
  onPlayTrack,
  onToggleLike,
  onToggleInspector,
}: MainStageProps) => {
  const handleHeaderDrag = async (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    if (isTauri()) {
      await startDragging();
    }
  };

  const activeTrackId = nowPlaying?.id;

  const headerActions = (
    <div className="flex items-center gap-2">
      <button
        className="btn-icon hover:bg-white/10"
        onClick={() => onPlayTrack(mockTracks[0], mockTracks)}
        title="Liked Songs"
      >
        <Heart size={16} />
      </button>
      <div
        className="w-8 h-8 rounded-lg shrink-0"
        style={{
          background: "url(https://picsum.photos/seed/nocty-me/200/200) center/cover",
        }}
      />
      <span className="text-xs text-muted hidden sm:inline">You</span>
    </div>
  );

  return (
    <main className="fixed left-64 right-0 top-0 bottom-0 z-20 flex flex-col pointer-events-auto" style={{ left: "240px", right: "0", top: "0", bottom: "0" }}>
      {/* Transparent header — also a drag region */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-black/10 backdrop-blur-md"
        onMouseDown={handleHeaderDrag}
        style={{ height: "56px" }}
      >
        <div className="flex items-center gap-3">
          <button className="btn-icon" onClick={() => onPlayTrack(mockTracks[0], mockTracks)} title="Back">
            <ArrowLeft size={16} strokeWidth={2} />
          </button>
          <button className="btn-icon" onClick={() => onPlayTrack(mockTracks[1], mockTracks)} title="Forward">
            <ArrowRight size={16} strokeWidth={2} />
          </button>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">
              {activeRoute === "home" ? "Home" : activeRoute}
            </span>
            <span className="text-xs text-muted">NOCTY Liquid Glass · Fase 1</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-icon" onClick={onToggleInspector} title="Inspector">
            <Menu size={16} />
          </button>
          {headerActions}
          <WindowControls />
        </div>
      </header>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto thin-scrollbar pb-20 relative">
        {/* Search results (iTunes) — shown when the sidebar query is active */}
        {query.trim().length > 0 && (
          <section className="px-6 pt-6 pb-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                Hasil Pencarian
              </h3>
              <span className="text-xs text-muted">
                "{query.trim()}" · iTunes
              </span>
            </div>
            <div className="space-y-1">
              {searchLoading && (
                <div className="flex items-center gap-2 px-3 py-3 text-sm text-white/60">
                  <Loader2 size={14} className="animate-spin" />
                  Mencari di iTunes…
                </div>
              )}
              {!searchLoading && searchError && (
                <div className="px-3 py-3 text-sm text-red-300">{searchError}</div>
              )}
              {!searchLoading && !searchError && searchResults.length === 0 && (
                <div className="px-3 py-3 text-sm text-white/50">
                  Tidak ada lagu ditemukan.
                </div>
              )}
              {!searchLoading &&
                !searchError &&
                searchResults.map((track) => (
                  <div
                    role="button"
                    tabIndex={0}
                    key={track.id}
                    onClick={() => onPlayTrack(track, searchResults)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onPlayTrack(track, searchResults);
                      }
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-all duration-200 hover:border-white/10 hover:bg-white/5 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400"
                  >
                    <div
                      className="w-10 h-10 rounded-lg shrink-0"
                      style={{
                        background: track.cover
                          ? `url(${track.cover}) center/cover`
                          : "linear-gradient(135deg,#4f46e5,#6ee7b7)",
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {track.title}
                        </span>
                        {track.explicit && (
                          <span className="text-[10px] bg-white/10 px-1 py-0.5 rounded text-white/80">
                            E
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted">
                        <span className="truncate">{track.artist}</span>
                        <span className="mx-1">•</span>
                        <span className="truncate">{track.album}</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted font-mono hidden md:block">
                      {formatDuration(track.duration)}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(track.id);
                      }}
                      className={`btn-like ${track.liked ? "liked" : ""}`}
                      title={track.liked ? "Unlike" : "Like"}
                    >
                      <Heart size={14} strokeWidth={track.liked ? 0 : 2} />
                    </button>
                    <Play size={14} className="shrink-0 text-emerald-400" />
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Featured Artist Banner */}
        <section className="px-6 pt-8 pb-12">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={tabVariants}
            className="relative group"
          >
            <div className="glass-strong rounded-[24px] p-6 md:p-8 relative overflow-hidden h-64 md:h-80">
              <div
                className="absolute inset-0 -z-10 opacity-40 blur-[60px]"
                style={{
                  background: "radial-gradient(circle at 30% 30%, #6ee7b7 0%, transparent 50%)",
                }}
              />
              <div className="flex flex-col md:flex-row gap-6">
                <div
                  className="w-24 h-24 md:w-32 md:h-32 rounded-2xl shrink-0"
                  style={{
                    background: `url(${mockArtists[0].cover}) center/cover`,
                  }}
                />
                <div className="flex-1">
                  <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase mb-1">
                    Featured Artist
                  </span>
                  <h2 className="text-3xl font-bold text-white tracking-tight leading-tight">
                    Luna Wave
                  </h2>
                  <p className="text-white/60 mt-1">
                    {mockArtists[0].genre} ·{" "}
                    {mockArtists[0].monthlyListeners.toLocaleString()} monthly listeners
                  </p>
                  <div className="mt-5 flex items-center gap-3">
                    <button
                      className="btn-play flex items-center justify-center gap-2"
                      onClick={() => onPlayTrack(mockTracks[0], mockTracks)}
                    >
                      <Play size={18} />
                      <span className="font-bold text-[10px] uppercase tracking-wider">
                        Play
                      </span>
                    </button>
                    <button className="btn-icon" title="Follow">
                      <User size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tracks list */}
          <section className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                For You
              </h3>
              <span className="text-xs text-muted">Updated daily</span>
            </div>
            <div className="space-y-1">
              {mockTracks.map((track, idx) => (
                <motion.div
                  key={track.id}
                  initial="hidden"
                  animate="visible"
                  variants={listItemVariants}
                  transition={{ delay: idx * 0.04 }}
                  className="group relative"
                >
                  <TrackRow
                    track={track}
                    index={idx + 1}
                    isPlaying={activeTrackId === track.id && isPlaying}
                    liked={track.liked}
                    onPlay={() => onPlayTrack(track, mockTracks)}
                    onToggleLike={() => onToggleLike(track.id)}
                  />
                </motion.div>
              ))}
            </div>
          </section>
        </section>
      </div>

      {/* Progressive bottom blur / fade over the scroll area */}
      <div className="bottom-fade" />
    </main>
  );
};

type TrackRowProps = {
  track: Track;
  index: number;
  isPlaying: boolean;
  liked: boolean;
  onPlay: () => void;
  onToggleLike: () => void;
};

const TrackRow = ({
  track,
  index,
  isPlaying,
  liked,
  onPlay,
  onToggleLike,
}: TrackRowProps) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPlay}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPlay();
        }
      }}
      className="
        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
        transition-all duration-200
        hover:bg-white/5 hover:border-white/5 border border-transparent
        focus:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400
        cursor-pointer
      "
    >
      <span className="w-4 text-xs text-muted font-mono">{index}</span>
      <div
        className="w-10 h-10 rounded-lg shrink-0"
        style={{
          background: `url(${track.cover}) center/cover`,
        }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-medium text-white truncate">
            {track.title}
          </span>
          {track.explicit && (
            <span className="text-[10px] bg-white/10 px-1 py-0.5 rounded text-white/80">
              E
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-muted">
          <span className="truncate">{track.artist}</span>
          <span className="mx-1">•</span>
          <span className="truncate">{track.album}</span>
          <span className="mx-1">•</span>
          <span>{formatPlays(track.plays)}</span>
        </div>
      </div>
      <div className="text-xs text-muted font-mono hidden md:block">
        {formatDuration(track.duration)}
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLike();
          }}
          className={`btn-like ${liked ? "liked" : ""}`}
          title={liked ? "Unlike" : "Like"}
        >
          <Heart size={14} strokeWidth={liked ? 0 : 2} />
        </button>
        <button
          className="btn-icon p-1"
          title="More"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal size={14} strokeWidth={2} />
        </button>
      </div>
      {isPlaying && (
        <div className="ml-auto flex items-center gap-2 text-xs text-emerald-400 font-medium">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Playing</span>
          <Clock size={14} className="text-emerald-400" />
        </div>
      )}
    </div>
  );
};

// Artist mock used by the banner.
const mockArtists = [
  {
    cover: "https://picsum.photos/seed/nocty-av-1/200/200",
    name: "Luna Wave",
    genre: "Dream Pop / Synthwave",
    monthlyListeners: 4820000,
  },
];
