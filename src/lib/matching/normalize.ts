import { extractMix } from "@/lib/parsers/text";

const ARTIST_SEPARATORS = /\s*(?:,|&|\+|\/|\bx\b|\bfeat\.?|\bft\.?|\bfeaturing\b|\bvs\.?|\band\b|\be\b|\by\b)\s*/i;

const FEATURING_GROUP = /\s*[([]\s*(?:feat|ft|featuring|with)\.?\s[^)\]]*[)\]]/gi;
const FEATURING_SUFFIX = /\s+(?:feat|ft|featuring)\.?\s.*$/i;

const MIX_SUFFIX_KEYWORDS =
  /\b(mix|remix|edit|dub|version|rework|bootleg|vip|flip|remaster(ed)?|instrumental|acapella|live)\b/i;

const NEUTRAL_MIX =
  /^(?:\d{4}\s+)?(?:original|extended|radio|club|single|album)?\s*(?:mix|edit|version|cut)?$|^(?:\d{4}\s+)?remaster(?:ed)?(?:\s+\d{4})?(?:\s+version)?$/;

export const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export const splitArtists = (value: string): string[] =>
  value
    .split(ARTIST_SEPARATORS)
    .map(normalizeText)
    .filter((artist) => artist.length > 0);

export const stripFeaturing = (title: string): string =>
  title.replace(FEATURING_GROUP, "").replace(FEATURING_SUFFIX, "").trim();

export const normalizeMix = (mix: string | undefined): string | null => {
  if (!mix) return null;
  const normalized = normalizeText(mix);
  if (!normalized || NEUTRAL_MIX.test(normalized)) return null;
  return normalized;
};

// Spotify usually formats versions as "Song - ARTBAT Remix", but sometimes uses parentheses.
export const splitPlatformTitle = (rawTitle: string): { title: string; mix?: string } => {
  const dashIndex = rawTitle.lastIndexOf(" - ");
  if (dashIndex > 0) {
    const suffix = rawTitle.slice(dashIndex + 3).trim();
    if (MIX_SUFFIX_KEYWORDS.test(suffix)) return { title: rawTitle.slice(0, dashIndex).trim(), mix: suffix };
  }
  return extractMix(rawTitle);
};
