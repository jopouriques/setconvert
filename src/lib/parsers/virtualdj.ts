import type { Track } from "@/types/track";
import { extractMix, splitArtistTitle, toLines } from "./text";
import type { SetlistParser } from "./types";

const TRACK_LINE = /^(\d{1,2}:\d{2}(?::\d{2})?)\s*:\s*(.+)$/;

const isVirtualDjHeader = (line: string) => /virtual\s*dj/i.test(line);

const isSeparatorLine = (line: string) => /^[-=_*\s]+$/.test(line);

const contentLines = (text: string) =>
  toLines(text).filter((line) => !isVirtualDjHeader(line) && !isSeparatorLine(line));

export const virtualDjParser: SetlistParser = {
  format: "virtualdj",

  canParse: (text) => {
    const lines = contentLines(text);
    if (lines.length === 0) return false;

    const trackLines = lines.filter((line) => TRACK_LINE.test(line));
    const hasHeader = toLines(text).some(isVirtualDjHeader);
    return trackLines.length > 0 && (hasHeader || trackLines.length / lines.length >= 0.6);
  },

  parse: (text) => {
    const tracks: Track[] = [];

    for (const line of contentLines(text)) {
      const match = TRACK_LINE.exec(line);
      if (!match) continue;

      const parts = splitArtistTitle(match[2]);
      if (!parts) continue;

      const { title, mix } = extractMix(parts.title);
      tracks.push({ position: tracks.length + 1, artist: parts.artist, title, mix });
    }
    return tracks;
  },
};
