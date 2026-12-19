/* ============================================================================
   NOCTY — AudioEngine
   Single <audio> HTML5 element with a small state machine, stream-URL cache
   (TTL), AbortController cancellation on fast track changes, and exponential
   backoff retry (3 attempts) before surfacing "Jalur audio sibuk".
   ============================================================================ */

import type { Track } from "@/data/mockTracks";

export type EngineState =
  | "IDLE"
  | "RESOLVING"
  | "BUFFERING"
  | "PLAYING"
  | "PAUSED"
  | "ERROR";

export type EngineSnapshot = {
  state: EngineState;
  error: string | null;
  trackId: string | null;
  title: string;
  artist: string;
  cover: string;
  position: number; // seconds
  duration: number; // seconds (max known)
  volume: number;
  muted: boolean;
  hasStream: boolean;
};

const STREAM_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 400;

const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });

const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n));

export class AudioEngine {
  private readonly audio: HTMLAudioElement;
  private listeners = new Set<(s: EngineSnapshot) => void>();

  private urlCache = new Map<string, { url: string; expiresAt: number }>();

  private abortRef: AbortController | null = null;

  private currentTrack: Track | null = null;

  private state: EngineState = "IDLE";
  private error: string | null = null;
  private position = 0;
  private duration = 0;
  private volume = 0.8;
  private muted = false;

  /** Optional callback fired when the current track ends naturally. */
  onEnded: (() => void) | null = null;

  constructor() {
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.volume = this.volume;
    this.audio.muted = this.muted;

    this.audio.addEventListener("loadedmetadata", () => {
      this.duration = Number.isFinite(this.audio.duration)
        ? this.audio.duration
        : this.currentTrack?.duration ?? 0;
      this.notify();
    });
    this.audio.addEventListener("timeupdate", () => {
      this.position = this.audio.currentTime;
      this.notify();
    });
    this.audio.addEventListener("playing", () => {
      this.state = "PLAYING";
      this.error = null;
      this.notify();
    });
    this.audio.addEventListener("pause", () => {
      if (this.state !== "PLAYING") {
        this.state = "PAUSED";
        this.notify();
      }
    });
    this.audio.addEventListener("waiting", () => {
      this.state = "BUFFERING";
      this.notify();
    });
    this.audio.addEventListener("canplay", () => {
      if (this.state === "BUFFERING") {
        this.state = "PLAYING";
        this.notify();
      }
    });
    this.audio.addEventListener("ended", () => {
      this.state = "IDLE";
      this.position = this.duration;
      this.notify();
      this.onEnded?.();
    });
    this.audio.addEventListener("error", () => {
      if (this.state === "RESOLVING" || this.state === "BUFFERING") return;
      this.setState("ERROR", "Jalur audio sibuk");
    });
  }

  subscribe(fn: (s: EngineSnapshot) => void): () => void {
    this.listeners.add(fn);
    fn(this.getSnapshot());
    return () => this.listeners.delete(fn);
  }

  getSnapshot(): EngineSnapshot {
    return {
      state: this.state,
      error: this.error,
      trackId: this.currentTrack?.id ?? null,
      title: this.currentTrack?.title ?? "",
      artist: this.currentTrack?.artist ?? "",
      cover: this.currentTrack?.cover ?? "",
      position: this.position,
      duration: this.duration || this.currentTrack?.duration || 0,
      volume: this.volume,
      muted: this.muted,
      hasStream: Boolean(this.currentTrack?.previewUrl),
    };
  }

  getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  /** Resolve a playable stream URL for a track, honoring cache TTL + abort. */
  private async resolveStreamUrl(
    track: Track,
    signal: AbortSignal,
  ): Promise<string | null> {
    if (!track.previewUrl) return null;

    const cached = this.urlCache.get(track.id);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.url;
    }

    // Asynchronous resolution point; abortable so rapid track switches cancel it.
    try {
      await sleep(0, signal);
    } catch {
      return null;
    }
    if (signal.aborted) return null;

    // The preview URL is already a direct stream; cache it for TTL reuse.
    this.urlCache.set(track.id, {
      url: track.previewUrl,
      expiresAt: Date.now() + STREAM_CACHE_TTL_MS,
    });
    return track.previewUrl;
  }

  /** Attempt to play the current audio source with exponential backoff. */
  private async playWithRetry(signal: AbortSignal): Promise<boolean> {
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      if (signal.aborted) return false;
      try {
        await this.audio.play();
        return true;
      } catch (err) {
        if (signal.aborted) return false;
        const name = (err as Error)?.name;
        // AbortError means we were superseded — do not retry.
        if (name === "AbortError") return false;
        if (attempt < MAX_RETRIES - 1) {
          const delay = RETRY_BASE_DELAY_MS * Math.pow(2, attempt);
          await sleep(delay, signal).catch(() => undefined);
        }
      }
    }
    return false;
  }

  async playTrack(track: Track): Promise<void> {
    // Cancel any in-flight resolution for the previous track.
    this.abortRef?.abort();
    const controller = new AbortController();
    this.abortRef = controller;

    this.currentTrack = track;
    this.error = null;
    this.position = 0;
    this.duration = track.duration || 0;

    if (!track.previewUrl) {
      this.setState("ERROR", "Lagu ini belum punya stream preview");
      this.notify();
      return;
    }

    this.setState("RESOLVING");
    this.notify();

    let url: string | null;
    try {
      url = await this.resolveStreamUrl(track, controller.signal);
    } catch {
      url = null;
    }
    if (controller.signal.aborted) return;

    if (!url) {
      this.setState("ERROR", "Jalur audio sibuk");
      this.notify();
      return;
    }

    this.audio.src = url;
    this.audio.load();

    this.setState("BUFFERING");
    this.notify();

    const ok = await this.playWithRetry(controller.signal);
    if (controller.signal.aborted) return;
    if (!ok) {
      this.setState("ERROR", "Jalur audio sibuk");
      this.notify();
    }
  }

  async togglePlay(): Promise<void> {
    if (this.state === "PLAYING") {
      this.audio.pause();
      return;
    }
    if (this.state === "ERROR" && this.currentTrack) {
      // Retry playback on the current track.
      await this.playTrack(this.currentTrack);
      return;
    }
    if (this.currentTrack) {
      if (!this.audio.src) {
        await this.playTrack(this.currentTrack);
      } else {
        await this.playWithRetry(this.abortRef?.signal ?? new AbortController().signal).catch(
          () => undefined,
        );
      }
    }
  }

  seek(seconds: number): void {
    if (!this.audio.src) return;
    const max = this.duration || this.audio.duration || 0;
    const target = clamp(seconds, 0, Math.max(0, max - 0.25));
    try {
      this.audio.currentTime = target;
      this.position = target;
      this.notify();
    } catch {
      // Seek may fail before metadata loads; ignore.
    }
  }

  seekBy(seconds: number): void {
    this.seek(this.position + seconds);
  }

  setVolume(volume: number): void {
    this.volume = clamp(volume, 0, 1);
    this.audio.volume = this.volume;
    if (this.volume > 0) this.muted = false;
    this.audio.muted = this.muted;
    this.notify();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.audio.muted = muted;
    this.notify();
  }

  toggleMute(): void {
    this.setMuted(!this.muted);
  }

  private setState(state: EngineState, message?: string): void {
    this.state = state;
    this.error = message ?? null;
    this.notify();
  }

  private notify(): void {
    const snapshot = this.getSnapshot();
    for (const fn of this.listeners) fn(snapshot);
  }
}

export const audioEngine = new AudioEngine();
