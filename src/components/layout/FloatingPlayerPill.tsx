/* ============================================================================
   NOCTY — FloatingPlayerPill (Zona 4: Bottom player kapsul mengambang)
   Menampilkan state nyata dari AudioEngine (position/duration/volume) dan
   menghubungkan seek/volume/play/prev/next ke engine.
   ============================================================================ */

import { motion } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Heart,
  Volume2,
  VolumeX,
  Mic,
  MoreHorizontal,
} from "lucide-react";
import { formatDuration } from "@/data/mockTracks";
import type { Track } from "@/data/mockTracks";
import type { EngineSnapshot } from "@/engine/AudioEngine";

type FloatingPlayerPillProps = {
  nowPlaying: Track | null;
  playback: EngineSnapshot;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onSetVolume: (v: number) => void;
  onToggleMute: () => void;
  onToggleLike: (id: string) => void;
  onToggleInspector: () => void;
};

export const FloatingPlayerPill = ({
  nowPlaying,
  playback,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onSetVolume,
  onToggleMute,
  onToggleLike,
  onToggleInspector,
}: FloatingPlayerPillProps) => {
  if (!nowPlaying) return null;

  const liked = nowPlaying.liked;
  const isPlaying = playback.state === "PLAYING";
  const duration = playback.duration || nowPlaying.duration || 0;
  const position = Math.min(playback.position, duration || playback.position);
  const progress = duration > 0 ? position / duration : 0;
  const volumePct = playback.muted ? 0 : playback.volume * 100;

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * duration);
  };

  const handleVolumeClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSetVolume(ratio);
  };

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="
        fixed left-1/2 -translate-x-1/2 bottom-[36px]
        z-[90] w-[720px] max-w-[90%] rounded-[9999px] glass-strong
        border border-white/14 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)]
        flex items-center gap-4 px-5 py-2.5
      "
    >
      {/* Cover + info */}
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="w-10 h-10 rounded-xl shrink-0 shadow-lg"
          style={{
            background: nowPlaying.cover
              ? `url(${nowPlaying.cover}) center/cover`
              : "linear-gradient(135deg,#4f46e5,#6ee7b7)",
          }}
        />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-white truncate">
            {nowPlaying.title}
          </span>
          <span className="text-[11px] text-white/60 truncate">
            {nowPlaying.artist}
          </span>
        </div>
      </div>

      {/* Like */}
      <button
        onClick={() => onToggleLike(nowPlaying.id)}
        className={`btn-like p-1 shrink-0 ${liked ? "liked" : ""}`}
        title={liked ? "Unlike" : "Like"}
      >
        <Heart size={16} strokeWidth={liked ? 0 : 2} />
      </button>

      {/* Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button className="btn-icon p-1" onClick={onPrev} title="Prev">
          <SkipBack size={16} strokeWidth={2} />
        </button>
        <button
          className="w-8 h-8 rounded-full bg-white text-[#0a0a0c] flex items-center justify-center shadow-lg"
          onClick={onTogglePlay}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={12} strokeWidth={2.5} /> : <Play size={12} strokeWidth={2.5} />}
        </button>
        <button className="btn-icon p-1" onClick={onNext} title="Next">
          <SkipForward size={16} strokeWidth={2} />
        </button>
        <button className="btn-icon p-1 text-white/60" title="Repeat">
          <Repeat size={14} strokeWidth={2} />
        </button>
      </div>

      {/* Flat seek bar (no wave effect) — clickable to seek */}
      <div className="flex-1 min-w-0 flex flex-col items-center gap-1">
        <div className="w-full flex items-center gap-1">
          <span className="text-[10px] text-white/40 font-mono shrink-0">
            {formatDuration(position)}
          </span>
          <div
            className="flex-1 h-[4px] rounded-full bg-white/10 overflow-hidden relative group cursor-pointer"
            role="slider"
            aria-valuenow={Math.round(position)}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-label="Seek"
            onClick={handleSeekClick}
          >
            <div className="absolute left-0 top-0 bottom-0 bg-emerald-400" style={{ width: `${progress * 100}%` }} />
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow ring-1 ring-white/20"
              style={{ left: `${progress * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-white/40 font-mono shrink-0">
            {formatDuration(duration)}
          </span>
        </div>
      </div>

      {/* Volume + mute + inspector */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          className="btn-icon p-1 text-white/60 hover:text-white"
          onClick={onToggleMute}
          title={playback.muted ? "Unmute" : "Mute"}
        >
          {playback.muted ? <VolumeX size={14} strokeWidth={2} /> : <Volume2 size={14} strokeWidth={2} />}
        </button>
        <div
          className="w-[110px] h-[4px] rounded-full bg-white/10 relative overflow-hidden cursor-pointer group"
          role="slider"
          aria-valuenow={Math.round(volumePct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Volume"
          onClick={handleVolumeClick}
        >
          <div className="absolute left-0 top-0 bottom-0 bg-emerald-400" style={{ width: `${volumePct}%` }} />
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow ring-1 ring-white/20"
            style={{ left: `${volumePct}%` }}
          />
        </div>
        <button
          className="btn-icon p-1 text-white/60 hover:text-white"
          onClick={onToggleInspector}
          title="Inspector / Lirik"
        >
          <Mic size={14} strokeWidth={2} />
        </button>
        <button
          className="btn-icon p-1 text-white/60 hover:text-white"
          title="More"
        >
          <MoreHorizontal size={12} strokeWidth={2} />
        </button>
      </div>
    </motion.div>
  );
};
