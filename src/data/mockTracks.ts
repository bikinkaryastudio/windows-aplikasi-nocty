/* ============================================================================
   NOCTY — Mock Data (Fase 1 preview)
   Realistic fixtures so the shell can be tested in `npm run dev` / preview.
   Replace with Supabase + MoodRadioEngine in later phases.
   ============================================================================ */

export type Track = {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  duration: number; // seconds
  plays: number;
  explicit: boolean;
  liked: boolean;
  synced: boolean; // synced from Spotify / YT Music
  offline: boolean;
  /** Streamable preview URL (iTunes 30s preview). Tanpa ini, engine audio tidak bisa memutar. */
  previewUrl?: string;
};

export type Artist = {
  id: string;
  name: string;
  cover: string;
  monthlyListeners: number;
  verified: boolean;
  genre: string;
};

export type Playlist = {
  id: string;
  title: string;
  cover: string;
  owner: string;
  trackCount: number;
  synced: boolean; // synced from Spotify / YT Music
  offline: boolean;
};

export type TwinRoom = {
  id: string;
  name: string;
  cover: string;
  host: string;
  listeners: number;
  playing: Track | null;
};

export type LyricLine = {
  time: number; // seconds
  text: string;
};

/* ---- Cover / avatar placeholders (Picsum) ---- */
const cover = (seed: number) => `https://picsum.photos/seed/nocty-${seed}/600/600`;
const avatar = (seed: number) => `https://picsum.photos/seed/nocty-av-${seed}/200/200`;

/* ---- Tracks ---- */
export const mockTracks: Track[] = [
  {
    id: "t1",
    title: "Midnight Circuit",
    artist: "Luna Wave",
    album: "Neon Nocturne",
    cover: cover(11),
    duration: 218,
    plays: 3421000,
    explicit: false,
    liked: true,
    synced: true,
    offline: true,
  },
  {
    id: "t2",
    title: "Velvet Rain",
    artist: "Kael",
    album: "Afterhours",
    cover: cover(22),
    duration: 194,
    plays: 2105000,
    explicit: false,
    liked: false,
    synced: false,
    offline: false,
  },
  {
    id: "t3",
    title: "Static Bloom",
    artist: "Sora & Joni",
    album: "Glass Garden",
    cover: cover(33),
    duration: 246,
    plays: 1580000,
    explicit: false,
    liked: false,
    synced: true,
    offline: false,
  },
  {
    id: "t4",
    title: "Echo Chamber",
    artist: "Mire",
    album: "Depths",
    cover: cover(44),
    duration: 272,
    plays: 980000,
    explicit: true,
    liked: false,
    synced: false,
    offline: true,
  },
  {
    id: "t5",
    title: "Floating",
    artist: "Luna Wave",
    album: "Neon Nocturne",
    cover: cover(55),
    duration: 176,
    plays: 4210000,
    explicit: false,
    liked: true,
    synced: true,
    offline: false,
  },
  {
    id: "t6",
    title: "Cassette Hiss",
    artist: "Orbit Hotel",
    album: "Tape Deck",
    cover: cover(66),
    duration: 228,
    plays: 1230000,
    explicit: false,
    liked: false,
    synced: false,
    offline: false,
  },
  {
    id: "t7",
    title: "Glass Horizon",
    artist: "Sora & Joni",
    album: "Glass Garden",
    cover: cover(77),
    duration: 310,
    plays: 770000,
    explicit: false,
    liked: false,
    synced: true,
    offline: true,
  },
  {
    id: "t8",
    title: "Low Light",
    artist: "Kael",
    album: "Afterhours",
    cover: cover(88),
    duration: 201,
    plays: 1640000,
    explicit: false,
    liked: false,
    synced: false,
    offline: false,
  },
];

export const getTrackById = (id: string): Track | undefined =>
  mockTracks.find((t) => t.id === id);

/* ---- Artists ---- */
export const mockArtists: Artist[] = [
  {
    id: "a1",
    name: "Luna Wave",
    cover: avatar(1),
    monthlyListeners: 4820000,
    verified: true,
    genre: "Dream Pop / Synthwave",
  },
  {
    id: "a2",
    name: "Kael",
    cover: avatar(2),
    monthlyListeners: 2910000,
    verified: true,
    genre: "Alt R&B",
  },
  {
    id: "a3",
    name: "Sora & Joni",
    cover: avatar(3),
    monthlyListeners: 1750000,
    verified: false,
    genre: "Indie Electronic",
  },
  {
    id: "a4",
    name: "Mire",
    cover: avatar(4),
    monthlyListeners: 840000,
    verified: false,
    genre: "Dark Ambient",
  },
  {
    id: "a5",
    name: "Orbit Hotel",
    cover: avatar(5),
    monthlyListeners: 2100000,
    verified: true,
    genre: "Lo-Fi House",
  },
];

/* ---- Playlists ---- */
export const mockPlaylists: Playlist[] = [
  {
    id: "p1",
    title: "Liquid Night",
    cover: cover(101),
    owner: "NOCTY Editorial",
    trackCount: 42,
    synced: false,
    offline: false,
  },
  {
    id: "p2",
    title: "Deep Focus",
    cover: cover(102),
    owner: "NOCTY Editorial",
    trackCount: 28,
    synced: false,
    offline: false,
  },
  {
    id: "p3",
    title: "Spotify Likes",
    cover: cover(103),
    owner: "Synced from Spotify",
    trackCount: 114,
    synced: true,
    offline: false,
  },
  {
    id: "p4",
    title: "Offline Vault",
    cover: cover(104),
    owner: "You",
    trackCount: 61,
    synced: false,
    offline: true,
  },
  {
    id: "p5",
    title: "YT Music Mix",
    cover: cover(105),
    owner: "Synced from YouTube Music",
    trackCount: 89,
    synced: true,
    offline: false,
  },
];

/* ---- Offline collection ---- */
export const mockOfflineTracks: Track[] = mockTracks.filter((t) => t.offline);

/* ---- Twin Rooms ---- */
export const mockTwinRooms: TwinRoom[] = [
  {
    id: "r1",
    name: "Rainy Tokyo",
    cover: cover(201),
    host: "Luna Wave",
    listeners: 1240,
    playing: mockTracks[4],
  },
  {
    id: "r2",
    name: "Vinyl Hour",
    cover: cover(202),
    host: "Kael",
    listeners: 670,
    playing: mockTracks[3],
  },
  {
    id: "r3",
    name: "Glass Garden Live",
    cover: cover(203),
    host: "Sora & Joni",
    listeners: 2100,
    playing: null,
  },
];

/* ---- Queue (dummy) ---- */
export const mockQueue: Track[] = [
  mockTracks[0],
  mockTracks[1],
  mockTracks[2],
  mockTracks[6],
];

/* ---- Dummy lyrics (synced to track t1 "Midnight Circuit") ---- */
export const mockLyrics: LyricLine[] = [
  { time: 0, text: "Midnight circuit, humming low" },
  { time: 5, text: "Neon veins across the glass" },
  { time: 11, text: "I was walking through the static" },
  { time: 17, text: "Waiting for the rain to start" },
  { time: 23, text: "Velvet rain on boulevard lights" },
  { time: 29, text: "You were never meant to stay" },
  { time: 35, text: "But the city kept us close" },
  { time: 41, text: "Midnight circuit, humming low" },
  { time: 47, text: "Static bloom in the dark" },
  { time: 53, text: "Echo chamber of your name" },
  { time: 59, text: "Floating past the glass horizon" },
  { time: 65, text: "Low light, slow burn" },
  { time: 71, text: "I am still here" },
];

/* ---- Helpers ---- */
export const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const formatPlays = (n: number): string => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
};
