import type { ParsedSetlist } from "@/types/track";
import { decodeText } from "./decode";
import { genericParser } from "./generic";
import { rekordboxParser } from "./rekordbox";
import type { SetlistParser } from "./types";
import { virtualDjParser } from "./virtualdj";

// Ordered from most to least specific; the generic parser is the fallback.
const PARSERS: SetlistParser[] = [rekordboxParser, virtualDjParser, genericParser];

export class SetlistParseError extends Error {}

export const parseSetlistText = (text: string): ParsedSetlist => {
  const parser = PARSERS.find((candidate) => candidate.canParse(text));
  if (!parser) {
    throw new SetlistParseError(
      "Formato não reconhecido. Use um export do rekordbox, VirtualDJ ou linhas no formato 'Artista - Título'.",
    );
  }

  const tracks = parser.parse(text);
  if (tracks.length === 0) {
    throw new SetlistParseError("Nenhuma faixa encontrada no arquivo.");
  }

  return { format: parser.format, tracks };
};

export const parseSetlistFile = (bytes: Uint8Array): ParsedSetlist => parseSetlistText(decodeText(bytes));
