/* ============================================================================
   NOCTY — Sidebar (Zona 1: Glass Rail kiri)
   ============================================================================ */

import { useState, type ReactNode } from "react";
import {
  Home,
  Library,
  Radio,
  Users,
  Heart,
  Download,
  ListMusic,
  Play,
  Loader2,
  SearchX,
} from "lucide-react";
import { mockPlaylists } from "@/data/mockTracks";
import type { Playlist, Track } from "@/data/mockTracks";

export type NavItem =
  | "home"
  | "library"
  | "radio"
  | "twins"
  | "liked"
  | "offline"
  | string;

type SidebarProps = {
  activeRoute: NavItem;
  onNavigate: (route: NavItem) => void;
  query: string;
  onQueryChange: (value: string) => void;
  searchResults: Track[];
  searchLoading: boolean;
  searchError: string | null;
  onPlayTrack: (track: Track, queue?: Track[]) => void;
};

const ICONS: Record<string, ReactNode> = {
  home: <Home size={16} />,
  library: <Library size={16} />,
  radio: <Radio size={16} />,
  twins: <Users size={16} />,
  liked: <Heart size={16} />,
  offline: <Download size={16} />,
  playlist: <ListMusic size={16} />,
};

const MENU_ITEMS: { id: NavItem; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "library", label: "Library" },
  { id: "radio", label: "Radio Unlimited" },
  { id: "twins", label: "Twin Rooms" },
];

const LIBRARY_ITEMS: { id: NavItem; label: string; icon: keyof typeof ICONS }[] = [
  { id: "liked", label: "Liked Songs", icon: "liked" },
  { id: "offline", label: "Offline Collection", icon: "offline" },
];

export const Sidebar = ({
  activeRoute,
  onNavigate,
  query,
  onQueryChange,
  searchResults,
  searchLoading,
  searchError,
  onPlayTrack,
}: SidebarProps) => {
  const [hovered, setHovered] = useState<NavItem | null>(null);
  const showResults = query.trim().length > 0;

  return (
    <aside
      className="
        fixed left-0 top-0 bottom-0 z-40
        w-64 glass glass-rounded
        border-r-0 border-b
        flex flex-col
        transition-all duration-300
      "
      style={{
        borderRadius: 0,
        height: "100vh",
        borderRight: "1px solid rgba(255,255,255,0.14)",
        borderBottom: "1px solid rgba(255,255,255,0.14)",
      }}
    >
      <div className="flex flex-col h-full">
        {/* Header: logo + search */}
        <div className="flex flex-col gap-3 px-5 pt-6 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl glass-strong flex items-center justify-center">
              <span className="text-xs font-bold tracking-wider text-emerald-400">
                N
              </span>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              NOCTY
            </span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">
              Search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cari lagu, artis, playlist…"
              className="search-capsule w-full pl-8 pr-8"
              onMouseDown={(e) => e.stopPropagation()}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted text-xs">
              🔍
            </span>
            {query.trim().length > 0 && (
              <button
                className="absolute right-8 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                onClick={() => onQueryChange("")}
                aria-label="Bersihkan pencarian"
              >
                ✕
              </button>
            )}
          </div>

          {/* Search results dropdown (iTunes) — tampil saat mengetik */}
          {showResults && (
            <div className="mt-2 overflow-y-auto thin-scrollbar max-h-[40vh] rounded-xl glass border border-white/10 bg-black/40 backdrop-blur-md">
              <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-muted font-semibold">
                Hasil Pencarian
              </div>
              {searchLoading && (
                <div className="flex items-center gap-2 px-3 py-3 text-xs text-white/60">
                  <Loader2 size={12} className="animate-spin" />
                  Mencari…
                </div>
              )}
              {!searchLoading && searchError && (
                <div className="flex items-center gap-2 px-3 py-3 text-xs text-red-300">
                  <SearchX size={12} />
                  {searchError}
                </div>
              )}
              {!searchLoading && !searchError && searchResults.length === 0 && (
                <div className="px-3 py-3 text-xs text-white/50">
                  Tidak ada hasil untuk "{query.trim()}"
                </div>
              )}
              {!searchLoading &&
                !searchError &&
                searchResults.map((track) => (
                  <button
                    key={track.id}
                    onClick={() => onPlayTrack(track, searchResults)}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-white/10"
                  >
                    <div
                      className="w-8 h-8 rounded-md shrink-0"
                      style={{
                        background: track.cover
                          ? `url(${track.cover}) center/cover`
                          : "linear-gradient(135deg,#4f46e5,#6ee7b7)",
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {track.title}
                      </div>
                      <div className="text-[10px] text-white/50 truncate">
                        {track.artist} · {track.album}
                      </div>
                    </div>
                    <Play size={12} className="shrink-0 text-emerald-400" />
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Main menu */}
        <nav className="flex-1 px-3 py-2 overflow-y-auto thin-scrollbar">
          <div className="px-2 pb-1 text-[10px] uppercase tracking-wider text-muted font-semibold mb-2">
            Main
          </div>
          {MENU_ITEMS.map((item) => (
            <NavButton
              key={item.id}
              item={item}
              active={activeRoute === item.id}
              onNavigate={onNavigate}
              hovered={hovered === item.id}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
        </nav>

        {/* Library section */}
        <div className="px-3 py-2 border-t border-white/5">
          <div className="px-2 pb-1 text-[10px] uppercase tracking-wider text-muted font-semibold mb-2">
            Library
          </div>
          <nav className="overflow-y-auto thin-scrollbar max-h-[300px]">
            {LIBRARY_ITEMS.map((item) => (
              <NavButton
                key={item.id}
                item={{ id: item.id, label: item.label }}
                active={activeRoute === item.id}
                onNavigate={onNavigate}
                hovered={hovered === item.id}
                icon={ICONS[item.icon]}
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered(null)}
              />
            ))}
            <div className="px-3 py-2">
              <div className="px-2 pb-1 text-[10px] uppercase tracking-wider text-muted font-semibold mb-2">
                Playlists
              </div>
              {mockPlaylists.map((pl) => (
                <PlaylistRow
                  key={pl.id}
                  playlist={pl}
                  active={activeRoute === `playlist:${pl.id}`}
                  onNavigate={() => onNavigate(`playlist:${pl.id}` as NavItem)}
                />
              ))}
            </div>
          </nav>
        </div>

        {/* Footer */}
        <div className="px-5 pt-4 pb-6 border-t border-white/5">
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Online · Liquid Glass UI</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

type NavButtonProps = {
  item: { id: NavItem; label: string };
  active: boolean;
  onNavigate: (route: NavItem) => void;
  hovered: boolean;
  icon?: ReactNode;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
};

const NavButton = ({
  item,
  active,
  onNavigate,
  hovered,
  icon,
  onMouseEnter,
  onMouseLeave,
}: NavButtonProps) => {
  const Icon = icon || ICONS[item.id];
  const isActiveOrHovered = active || hovered;

  return (
    <button
      onClick={() => onNavigate(item.id)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`
        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
        transition-all duration-200
        ${isActiveOrHovered
          ? "bg-white/10 text-white border border-white/20"
          : "text-white/60 hover:bg-white/5"}
      `}
    >
      <div className="flex h-4 w-4 items-center justify-center shrink-0 opacity-70">
        {Icon}
      </div>
      <span className="font-medium">{item.label}</span>
      {active && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />
      )}
    </button>
  );
};

type PlaylistRowProps = {
  playlist: Playlist;
  active: boolean;
  onNavigate: () => void;
};

const PlaylistRow = ({
  playlist,
  active,
  onNavigate,
}: PlaylistRowProps) => {
  const platformLabel = playlist.id === "p3" ? "Spotify" : playlist.id === "p5" ? "YouTube Music" : "";

  return (
    <button
      onClick={onNavigate}
      className={`
        flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs
        transition-all duration-200
        ${active ? "bg-white/10 text-white" : "text-white/50 hover:bg-white/5"}
      `}
    >
      <div className="w-6 h-6 rounded-md shrink-0" style={{ background: `url(${playlist.cover}) center/cover` }} />
      <span className="truncate w-full">{playlist.title}</span>
      <span className="ml-auto flex items-center gap-1 text-[10px]">
        {platformLabel && (
          <span className="text-muted truncate max-w-[80px]">{platformLabel}</span>
        )}
        <span className="text-muted">
          {playlist.synced ? "Synced" : playlist.offline ? "Offline" : ""}
        </span>
      </span>
    </button>
  );
};
