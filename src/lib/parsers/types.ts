import type { SourceFormat, Track } from "@/types/track";

export interface SetlistParser {
  readonly format: SourceFormat;
  canParse(text: string): boolean;
  parse(text: string): Track[];
}
