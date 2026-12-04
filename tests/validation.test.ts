import { describe, expect, it } from "vitest";
import { parseCreatePlaylistRequest, parseMatchRequest } from "@/lib/api/validation";

const validUri = "spotify:track:4uLU6hMCjMI75M1A2tKUQC";

describe("parseMatchRequest", () => {
  it("accepts valid tracks", () => {
    const body = { tracks: [{ position: 1, artist: "Anyma", title: "Eternity", bpm: 124 }] };
    expect(parseMatchRequest(body)).toEqual(body);
  });

  it("rejects empty, oversized or malformed payloads", () => {
    expect(parseMatchRequest({ tracks: [] })).toBeNull();
    expect(parseMatchRequest({ tracks: Array.from({ length: 51 }, () => ({ position: 1, artist: "a", title: "b" })) })).toBeNull();
    expect(parseMatchRequest({ tracks: [{ position: 1, artist: "", title: "b" }] })).toBeNull();
    expect(parseMatchRequest("nope")).toBeNull();
  });
});

describe("parseCreatePlaylistRequest", () => {
  it("accepts and trims a valid payload", () => {
    expect(parseCreatePlaylistRequest({ name: "  Set  ", description: " ", isPublic: false, trackUris: [validUri] })).toEqual({
      name: "Set",
      description: undefined,
      isPublic: false,
      trackUris: [validUri],
    });
  });

  it("rejects invalid uris and missing fields", () => {
    expect(parseCreatePlaylistRequest({ name: "Set", isPublic: false, trackUris: ["spotify:album:123"] })).toBeNull();
    expect(parseCreatePlaylistRequest({ name: "", isPublic: false, trackUris: [validUri] })).toBeNull();
    expect(parseCreatePlaylistRequest({ name: "Set", trackUris: [validUri] })).toBeNull();
  });
});
