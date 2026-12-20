/**
 * @file    script-language.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Tells the script, language and direction of a text. In plain words: counts the letters of each script (Latin, Indic, Arabic, Hebrew, Han and others) and names the one that dominates; the language is named only when the script alone says it (for example Tamil), otherwise it is left empty and never guessed; Arabic and Hebrew read right to left.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/script-language.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-008
 * @ac       AC-EXT-29, AC-EXT-30, AC-EXT-31, AC-EXT-32
 * @contract API-CNT-02
 * @subtask  ST-EXT01-008-BE-01
 */


export type Script = 'latin' | 'cyrillic' | 'greek' | 'hebrew' | 'arabic' | 'devanagari' | 'bengali' | 'gurmukhi' | 'gujarati' | 'tamil' | 'telugu' | 'kannada' | 'malayalam' | 'thai' | 'hangul' | 'kana' | 'han' | 'unknown';

const RANGES: Array<[number, number, Script]> = [
  [0x41, 0x24f, 'latin'], [0x1e00, 0x1eff, 'latin'], [0x370, 0x3ff, 'greek'], [0x400, 0x52f, 'cyrillic'], [0x590, 0x5ff, 'hebrew'], [0xfb1d, 0xfb4f, 'hebrew'],
  [0x600, 0x6ff, 'arabic'], [0x750, 0x77f, 'arabic'], [0xfb50, 0xfdff, 'arabic'], [0xfe70, 0xfeff, 'arabic'], [0x900, 0x97f, 'devanagari'], [0x980, 0x9ff, 'bengali'],
  [0xa00, 0xa7f, 'gurmukhi'], [0xa80, 0xaff, 'gujarati'], [0xb80, 0xbff, 'tamil'], [0xc00, 0xc7f, 'telugu'], [0xc80, 0xcff, 'kannada'], [0xd00, 0xd7f, 'malayalam'],
  [0xe00, 0xe7f, 'thai'], [0x1100, 0x11ff, 'hangul'], [0xac00, 0xd7af, 'hangul'], [0x3130, 0x318f, 'hangul'], [0x3040, 0x30ff, 'kana'], [0x4e00, 0x9fff, 'han'], [0x3400, 0x4dbf, 'han'], [0xf900, 0xfaff, 'han'],
];
/** The language a script names by itself; scripts that several languages share (Latin, Arabic, Devanagari, Han and so on) name none. */
const LANGUAGE: Partial<Record<Script, string>> = { bengali: 'bn', gurmukhi: 'pa', gujarati: 'gu', tamil: 'ta', telugu: 'te', kannada: 'kn', malayalam: 'ml', thai: 'th', hangul: 'ko', kana: 'ja', greek: 'el', hebrew: 'he' };
const RTL: ReadonlySet<Script> = new Set<Script>(['arabic', 'hebrew']);
const WIDE: ReadonlySet<Script> = new Set<Script>(['han', 'hangul', 'kana']);

function scriptOfCode(c: number): Script | undefined {
  for (const [a, b, s] of RANGES) if (c >= a && c <= b && !(s === 'latin' && c < 0x100 && !/\p{L}/u.test(String.fromCharCode(c)))) return s;
  return undefined;
}

/** The script that holds most of the letters of a text; kana wins over han when both appear (Japanese text mixes them). */
export function scriptOf(text: string): Script {
  const n = new Map<Script, number>();
  for (const ch of text) { const s = scriptOfCode(ch.codePointAt(0) ?? 0); if (s) n.set(s, (n.get(s) ?? 0) + 1); }
  if (n.has('kana')) return 'kana';
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'unknown';
}
export const languageOf = (s: Script): string | null => LANGUAGE[s] ?? null;
export const directionOf = (s: Script): 'ltr' | 'rtl' => (RTL.has(s) ? 'rtl' : 'ltr');
/** The width of one character in units of the font size: full width for ideographs and Hangul, half for the rest (an estimate, like the others). */
export const advanceOf = (text: string): number => { let w = 0; for (const ch of text) w += WIDE.has(scriptOfCode(ch.codePointAt(0) ?? 0) ?? 'unknown') ? 1 : 0.5; return w; };
