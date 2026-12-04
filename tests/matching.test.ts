import { describe, expect, it, vi } from "vitest";
import { buildSearchQueries, matchTrack, rankCandidates } from "@/lib/matching";
import { normalizeMix, normalizeText, splitArtists, splitPlatformTitle } from "@/lib/matching/normalize";
import { classifyScore, scoreCandidate } from "@/lib/matching/score";
import type { MusicPlatform } from "@/lib/platforms/types";
import type { PlatformTrack } from "@/types/match";
import type { Track } from "@/types/track";

const platformTrack = (id: string, title: string, artists: string[], durationMs?: number): PlatformTrack => ({
  id,
  uri: `spotify:track:${id}`,
  title,
  artists,
  durationMs,
});

const track = (overrides: Partial<Track>): Track => ({ position: 1, artist: "", title: "", ...overrides });

describe("normalize", () => {
  it("removes accents, casing and punctuation", () => {
    expect(normalizeText("Rüfüs Du Sol - Innerbloom!")).toBe("rufus du sol innerbloom");
  });

  it("splits collaborations", () => {
    expect(splitArtists("CamelPhat & Elderbrook feat. Someone")).toEqual(["camelphat", "elderbrook", "someone"]);
    expect(splitArtists("Tinlicker x Robert Miles")).toEqual(["tinlicker", "robert miles"]);
  });

  it("treats original and extended versions as neutral", () => {
    expect(normalizeMix("Original Mix")).toBeNull();
    expect(normalizeMix("Extended Mix")).toBeNull();
    expect(normalizeMix("Radio Edit")).toBeNull();
    expect(normalizeMix("2011 Remaster")).toBeNull();
    expect(normalizeMix("ARTBAT Remix")).toBe("artbat remix");
  });

  it("splits Spotify dash-style version titles", () => {
    expect(splitPlatformTitle("Return to Oz - ARTBAT Remix")).toEqual({ title: "Return to Oz", mix: "ARTBAT Remix" });
    expect(splitPlatformTitle("Song - Live at Somewhere")).toEqual({ title: "Song", mix: "Live at Somewhere" });
    expect(splitPlatformTitle("Hello - Goodbye")).toEqual({ title: "Hello - Goodbye" });
  });
});

describe("scoreCandidate", () => {
  it("scores an exact match with neutral mix as matched", () => {
    const source = track({ artist: "CamelPhat & Elderbrook", title: "Cola", mix: "Original Mix" });
    const score = scoreCandidate(source, platformTrack("1", "Cola", ["CamelPhat", "Elderbrook"]));
    expect(score).toBeCloseTo(1);
    expect(classifyScore(score)).toBe("matched");
  });

  it("prefers the remix the DJ actually played", () => {
    const source = track({ artist: "Monolink", title: "Return To Oz", mix: "ARTBAT Remix" });
    const remix = scoreCandidate(source, platformTrack("1", "Return to Oz - ARTBAT Remix", ["Monolink", "ARTBAT"]));
    const original = scoreCandidate(source, platformTrack("2", "Return to Oz", ["Monolink"]));

    expect(classifyScore(remix)).toBe("matched");
    expect(classifyScore(original)).toBe("low_confidence");
    expect(remix).toBeGreaterThan(original);
  });

  it("penalizes remixes when the original was played", () => {
    const source = track({ artist: "FISHER", title: "Losing It" });
    const remix = scoreCandidate(source, platformTrack("1", "Losing It - Some Remix", ["FISHER"]));
    expect(classifyScore(remix)).toBe("low_confidence");
  });

  it("ignores featuring credits in titles", () => {
    const source = track({ artist: "Black Coffee", title: "Drive (feat. David Guetta & Delilah Montagu)" });
    const score = scoreCandidate(source, platformTrack("1", "Drive", ["Black Coffee", "David Guetta", "Delilah Montagu"]));
    expect(classifyScore(score)).toBe("matched");
  });

  it("rejects unrelated tracks", () => {
    const source = track({ artist: "Anyma", title: "Eternity" });
    const score = scoreCandidate(source, platformTrack("1", "Shape of You", ["Ed Sheeran"]));
    expect(classifyScore(score)).toBe("not_found");
  });

  it("uses duration as a tie breaker", () => {
    const source = track({ artist: "Keinemusik", title: "Move", durationMs: 330_000 });
    const close = scoreCandidate(source, platformTrack("1", "Move", ["Keinemusik"], 331_000));
    const far = scoreCandidate(source, platformTrack("2", "Move", ["Keinemusik"], 200_000));
    expect(close).toBeGreaterThan(far);
  });
});

describe("matching orchestration", () => {
  it("builds field and free-text queries", () => {
    expect(buildSearchQueries(track({ artist: "Monolink & Someone", title: "Return To Oz", mix: "ARTBAT Remix" }))).toEqual([
      "track:Return To Oz artist:monolink",
      "Monolink & Someone Return To Oz artbat remix",
    ]);
  });

  it("deduplicates and sorts candidates", () => {
    const source = track({ artist: "Anyma", title: "Eternity" });
    const ranked = rankCandidates(source, [
      platformTrack("2", "Other Song", ["Anyma"]),
      platformTrack("1", "Eternity", ["Anyma"]),
      platformTrack("1", "Eternity", ["Anyma"]),
    ]);
    expect(ranked.map((candidate) => candidate.track.id)).toEqual(["1", "2"]);
  });

  it("stops searching after a confident match", async () => {
    const searchTracks = vi.fn().mockResolvedValue([platformTrack("1", "Eternity", ["Anyma"])]);
    const platform = { id: "spotify", searchTracks } as unknown as MusicPlatform;

    const result = await matchTrack(platform, track({ artist: "Anyma", title: "Eternity" }));

    expect(searchTracks).toHaveBeenCalledTimes(1);
    expect(result.status).toBe("matched");
    expect(result.selected?.id).toBe("1");
  });

  it("falls back to the free-text query and reports not found", async () => {
    const searchTracks = vi.fn().mockResolvedValue([]);
    const platform = { id: "spotify", searchTracks } as unknown as MusicPlatform;

    const result = await matchTrack(platform, track({ artist: "Unknown", title: "Bootleg" }));

    expect(searchTracks).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({ status: "not_found", selected: null, score: 0, candidates: [] });
  });
});
