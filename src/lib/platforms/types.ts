import type { PlatformTrack } from "@/types/match";

export type PlatformId = "spotify";

export interface CreatePlaylistInput {
  name: string;
  description?: string;
  isPublic: boolean;
}

export interface CreatedPlaylist {
  id: string;
  url: string;
}

export interface MusicPlatform {
  readonly id: PlatformId;
  searchTracks(query: string, limit?: number): Promise<PlatformTrack[]>;
  createPlaylist(input: CreatePlaylistInput): Promise<CreatedPlaylist>;
  addTracks(playlistId: string, trackUris: string[]): Promise<void>;
}
