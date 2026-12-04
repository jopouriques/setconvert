import type { CreatePlaylistRequest, MatchRequest } from "@/types/api";
import type { Track } from "@/types/track";

export const MAX_TRACKS_PER_MATCH_REQUEST = 50;
export const MAX_PLAYLIST_TRACKS = 1000;
const MAX_PLAYLIST_NAME_LENGTH = 100;
const MAX_PLAYLIST_DESCRIPTION_LENGTH = 300;
const SPOTIFY_TRACK_URI = /^spotify:track:[A-Za-z0-9]{22}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

const isOptional = (value: unknown, type: "string" | "number") => value === undefined || typeof value === type;

const isTrack = (value: unknown): value is Track =>
  isRecord(value) &&
  typeof value.position === "number" &&
  isNonEmptyString(value.artist) &&
  isNonEmptyString(value.title) &&
  isOptional(value.mix, "string") &&
  isOptional(value.bpm, "number") &&
  isOptional(value.key, "string") &&
  isOptional(value.durationMs, "number");

export const parseMatchRequest = (body: unknown): MatchRequest | null => {
  if (!isRecord(body) || !Array.isArray(body.tracks)) return null;
  if (body.tracks.length === 0 || body.tracks.length > MAX_TRACKS_PER_MATCH_REQUEST) return null;
  if (!body.tracks.every(isTrack)) return null;
  return { tracks: body.tracks };
};

export const parseCreatePlaylistRequest = (body: unknown): CreatePlaylistRequest | null => {
  if (!isRecord(body)) return null;

  const { name, description, isPublic, trackUris } = body;
  if (!isNonEmptyString(name) || name.length > MAX_PLAYLIST_NAME_LENGTH) return null;
  if (description !== undefined && (typeof description !== "string" || description.length > MAX_PLAYLIST_DESCRIPTION_LENGTH)) {
    return null;
  }
  if (typeof isPublic !== "boolean") return null;
  if (!Array.isArray(trackUris) || trackUris.length === 0 || trackUris.length > MAX_PLAYLIST_TRACKS) return null;
  if (!trackUris.every((uri) => typeof uri === "string" && SPOTIFY_TRACK_URI.test(uri))) return null;

  return { name: name.trim(), description: description?.trim() || undefined, isPublic, trackUris };
};
