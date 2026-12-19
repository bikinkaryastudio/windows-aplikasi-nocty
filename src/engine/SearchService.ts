/* ============================================================================
   NOCTY — SearchService
   Real search via the iTunes Search API (public, no API key) so the app can
   search real songs and play their 30s preview audio. Maps results onto the
   shared `Track` type; cover upgraded to 600x600 for sharpness.
   ============================================================================ */

import type { Track } from "@/data/mockTracks";

const ITUNES_BASE = "https://itunes.apple.com/search";
const COUNTRY = "ID";

type iTunesRaw = {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  trackExplicitness?: string;
};

type iTunesResponse = {
  resultCount?: number;
  results?: iTunesRaw[];
};

/** Upgrade a 100x100 cover to the 600x600 Apple-bordered variant. */
const toSharpCover = (url: string): string =>
  url.replace(/100x100bb/, "600x600bb");

export function mapItunesToTrack(raw: iTunesRaw): Track {
  return {
    id: String(raw.trackId ?? Math.random().toString(36).slice(2)),
    title: raw.trackName ?? "Unknown Track",
    artist: raw.artistName ?? "Unknown Artist",
    album: raw.collectionName ?? "Unknown Album",
    cover: toSharpCover(raw.artworkUrl100 ?? ""),
    duration: Math.max(0, Math.round((raw.trackTimeMillis ?? 0) / 1000)),
    plays: 0,
    explicit: raw.trackExplicitness === "explicit",
    liked: false,
    synced: false,
    offline: false,
    previewUrl: raw.previewUrl,
  };
}

/**
 * Search the iTunes catalog. Pass an AbortSignal to cancel in-flight requests
 * (used by the debounced sidebar search so stale results are dropped).
 */
export async function searchTracks(
  query: string,
  options?: { signal?: AbortSignal; limit?: number },
): Promise<Track[]> {
  const term = query.trim();
  if (!term) return [];
  if (options?.signal?.aborted) return [];

  const limit = options?.limit ?? 20;
  const params = new URLSearchParams({
    term,
    media: "music",
    entity: "song",
    limit: String(limit),
    country: COUNTRY,
  });

  const url = `${ITUNES_BASE}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, { signal: options?.signal });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return [];
    throw err;
  }

  if (!response.ok) {
    throw new Error(`Pencarian gagal (HTTP ${response.status})`);
  }

  const data = (await response.json()) as iTunesResponse;
  const results = data.results ?? [];
  return results.map(mapItunesToTrack);
}
