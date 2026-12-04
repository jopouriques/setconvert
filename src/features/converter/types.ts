import type { MatchResult, PlatformTrack } from "@/types/match";
import type { ParsedSetlist } from "@/types/track";

export type LoadedSetlist = ParsedSetlist & {
  fileName: string;
};

export type ReviewItem = {
  result: MatchResult;
  selected: PlatformTrack | null;
  included: boolean;
};

export type MatchingProgress = {
  done: number;
  total: number;
};
