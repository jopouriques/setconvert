import type { Track } from "@/types/track";
import { extractMix, parseBpm, parseDuration } from "./text";
import type { SetlistParser } from "./types";

type ColumnKey = "title" | "artist" | "mix" | "bpm" | "time" | "key";

// rekordbox localizes column headers according to the UI language.
const COLUMN_ALIASES: Record<ColumnKey, string[]> = {
  title: ["track title", "title", "título", "titulo", "titre", "titel", "título de la pista"],
  artist: ["artist", "artista", "artiste", "künstler", "interpret"],
  mix: ["mix name", "mix", "nome do mix", "nombre de mezcla"],
  bpm: ["bpm"],
  time: ["time", "tempo", "duração", "duracao", "duración", "durée", "zeit", "length"],
  key: ["key", "tom", "tonalidade", "tonalidad", "tonalité", "tonart"],
};

type ColumnIndexes = Partial<Record<ColumnKey, number>>;

const splitRows = (text: string) =>
  text
    .split(/\r\n|\r|\n/)
    .filter((row) => row.trim().length > 0)
    .map((row) => row.split("\t").map((cell) => cell.trim()));

const findColumnIndexes = (header: string[]): ColumnIndexes => {
  const normalizedHeader = header.map((cell) => cell.toLowerCase());
  const indexes: ColumnIndexes = {};

  for (const [key, aliases] of Object.entries(COLUMN_ALIASES) as [ColumnKey, string[]][]) {
    const index = normalizedHeader.findIndex((cell) => aliases.includes(cell));
    if (index >= 0) indexes[key] = index;
  }
  return indexes;
};

const getHeader = (text: string) => {
  const [header] = splitRows(text);
  if (!header || header.length < 2) return null;

  const indexes = findColumnIndexes(header);
  if (indexes.title === undefined || indexes.artist === undefined) return null;
  return indexes;
};

const readCell = (row: string[], index: number | undefined) =>
  index === undefined ? undefined : row[index] || undefined;

export const rekordboxParser: SetlistParser = {
  format: "rekordbox",

  canParse: (text) => getHeader(text) !== null,

  parse: (text) => {
    const indexes = getHeader(text);
    if (!indexes) return [];

    const tracks: Track[] = [];
    for (const row of splitRows(text).slice(1)) {
      const rawTitle = readCell(row, indexes.title);
      const artist = readCell(row, indexes.artist);
      if (!rawTitle || !artist) continue;

      const { title, mix: titleMix } = extractMix(rawTitle);
      tracks.push({
        position: tracks.length + 1,
        artist,
        title,
        mix: readCell(row, indexes.mix) ?? titleMix,
        bpm: parseBpm(readCell(row, indexes.bpm)),
        key: readCell(row, indexes.key),
        durationMs: parseDuration(readCell(row, indexes.time)),
      });
    }
    return tracks;
  },
};
