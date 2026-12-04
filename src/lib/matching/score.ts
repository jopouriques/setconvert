import type { MatchStatus, PlatformTrack } from "@/types/match";
import type { Track } from "@/types/track";
import { normalizeMix, normalizeText, splitArtists, splitPlatformTitle, stripFeaturing } from "./normalize";

export const MATCHED_THRESHOLD = 0.8;
export const LOW_CONFIDENCE_THRESHOLD = 0.55;

const WEIGHTS = { title: 0.45, artist: 0.3, mix: 0.25 } as const;
const DURATION_WEIGHT = 0.1;
const DURATION_TOLERANCE_MS = 3_000;
const DURATION_MAX_DIFF_MS = 45_000;

const bigrams = (value: string) => {
  const compact = value.replace(/\s+/g, "");
  const pairs = new Map<string, number>();
  for (let index = 0; index < compact.length - 1; index += 1) {
    const pair = compact.slice(index, index + 2);
    pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
  }
  return pairs;
};

export const similarity = (first: string, second: string): number => {
  if (first === second) return 1;
  if (first.replace(/\s+/g, "").length < 2 || second.replace(/\s+/g, "").length < 2) return 0;

  const firstPairs = bigrams(first);
  const secondPairs = bigrams(second);
  let intersection = 0;
  let total = 0;

  for (const [pair, count] of firstPairs) {
    intersection += Math.min(count, secondPairs.get(pair) ?? 0);
    total += count;
  }
  for (const count of secondPairs.values()) total += count;

  return (2 * intersection) / total;
};

const bestSimilarity = (value: string, options: string[]) =>
  options.reduce((best, option) => Math.max(best, similarity(value, option)), 0);

const scoreArtists = (sourceArtist: string, candidateArtists: string[]) => {
  const sourceList = splitArtists(sourceArtist);
  const candidateList = candidateArtists.flatMap(splitArtists);
  if (sourceList.length === 0 || candidateList.length === 0) return 0;

  const perArtist = sourceList.map((artist) => bestSimilarity(artist, candidateList));
  const average = perArtist.reduce((sum, value) => sum + value, 0) / perArtist.length;
  return 0.6 * perArtist[0] + 0.4 * average;
};

const scoreMix = (sourceMix: string | null, candidateMix: string | null) => {
  if (!sourceMix && !candidateMix) return 1;
  if (!sourceMix || !candidateMix) return 0;
  return similarity(sourceMix, candidateMix);
};

const scoreDuration = (sourceMs: number, candidateMs: number) => {
  const diff = Math.abs(sourceMs - candidateMs);
  if (diff <= DURATION_TOLERANCE_MS) return 1;
  return Math.max(0, 1 - (diff - DURATION_TOLERANCE_MS) / (DURATION_MAX_DIFF_MS - DURATION_TOLERANCE_MS));
};

export const scoreCandidate = (source: Track, candidate: PlatformTrack): number => {
  const candidateParts = splitPlatformTitle(candidate.title);

  const titleScore = similarity(
    normalizeText(stripFeaturing(source.title)),
    normalizeText(stripFeaturing(candidateParts.title)),
  );
  const artistScore = scoreArtists(source.artist, candidate.artists);
  const mixScore = scoreMix(normalizeMix(source.mix), normalizeMix(candidateParts.mix));

  const baseScore = WEIGHTS.title * titleScore + WEIGHTS.artist * artistScore + WEIGHTS.mix * mixScore;
  if (!source.durationMs || !candidate.durationMs) return baseScore;

  return (1 - DURATION_WEIGHT) * baseScore + DURATION_WEIGHT * scoreDuration(source.durationMs, candidate.durationMs);
};

export const classifyScore = (score: number): MatchStatus => {
  if (score >= MATCHED_THRESHOLD) return "matched";
  if (score >= LOW_CONFIDENCE_THRESHOLD) return "low_confidence";
  return "not_found";
};
