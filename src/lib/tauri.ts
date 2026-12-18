/* ============================================================================
   NOCTY — Tauri bridge helpers
   Safe to import in plain web preview: every Tauri call is guarded by isTauri().
   ============================================================================ */

import { invoke } from "@tauri-apps/api/core";

export const isTauri = (): boolean => {
  return (
    typeof window !== "undefined" &&
    // Injected by the Tauri runtime; absent in plain web preview.
    Boolean((window as unknown as Record<string, unknown>).__TAURI__)
  );
};

/** Minimize the window (no-op in web preview). */
export const minimizeWindow = async (): Promise<void> => {
  if (!isTauri()) return;
  try {
    await invoke("core:window:minimize");
  } catch {
    // no-op
  }
};

/** Toggle maximize / unmaximize (no-op in web preview). */
export const toggleMaximizeWindow = async (): Promise<void> => {
  if (!isTauri()) return;
  try {
    await invoke("core:window:toggleMaximize");
  } catch {
    // no-op
  }
};

/** Close the window (no-op in web preview). */
export const closeWindow = async (): Promise<void> => {
  if (!isTauri()) return;
  try {
    await invoke("core:window:close");
  } catch {
    // no-op
  }
};

/** Start window dragging from the titlebar (no-op in web preview). */
export const startDragging = async (): Promise<void> => {
  if (!isTauri()) return;
  try {
    await invoke("core:window:startDragging");
  } catch {
    // no-op
  }
};
