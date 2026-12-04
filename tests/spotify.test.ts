import { afterEach, describe, expect, it, vi } from "vitest";
import { SpotifyApiError, SpotifyPlatform } from "@/lib/platforms/spotify/SpotifyPlatform";

const jsonResponse = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

const mockFetch = (...responses: Response[]) => {
  const fetchMock = vi.fn<typeof fetch>();
  for (const response of responses) fetchMock.mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("SpotifyPlatform", () => {
  it("maps search results", async () => {
    mockFetch(
      jsonResponse({
        tracks: {
          items: [
            {
              id: "1",
              uri: "spotify:track:1",
              name: "Cola",
              duration_ms: 420000,
              artists: [{ name: "CamelPhat" }, { name: "Elderbrook" }],
              album: { name: "Cola", images: [{ url: "big" }, { url: "small" }] },
              external_urls: { spotify: "https://open.spotify.com/track/1" },
            },
            null,
          ],
        },
      }),
    );

    const tracks = await new SpotifyPlatform("token").searchTracks("cola");

    expect(tracks).toEqual([
      {
        id: "1",
        uri: "spotify:track:1",
        title: "Cola",
        artists: ["CamelPhat", "Elderbrook"],
        album: "Cola",
        durationMs: 420000,
        imageUrl: "small",
        externalUrl: "https://open.spotify.com/track/1",
      },
    ]);
  });

  it("retries after a 429 respecting Retry-After", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetch(jsonResponse({}, 429, { "Retry-After": "1" }), jsonResponse({ tracks: { items: [] } }));

    const promise = new SpotifyPlatform("token").searchTracks("x");
    await vi.advanceTimersByTimeAsync(1000);

    await expect(promise).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("adds tracks in batches of 100", async () => {
    const fetchMock = mockFetch(jsonResponse({ snapshot_id: "a" }, 201), jsonResponse({ snapshot_id: "b" }, 201));
    const uris = Array.from({ length: 150 }, (_, index) => `spotify:track:${index}`);

    await new SpotifyPlatform("token").addTracks("playlist", uris);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const bodies = fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).uris.length);
    expect(bodies).toEqual([100, 50]);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/playlists/playlist/items");
  });

  it("falls back to the legacy create playlist endpoint", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ error: { message: "Not found" } }, 404),
      jsonResponse({ id: "user-1" }),
      jsonResponse({ id: "pl", external_urls: { spotify: "https://open.spotify.com/playlist/pl" } }, 201),
    );

    const playlist = await new SpotifyPlatform("token").createPlaylist({ name: "Set", isPublic: false });

    expect(playlist).toEqual({ id: "pl", url: "https://open.spotify.com/playlist/pl" });
    expect(String(fetchMock.mock.calls[2][0])).toContain("/users/user-1/playlists");
  });

  it("throws SpotifyApiError with the API message", async () => {
    mockFetch(jsonResponse({ error: { status: 401, message: "The access token expired" } }, 401));

    await expect(new SpotifyPlatform("token").searchTracks("x")).rejects.toEqual(
      new SpotifyApiError(401, "The access token expired"),
    );
  });
});
