import type { Track } from "@/types/track";
import { extractMix, splitArtistTitle, toLines } from "./text";
import type { SetlistParser } from "./types";

const LEADING_NOISE = [
  /^[[(]?\d{1,2}:\d{2}(?::\d{2})?[\])]?\s*[:\-–—|]?\s*/,
  /^#?\d{1,3}\s*[.)\-:|]\s*/,
  /^#?\d{1,3}\s+/,
];

const stripLeadingNoise = (line: string) => {
  let current = line;
  let changed = true;
  while (changed) {
    changed = false;
    for (const pattern of LEADING_NOISE) {
      const next = current.replace(pattern, "");
      if (next !== current && next.length > 0) {
        current = next;
        changed = true;
      }
    }
  }
  return current.trim();
};

const toTrackParts = (line: string) => splitArtistTitle(stripLeadingNoise(line));

export const genericParser: SetlistParser = {
  format: "generic",

  canParse: (text) => toLines(text).some((line) => toTrackParts(line) !== null),

  parse: (text) => {
    const tracks: Track[] = [];

    for (const line of toLines(text)) {
      const parts = toTrackParts(line);
      if (!parts) continue;

      const { title, mix } = extractMix(parts.title);
      tracks.push({ position: tracks.length + 1, artist: parts.artist, title, mix });
    }
    return tracks;
  },
};
