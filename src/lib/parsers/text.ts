const MIX_KEYWORDS =
  /\b(mix|remix|edit|dub|version|rework|bootleg|vip|flip|remaster(ed)?|instrumental|acapella|club|extended|radio)\b/i;

const TRAILING_GROUP = /\s*[([]([^()[\]]+)[)\]]\s*$/;

const ARTIST_TITLE_SEPARATOR = /\s+[-–—]\s+/;

export const toLines = (text: string): string[] =>
  text
    .split(/\r\n|\r|\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

export const extractMix = (rawTitle: string): { title: string; mix?: string } => {
  const title = rawTitle.trim();
  const match = TRAILING_GROUP.exec(title);
  if (!match || !MIX_KEYWORDS.test(match[1])) return { title };

  const baseTitle = title.slice(0, match.index).trim();
  if (!baseTitle) return { title };

  return { title: baseTitle, mix: match[1].trim() };
};

export const splitArtistTitle = (line: string): { artist: string; title: string } | null => {
  const separator = ARTIST_TITLE_SEPARATOR.exec(line);
  if (!separator) return null;

  const artist = line.slice(0, separator.index).trim();
  const title = line.slice(separator.index + separator[0].length).trim();
  if (!artist || !title) return null;

  return { artist, title };
};

export const parseDuration = (value: string | undefined): number | undefined => {
  if (!value) return undefined;
  const parts = value.trim().split(":").map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => Number.isNaN(part))) return undefined;

  const seconds = parts.reduce((total, part) => total * 60 + part, 0);
  return seconds > 0 ? seconds * 1000 : undefined;
};

export const parseBpm = (value: string | undefined): number | undefined => {
  if (!value) return undefined;
  const bpm = Number.parseFloat(value.replace(",", "."));
  return Number.isFinite(bpm) && bpm > 0 ? bpm : undefined;
};
