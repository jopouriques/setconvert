import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { decodeText } from "@/lib/parsers/decode";
import { parseSetlistFile, parseSetlistText, SetlistParseError } from "@/lib/parsers";
import { extractMix } from "@/lib/parsers/text";

const readFixture = (name: string) => readFileSync(join(__dirname, "fixtures", name), "utf-8");

const toUtf16LeWithBom = (text: string) =>
  new Uint8Array(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, "utf16le")]));

describe("decodeText", () => {
  it("decodes UTF-16 LE with BOM", () => {
    expect(decodeText(toUtf16LeWithBom("Rüfüs - Innerbloom"))).toBe("Rüfüs - Innerbloom");
  });

  it("decodes UTF-16 LE without BOM", () => {
    expect(decodeText(new Uint8Array(Buffer.from("Artist - Title", "utf16le")))).toBe("Artist - Title");
  });

  it("decodes UTF-8 with BOM", () => {
    const bytes = new Uint8Array(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from("Café", "utf-8")]));
    expect(decodeText(bytes)).toBe("Café");
  });

  it("falls back to windows-1252 for invalid UTF-8", () => {
    expect(decodeText(new Uint8Array(Buffer.from("Caf\u00e9", "latin1")))).toBe("Café");
  });
});

describe("extractMix", () => {
  it("splits mix names from titles", () => {
    expect(extractMix("Cola (Original Mix)")).toEqual({ title: "Cola", mix: "Original Mix" });
    expect(extractMix("Song [ARTBAT Remix]")).toEqual({ title: "Song", mix: "ARTBAT Remix" });
  });

  it("keeps non-mix parentheses in the title", () => {
    expect(extractMix("(It Goes Like) Nanana")).toEqual({ title: "(It Goes Like) Nanana" });
    expect(extractMix("Drive (feat. David Guetta)")).toEqual({ title: "Drive (feat. David Guetta)" });
  });
});

describe("rekordbox parser", () => {
  const parsed = parseSetlistFile(toUtf16LeWithBom(readFixture("rekordbox.txt")));

  it("detects the format", () => {
    expect(parsed.format).toBe("rekordbox");
  });

  it("maps columns by header name", () => {
    expect(parsed.tracks).toHaveLength(4);
    expect(parsed.tracks[0]).toEqual({
      position: 1,
      artist: "CamelPhat & Elderbrook",
      title: "Cola",
      mix: "Original Mix",
      bpm: 122,
      key: "5A",
      durationMs: 420_000,
    });
    expect(parsed.tracks[1]).toMatchObject({ title: "Return To Oz", mix: "ARTBAT Remix" });
    expect(parsed.tracks[2]).toMatchObject({ artist: "FISHER", title: "Losing It", mix: undefined });
    expect(parsed.tracks[3]).toMatchObject({ bpm: 124.5, durationMs: 405_000 });
  });

  it("supports localized headers", () => {
    const text = "#\tTítulo\tArtista\tTempo\n1\tMove\tKeinemusik\t05:30\n";
    expect(parseSetlistText(text)).toEqual({
      format: "rekordbox",
      tracks: [{ position: 1, artist: "Keinemusik", title: "Move", mix: undefined, bpm: undefined, key: undefined, durationMs: 330_000 }],
    });
  });
});

describe("VirtualDJ parser", () => {
  const parsed = parseSetlistText(readFixture("virtualdj.txt"));

  it("detects the format", () => {
    expect(parsed.format).toBe("virtualdj");
  });

  it("parses timestamped lines", () => {
    expect(parsed.tracks.map(({ artist, title, mix }) => ({ artist, title, mix }))).toEqual([
      { artist: "Peggy Gou", title: "(It Goes Like) Nanana", mix: "Edit" },
      { artist: "Fred again.. & Swedish House Mafia", title: "Turn On The Lights again..", mix: undefined },
      { artist: "Rüfüs Du Sol", title: "Innerbloom", mix: "What So Not Remix" },
      { artist: "Dom Dolla", title: "Eat Your Man", mix: undefined },
    ]);
  });
});

describe("generic parser", () => {
  const parsed = parseSetlistText(readFixture("generic.txt"));

  it("falls back to the generic format", () => {
    expect(parsed.format).toBe("generic");
  });

  it("strips numbering and timestamps and skips invalid lines", () => {
    expect(parsed.tracks.map(({ position, artist, title, mix }) => ({ position, artist, title, mix }))).toEqual([
      { position: 1, artist: "Anyma", title: "Eternity", mix: undefined },
      { position: 2, artist: "Massano", title: "The Feeling", mix: "Extended Mix" },
      { position: 3, artist: "Keinemusik", title: "Move", mix: undefined },
      { position: 4, artist: "Black Coffee", title: "Drive (feat. David Guetta & Delilah Montagu)", mix: undefined },
    ]);
  });
});

describe("parseSetlistText errors", () => {
  it("throws for unrecognized content", () => {
    expect(() => parseSetlistText("apenas texto\nsem faixas")).toThrow(SetlistParseError);
  });
});
