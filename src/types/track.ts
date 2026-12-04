export type SourceFormat = "rekordbox" | "virtualdj" | "generic";

export type Track = {
  position: number;
  artist: string;
  title: string;
  mix?: string;
  bpm?: number;
  key?: string;
  durationMs?: number;
};

export interface ParsedSetlist {
  format: SourceFormat;
  tracks: Track[];
}
