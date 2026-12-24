/**
 * @file    office-fixtures.ts
 * @module  EPIC-GEN-01 Generation, conversion and export
 *
 * @description
 * Office files and pictures for tests. In plain words: small DOCX, XLSX and PPTX files, a JPEG header and a PNG, built in memory.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @lld           LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @lld-file      docs/modules/GEN/lld/EPIC-GEN-01/LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md
 * @pseudo-source docs/modules/GEN/lld/EPIC-GEN-01/pseudo-code/backend/libs/documents/src/testing/office-fixtures.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-GEN01-003
 * @ac       AC-GEN-10, AC-GEN-11, AC-GEN-12, AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04
 * @contract API-DOC-27
 * @subtask  ST-GEN01-003-BE-05
 */


import { deflateSync } from 'node:zlib';
import { zipStore } from '../generation/zip-store';

const WHEN = new Date('2026-12-24T10:00:00Z');
const zip = (files: Record<string, string>): Buffer => zipStore(Object.entries(files).map(([name, data]) => ({ name, data: Buffer.from(data, 'utf8') })), WHEN);
const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const docx = (paragraphs: string[]): Buffer => zip({ '[Content_Types].xml': '<Types/>', 'word/document.xml': `<w:document><w:body>${paragraphs.map((p) => `<w:p><w:r><w:t xml:space="preserve">${esc(p)}</w:t></w:r></w:p>`).join('')}</w:body></w:document>` });

/** Sheets of rows; a string cell is shared text, a number is a number, true/false is a boolean, null is an empty cell. */
export function xlsx(sheets: Record<string, Array<Array<string | number | boolean | null>>>): Buffer {
  const strings: string[] = [];
  const files: Record<string, string> = { '[Content_Types].xml': '<Types/>' };
  const names = Object.keys(sheets);
  files['xl/workbook.xml'] = `<workbook><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`;
  files['xl/_rels/workbook.xml.rels'] = `<Relationships>${names.map((_, i) => `<Relationship Id="rId${i + 1}" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>`;
  names.forEach((n, i) => {
    files[`xl/worksheets/sheet${i + 1}.xml`] = `<worksheet><sheetData>${sheets[n].map((row, r) => `<row r="${r + 1}">${row.map((v, c) => {
      const ref = `${String.fromCharCode(65 + c)}${r + 1}`;
      if (v === null) return '';
      if (typeof v === 'string') { strings.push(v); return `<c r="${ref}" t="s"><v>${strings.length - 1}</v></c>`; }
      if (typeof v === 'boolean') return `<c r="${ref}" t="b"><v>${v ? 1 : 0}</v></c>`;
      return `<c r="${ref}"><v>${v}</v></c>`;
    }).join('')}</row>`).join('')}</sheetData></worksheet>`;
  });
  files['xl/sharedStrings.xml'] = `<sst>${strings.map((s) => `<si><t>${esc(s)}</t></si>`).join('')}</sst>`;
  return zip(files);
}

export const pptx = (slides: string[][]): Buffer => zip({ '[Content_Types].xml': '<Types/>', 'ppt/presentation.xml': '<p:presentation/>', ...Object.fromEntries(slides.map((s, i) => [`ppt/slides/slide${i + 1}.xml`, `<p:sld>${s.map((t) => `<a:p><a:r><a:t>${esc(t)}</a:t></a:r></a:p>`).join('')}</p:sld>`])) });

/** The start of a JPEG: marker, one frame header (baseline, 8-bit), end of image; enough to read its size. */
export const jpeg = (w: number, h: number, comps = 3): Buffer => Buffer.from([0xff, 0xd8, 0xff, 0xc0, 0, 8 + comps * 3, 8, h >> 8, h & 255, w >> 8, w & 255, comps, ...Array.from({ length: comps * 3 }, () => 1), 0xff, 0xd9]);

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer): number => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (kind: string, data: Buffer): Buffer => { const head = Buffer.alloc(8); head.writeUInt32BE(data.length, 0); head.write(kind, 4, 'latin1'); const tail = Buffer.alloc(4); tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data])), 0); return Buffer.concat([head, data, tail]); };

/** A PNG with the colour type given (0 grey, 2 colour, 3 palette, 4 grey with transparency, 6 colour with transparency), 8 bits, optionally interlaced. */
export function png(w: number, h: number, type = 2, opts: { interlace?: boolean; damaged?: boolean } = {}): Buffer {
  const comps = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[type];
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = type; ihdr[12] = opts.interlace ? 1 : 0;
  const raw = Buffer.alloc((w * comps + 1) * h, 7);
  const data = opts.damaged ? Buffer.from('not compressed') : deflateSync(raw);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), ...(type === 3 ? [chunk('PLTE', Buffer.from([255, 0, 0, 0, 255, 0]))] : []), chunk('IDAT', data), chunk('IEND', Buffer.alloc(0))]);
}
