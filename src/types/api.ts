import type { MatchResult, PlatformTrack } from "./match";
import type { ParsedSetlist, Track } from "./track";

export type ParseResponse = ParsedSetlist;

export interface MatchRequest {
  tracks: Track[];
}

export interface MatchResponse {
  results: MatchResult[];
}

export interface SearchResponse {
  tracks: PlatformTrack[];
}

export interface CreatePlaylistRequest {
  name: string;
  description?: string;
  isPublic: boolean;
  trackUris: string[];
}

export interface CreatePlaylistResponse {
  id: string;
  url: string;
  trackCount: number;
}

export interface ApiErrorResponse {
  error: string;
}
