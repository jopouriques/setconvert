import type { PlatformTrack } from "@/types/match";
import type { CreatedPlaylist, CreatePlaylistInput, MusicPlatform } from "../types";

const API_BASE_URL = "https://api.spotify.com/v1";
const MAX_RETRIES = 3;
const DEFAULT_RETRY_AFTER_SECONDS = 2;
const MAX_TRACKS_PER_REQUEST = 100;
const MAX_SEARCH_LIMIT = 10;

interface SpotifyImage {
  url: string;
}

interface SpotifyTrackObject {
  id: string;
  uri: string;
  name: string;
  duration_ms: number;
  artists: { name: string }[];
  album?: { name: string; images?: SpotifyImage[] };
  external_urls?: { spotify?: string };
}

interface SpotifySearchResponse {
  tracks?: { items: (SpotifyTrackObject | null)[] };
}

interface SpotifyPlaylistResponse {
  id: string;
  external_urls: { spotify: string };
}

interface SpotifyUserResponse {
  id: string;
}

export class SpotifyApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const toPlatformTrack = (track: SpotifyTrackObject): PlatformTrack => ({
  id: track.id,
  uri: track.uri,
  title: track.name,
  artists: track.artists.map((artist) => artist.name),
  album: track.album?.name,
  durationMs: track.duration_ms,
  imageUrl: track.album?.images?.at(-1)?.url ?? track.album?.images?.[0]?.url,
  externalUrl: track.external_urls?.spotify,
});

const chunk = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size));
  return chunks;
};

const readErrorMessage = async (response: Response) => {
  try {
    const body = (await response.json()) as { error?: { message?: string } | string };
    if (typeof body.error === "string") return body.error;
    return body.error?.message ?? response.statusText;
  } catch {
    return response.statusText;
  }
};

export class SpotifyPlatform implements MusicPlatform {
  readonly id = "spotify" as const;

  constructor(private readonly accessToken: string) {}

  async searchTracks(query: string, limit = MAX_SEARCH_LIMIT): Promise<PlatformTrack[]> {
    const params = new URLSearchParams({
      q: query,
      type: "track",
      limit: String(Math.min(limit, MAX_SEARCH_LIMIT)),
    });
    const response = await this.request<SpotifySearchResponse>(`/search?${params}`);
    return (response.tracks?.items ?? [])
      .filter((item): item is SpotifyTrackObject => item !== null)
      .map(toPlatformTrack);
  }

  async createPlaylist({ name, description, isPublic }: CreatePlaylistInput): Promise<CreatedPlaylist> {
    const body = JSON.stringify({ name, description, public: isPublic });

    const playlist = await this.requestWithFallback<SpotifyPlaylistResponse>(
      () => this.request("/me/playlists", { method: "POST", body }),
      async () => {
        const user = await this.request<SpotifyUserResponse>("/me");
        return this.request(`/users/${encodeURIComponent(user.id)}/playlists`, { method: "POST", body });
      },
    );

    return { id: playlist.id, url: playlist.external_urls.spotify };
  }

  async addTracks(playlistId: string, trackUris: string[]): Promise<void> {
    const playlistPath = `/playlists/${encodeURIComponent(playlistId)}`;

    for (const uris of chunk(trackUris, MAX_TRACKS_PER_REQUEST)) {
      const body = JSON.stringify({ uris });
      await this.requestWithFallback(
        () => this.request(`${playlistPath}/items`, { method: "POST", body }),
        () => this.request(`${playlistPath}/tracks`, { method: "POST", body }),
      );
    }
  }

  // Spotify renamed some playlist endpoints; older API deployments only expose the legacy paths.
  private async requestWithFallback<T>(primary: () => Promise<T>, legacy: () => Promise<T>): Promise<T> {
    try {
      return await primary();
    } catch (error) {
      if (error instanceof SpotifyApiError && (error.status === 404 || error.status === 405)) return legacy();
      throw error;
    }
  }

  private async request<T>(path: string, init: RequestInit = {}, attempt = 0): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
      cache: "no-store",
    });

    if (response.status === 429 && attempt < MAX_RETRIES) {
      const retryAfterSeconds = Number(response.headers.get("Retry-After")) || DEFAULT_RETRY_AFTER_SECONDS;
      await sleep(retryAfterSeconds * 1000);
      return this.request<T>(path, init, attempt + 1);
    }

    if (!response.ok) throw new SpotifyApiError(response.status, await readErrorMessage(response));

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }
}
