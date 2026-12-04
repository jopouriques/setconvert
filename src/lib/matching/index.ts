import { mapWithConcurrency } from "@/lib/async";
import type { MusicPlatform } from "@/lib/platforms/types";
import type { MatchResult, PlatformTrack, ScoredCandidate } from "@/types/match";
import type { Track } from "@/types/track";
import { normalizeMix, splitArtists } from "./normalize";
import { classifyScore, MATCHED_THRESHOLD, scoreCandidate } from "./score";

const MATCH_CONCURRENCY = 5;
const MAX_CANDIDATES = 5;

const sanitizeQueryValue = (value: string) => value.replace(/["':]/g, " ").replace(/\s+/g, " ").trim();

export const buildSearchQueries = (track: Track): string[] => {
  const firstArtist = splitArtists(track.artist)[0] ?? track.artist;
  const title = sanitizeQueryValue(track.title);
  const mix = normalizeMix(track.mix);

  const fieldQuery = `track:${title} artist:${sanitizeQueryValue(firstArtist)}`;
  const freeQuery = sanitizeQueryValue([track.artist, track.title, mix].filter(Boolean).join(" "));
  return [fieldQuery, freeQuery];
};

export const rankCandidates = (track: Track, candidates: PlatformTrack[]): ScoredCandidate[] => {
  const unique = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  return [...unique.values()]
    .map((candidate) => ({ track: candidate, score: scoreCandidate(track, candidate) }))
    .sort((first, second) => second.score - first.score)
    .slice(0, MAX_CANDIDATES);
};

export const toMatchResult = (source: Track, candidates: ScoredCandidate[]): MatchResult => {
  const best = candidates[0];
  const score = best?.score ?? 0;
  const status = classifyScore(score);

  return {
    source,
    status,
    selected: status === "not_found" ? null : best.track,
    score,
    candidates,
  };
};

export const matchTrack = async (platform: MusicPlatform, track: Track): Promise<MatchResult> => {
  const collected: PlatformTrack[] = [];
  let ranked: ScoredCandidate[] = [];

  for (const query of buildSearchQueries(track)) {
    collected.push(...(await platform.searchTracks(query)));
    ranked = rankCandidates(track, collected);
    if ((ranked[0]?.score ?? 0) >= MATCHED_THRESHOLD) break;
  }

  return toMatchResult(track, ranked);
};

export const matchTracks = (platform: MusicPlatform, tracks: Track[]): Promise<MatchResult[]> =>
  mapWithConcurrency(tracks, MATCH_CONCURRENCY, (track) => matchTrack(platform, track));
