import type { Track } from "./track";

export type MatchStatus = "matched" | "low_confidence" | "not_found";

export type PlatformTrack = {
  id: string;
  uri: string;
  title: string;
  artists: string[];
  album?: string;
  durationMs?: number;
  imageUrl?: string;
  externalUrl?: string;
};

export type ScoredCandidate = {
  track: PlatformTrack;
  score: number;
};

export type MatchResult = {
  source: Track;
  status: MatchStatus;
  selected: PlatformTrack | null;
  score: number;
  candidates: ScoredCandidate[];
};
