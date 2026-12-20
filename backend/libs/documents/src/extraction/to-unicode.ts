/**
 * @file    to-unicode.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Reads the table that turns the codes of a font into characters (ToUnicode). In plain words: fonts of Indic, Arabic and CJK text write glyph codes, not letters; this table, kept in the file, says which letter each code stands for.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/to-unicode.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-008
 * @ac       AC-EXT-29, AC-EXT-30, AC-EXT-31, AC-EXT-32
 * @contract API-CNT-02
 * @subtask  ST-EXT01-008-BE-02
 */


const MAX_ENTRIES = 70_000;

export interface CharacterMap { width: 1 | 2; map: Map<number, string> }

const utf16 = (hex: string): string => { let out = ''; for (let i = 0; i + 3 < hex.length + 1 && i < hex.length; i += 4) out += String.fromCharCode(parseInt(hex.slice(i, i + 4).padEnd(4, '0'), 16)); return out; };

/** Reads a ToUnicode table: the width of its codes (one or two bytes) and the characters of its single codes (bfchar) and ranges (bfrange). */
export function parseToUnicode(text: string): CharacterMap {
  const map = new Map<number, string>();
  const space = /begincodespacerange\s*<([0-9a-fA-F]+)>/.exec(text)?.[1];
  const width: 1 | 2 = space && space.length <= 2 ? 1 : 2;
  for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const m of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) { if (map.size < MAX_ENTRIES) map.set(parseInt(m[1], 16), utf16(m[2])); }
  }
  for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const m of block[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]*>|\[[^\]]*\])/g)) {
      const [from, to] = [parseInt(m[1], 16), parseInt(m[2], 16)];
      if (to < from || to - from > 0xffff) continue;
      const list = m[3].startsWith('[') ? [...m[3].matchAll(/<([0-9a-fA-F]*)>/g)].map((x) => utf16(x[1])) : undefined;
      const start = list ? '' : utf16(m[3].slice(1, -1));
      for (let c = from; c <= to && map.size < MAX_ENTRIES; c++) {
        if (list) { if (list[c - from] !== undefined) map.set(c, list[c - from]); } else if (start) map.set(c, start.slice(0, -1) + String.fromCharCode(start.charCodeAt(start.length - 1) + (c - from)));
      }
    }
  }
  return { width, map };
}

/** Turns the bytes of a string shown with this font into characters; a code the table does not know is left out. */
export function decodeWith(cmap: CharacterMap, raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i += cmap.width) {
    const code = cmap.width === 1 ? raw.charCodeAt(i) : (raw.charCodeAt(i) << 8) | (raw.charCodeAt(i + 1) || 0);
    out += cmap.map.get(code) ?? '';
  }
  return out;
}
