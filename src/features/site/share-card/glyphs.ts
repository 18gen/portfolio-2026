/**
 * The characters the share card's fonts hold (they are cut down to these, see fonts/OFL.txt): Geist has
 * printable ASCII, Latin-1, dashes, curly quotes and the ellipsis (SemiBold has no ×, which Satori drew
 * out of place: Regular's stands in); Noto Sans JP has ASCII, ×, CJK punctuation, every kana, and only
 * the kanji below.
 *
 * A new kanji in the Japanese name or headline needs both Japanese fonts cut again with it (share-card.test.ts
 * fails until then), from Noto Sans JP Regular and Bold (https://fonts.google.com/noto/specimen/Noto+Sans+JP):
 *
 *   pyftsubset NotoSansJP-Regular.otf --unicodes="U+0020-007E,U+00D7,U+3000-30FF" --text="<JA_FONT_KANJI>" \
 *     --layout-features="kern,liga,calt,palt" --flavor=woff --output-file=fonts/NotoSansJP-Regular.woff
 */
export const JA_FONT_KANJI = "市橋源医療";

const inRange = (code: number, from: number, to: number) => code >= from && code <= to;

function latin(code: number): boolean {
  return inRange(code, 0x20, 0x7e) || inRange(code, 0xa0, 0xff) || [0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026].includes(code);
}

function japanese(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return inRange(code, 0x20, 0x7e) || code === 0xd7 || inRange(code, 0x3000, 0x30ff) || JA_FONT_KANJI.includes(char);
}

/** The characters of this text that the card's fonts for this language lack. */
export function missingGlyphs(text: string, script: "latin" | "japanese"): string[] {
  const has = script === "latin" ? (char: string) => latin(char.codePointAt(0) ?? 0) : japanese;
  return [...new Set(text)].filter((char) => !has(char));
}
