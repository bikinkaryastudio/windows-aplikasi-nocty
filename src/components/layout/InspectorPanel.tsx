/* ============================================================================
   NOCTY — InspectorPanel (Zona 3: Panel kanan collapsible)
   Tab: Now Playing · Lirik · Queue
   ============================================================================ */

import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import { useState } from "react";
import {
  Play,
  Pause,
  Heart,
  SkipBack,
  SkipForward,
  MoreHorizontal,
} from "lucide-react";
import {
  mockQueue,
  mockLyrics,
  formatDuration,
} from "@/data/mockTracks";
import type { Track } from "@/data/mockTracks";

type Tab = "nowplaying" | "lyrics" | "queue";

type InspectorPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  nowPlaying: Track | null;
  isPlaying: boolean;
  onToggleLike: (id: string) => void;
  onPlayTrack: (track: Track) => void;
};

const panelVariants: Variants = {
  hidden: { x: "100%", opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
};

const tabVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 32 },
  },
};

export const InspectorPanel = ({
  isOpen,
  onClose,
  nowPlaying,
  isPlaying,
  onToggleLike,
  onPlayTrack,
}: InspectorPanelProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("nowplaying");

  const liked = nowPlaying ? nowPlaying.liked : false;

  return (
    <AnimatePresence mode="wait">
      {isOpen && nowPlaying ? (
        <motion.div
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={panelVariants}
          className="
            fixed right-0 top-0 bottom-0 z-50
            w-[300px] glass-strong rounded-[24px] border-l
            flex flex-col
          "
          style={{
            right: "0",
            top: "0",
            bottom: "0",
            borderLeft: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <div className="flex flex-col h-full">
            {/* Header drag + close */}
            <header className="px-5 py-4 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white uppercase tracking-wider">
                  Inspector
                </span>
              </div>
              <button
                className="btn-icon p-1"
                onClick={onClose}
                title="Tutup panel"
              >
                <MoreHorizontal size={14} strokeWidth={2} />
              </button>
            </header>

            {/* Tabs */}
            <div className="flex px-5 py-3 gap-1">
              {["nowplaying", "lyrics", "queue"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as Tab)}
                  className={`
                    flex-1 px-3 py-2 rounded-lg text-xs font-medium
                    transition-all duration-200
                    ${activeTab === tab
                      ? "bg-white/20 text-white border border-white/30"
                      : "text-white/50 hover:bg-white/5"}
                  `}
                >
                  {tab === "nowplaying" && "Now Playing"}
                  {tab === "lyrics" && "Lirik"}
                  {tab === "queue" && "Queue"}
                </button>
              ))}
            </div>

            {/* Tab panels */}
            <div className="flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTab === "nowplaying" && (
                  <motion.div
                    key="nowplaying"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={tabVariants}
                    className="p-5 overflow-y-auto thin-scrollbar"
                  >
                    <NowPlayingContent
                      track={nowPlaying}
                      isPlaying={isPlaying}
                      liked={liked}
                      onToggleLike={() => onToggleLike(nowPlaying!.id)}
                      onPlayTrack={onPlayTrack}
                    />
                  </motion.div>
                )}
                {activeTab === "lyrics" && (
                  <motion.div
                    key="lyrics"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={tabVariants}
                    className="p-5 overflow-y-auto thin-scrollbar"
                  >
                    <LyricsContent track={nowPlaying} onPlayTrack={onPlayTrack} />
                  </motion.div>
                )}
                {activeTab === "queue" && (
                  <motion.div
                    key="queue"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={tabVariants}
                    className="p-5 overflow-y-auto thin-scrollbar"
                  >
                    <QueueContent onPlayTrack={onPlayTrack} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

type NowPlayingContentProps = {
  track: Track;
  isPlaying: boolean;
  liked: boolean;
  onToggleLike: () => void;
  onPlayTrack: (track: Track) => void;
};

const NowPlayingContent = ({
  track,
  isPlaying,
  liked,
  onToggleLike,
  onPlayTrack,
}: NowPlayingContentProps) => {
  return (
    <div className="space-y-5">
      {/* Cover */}
      <div className="relative">
        <div
          className="w-full h-48 rounded-2xl shadow-[0_0_60px_rgba(0,0,0,0.6)]"
          style={{
            background: `linear-gradient(135deg, #4f46e5, #6ee7b7),
              url(${track.cover}) center/cover`,
            backgroundBlendMode: "multiply",
          }}
        />
        <div className="absolute inset-0 rounded-2xl border border-white/10 pointer-events-none" />
        <button
          onClick={onToggleLike}
          className="absolute top-3 right-3 btn-like p-1 z-10"
          title={liked ? "Unlike" : "Like"}
        >
          <Heart size={20} strokeWidth={liked ? 0 : 2} />
        </button>
      </div>

      <div className="text-center">
        <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">
          Now Playing
        </span>
        <h2 className="text-xl font-bold text-white mt-1 leading-tight">
          {track.title}
        </h2>
        <p className="text-sm text-white/70 mt-0.5">{track.artist}</p>
        <p className="text-xs text-white/50 mt-1">{track.album}</p>
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-center gap-3">
        <button className="btn-icon" title="Prev">
          <SkipBack size={18} strokeWidth={2} />
        </button>
        <button
          className="w-10 h-10 rounded-full bg-emerald-400 text-[#051810] flex items-center justify-center"
          onClick={() => onPlayTrack(track)}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button className="btn-icon" title="Next">
          <SkipForward size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Active lyric snippet */}
      <div className="pt-3 border-t border-white/10">
        <span className="text-xs text-white/50 uppercase tracking-wider mb-2 block">
          Lirik saat ini
        </span>
        <p className="text-sm text-white/80 italic">
          "Velvet rain on boulevard lights"
        </p>
      </div>

      {/* Next in Queue card */}
      <div className="pt-3 border-t border-white/10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            Next in Queue
          </span>
          <span className="text-[10px] text-white/50">2 tracks</span>
        </div>
        <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 rounded-lg p-2" onClick={() => onPlayTrack(mockQueue[1])}>
          <div className="w-10 h-10 rounded-lg shrink-0" style={{
            background: `url(${mockQueue[1].cover}) center/cover`,
          }} />
          <div className="flex-1 min-w-0">
            <span className="text-xs font-medium text-white truncate">{mockQueue[1].title}</span>
            <span className="text-[10px] text-white/50">{mockQueue[1].artist}</span>
          </div>
          <Play size={12} className="text-emerald-400" />
        </div>
      </div>
    </div>
  );
};

type LyricsContentProps = {
  track: Track | null;
  onPlayTrack: (track: Track) => void;
};

const LyricsContent = ({ track, onPlayTrack }: LyricsContentProps) => {
  return (
    <div className="space-y-3">
      <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">
        Lirik — {track ? track.title : "Unknown"}
      </span>
      <div className="space-y-2">
        {mockLyrics.map((line, idx) => (
          <button
            key={idx}
            onClick={() => {
              if (track) onPlayTrack(track);
            }}
            className="
              w-full flex items-center gap-3 px-3 py-2 rounded-lg
              text-left transition-colors duration-200
              bg-white/10 text-white
            "
          >
            <span className="w-10 text-[10px] text-muted font-mono">
              {Math.floor(line.time / 60)}:{String(line.time % 60).padStart(2, "0")}
            </span>
            <span className="text-sm">{line.text}</span>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-white/40 italic mt-4">
        Lirik dummy untuk preview Fase 1. Sinkronisasi real datang di Fase 2.
      </p>
    </div>
  );
};

type QueueContentProps = {
  onPlayTrack: (track: Track) => void;
};

const QueueContent = ({ onPlayTrack }: QueueContentProps) => {
  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">
        Antrean selanjutnya
      </span>
      {mockQueue.map((track, idx) => (
        <button
          key={track.id}
          onClick={() => onPlayTrack(track)}
          className="
            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
            text-left transition-colors duration-200
            hover:bg-white/5 border border-transparent
          "
        >
          <span className="w-4 text-xs text-muted font-mono">{idx + 1}</span>
          <div className="w-8 h-8 rounded-md shrink-0" style={{
            background: `url(${track.cover}) center/cover`,
          }} />
          <div className="flex-1 min-w-0">
            <span className="text-xs font-medium text-white truncate">{track.title}</span>
            <span className="text-[10px] text-white/50">{track.artist}</span>
          </div>
          <span className="text-[10px] text-white/40">{formatDuration(track.duration)}</span>
        </button>
      ))}
    </div>
  );
};
