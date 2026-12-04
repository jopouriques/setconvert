import type { LoadedSetlist } from "./types";

// The Spotify login is a full-page redirect, so the parsed setlist is kept across it.
const STORAGE_KEY = "setconvert:setlist";

export const loadStoredSetlist = (): LoadedSetlist | null => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as LoadedSetlist;
    return Array.isArray(parsed.tracks) && typeof parsed.fileName === "string" ? parsed : null;
  } catch {
    return null;
  }
};

export const storeSetlist = (setlist: LoadedSetlist | null) => {
  try {
    if (setlist) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(setlist));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode, quota); the flow still works without persistence.
  }
};
