/**
 * @file    searchable-pdf.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Writes the invisible text layer. In plain words: the file is kept byte for byte and an update is added at its end; for every page that was recognised the update adds a layer of invisible text (text render mode 3) that puts each word at the place recorded when it was read, so that the page looks exactly as before and can be searched and selected. A page that was not read, or whose page description cannot be extended, is left as the picture it is and is listed with the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/searchable-pdf.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-006
 * @ac       AC-OCR-19, AC-OCR-20, AC-OCR-21, AC-OCR-22, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-006-BE-01
 */


import { pageList, resolveRef } from '../extraction/page-tree';
import { readObjects, refs, value } from '../extraction/pdf-objects';
import type { OcrPage } from './ocr-model';

export interface SearchableResult { bytes: Buffer; made: number[]; left: Array<{ page: number; reason: string }> }
const MIN_SIZE = 4;
const HEX = (n: number): string => n.toString(16).padStart(4, '0');
const UTF16 = (ch: string): string => { const c = ch.codePointAt(0) ?? 0; if (c < 0x10000) return HEX(c); const v = c - 0x10000; return HEX(0xd800 + (v >> 10)) + HEX(0xdc00 + (v & 0x3ff)); };

/** Puts `text` after the key in a dictionary text, replacing the value that is there or adding the key at the end. */
function setKey(dict: string, key: string, text: string): string {
  const m = new RegExp(`/${key}(?![A-Za-z0-9_.#-])\\s*`).exec(dict);
  if (!m) return dict.replace(/>>\s*$/, ` /${key} ${text} >>`);
  const at = m.index + m[0].length;
  const old = value(dict, key) ?? '';
  return `${dict.slice(0, m.index)}/${key} ${text}${dict.slice(at + old.length)}`;
}

/** The resources of a page with the new font added; undefined when they cannot be extended (a font list kept in another object). */
function withFont(resources: string, font: number): string | undefined {
  const entry = `/OcrText ${font} 0 R`;
  const fonts = value(resources, 'Font');
  if (fonts === undefined) return resources.replace(/>>\s*$/, ` /Font << ${entry} >> >>`);
  if (!fonts.startsWith('<<')) return undefined;
  return resources.replace(fonts, fonts.replace(/>>\s*$/, ` ${entry} >>`));
}

/** The invisible words of a page, placed from the recorded boxes. `code` gives the code of each character in the font. */
function layer(page: OcrPage, code: (ch: string) => number): string {
  const out: string[] = ['Q', 'q', 'BT', '3 Tr'];
  for (const w of page.words) {
    const size = Math.max(MIN_SIZE, w.bbox.height), chars = [...w.text];
    if (!chars.length) continue;
    const natural = chars.length * 0.5 * size;
    const scale = Math.min(400, Math.max(10, (w.bbox.width / natural) * 100));
    out.push(`/OcrText ${size.toFixed(2)} Tf ${scale.toFixed(1)} Tz 1 0 0 1 ${w.bbox.x.toFixed(2)} ${(page.height - w.bbox.y - w.bbox.height).toFixed(2)} Tm <${chars.map((c) => HEX(code(c))).join('')}> Tj`);
  }
  out.push('ET', 'Q');
  return out.join('\n');
}

/**
 * The searchable form of a file: the original bytes untouched followed by an update that adds the invisible text of the pages in `pages` that were recognised.
 * Throws a message in plain words when the file as a whole cannot be extended.
 */
export function makeSearchable(original: Buffer, pages: readonly OcrPage[]): SearchableResult {
  const text = original.toString('latin1');
  if (/\/Type\s*\/XRef\b|\/Encrypt\b/.test(text)) throw new Error('the file uses compressed cross-references or a password, which cannot be extended with a text layer');
  const objects = readObjects(original);
  const list = pageList(objects, text);
  const root = [...text.matchAll(/\/Root\s+(\d+)\s+\d+\s+R/g)].pop()?.[1];
  if (!root) throw new Error('the file has no catalogue to extend');
  const sizes = [...text.matchAll(/\/Size\s+(\d+)/g)].map((m) => Number(m[1]));
  let next = Math.max(...sizes, ...objects.keys(), 0) + 1;
  const made: number[] = [], left: Array<{ page: number; reason: string }> = [];
  const todo = pages.filter((p) => p.status === 'recognised' && p.words.length);
  for (const p of pages) if (!todo.includes(p) && p.status === 'unreadable') left.push({ page: p.page, reason: p.reason ?? 'the page could not be read' });
  const chars = [...new Set(todo.flatMap((p) => p.words.flatMap((w) => [...w.text])))];
  const code = (ch: string): number => chars.indexOf(ch) + 1;
  const added: Array<{ num: number; body: string; stream?: string }> = [];
  const fontNum = next++, descNum = next++, cmapNum = next++;
  for (const p of todo) {
    const ref = list[p.page - 1];
    if (!ref) { left.push({ page: p.page, reason: 'the page is not in the file' }); continue; }
    const res = withFont(resolveRef(objects, ref.inherited.resources) || '<< >>', fontNum);
    if (res === undefined) { left.push({ page: p.page, reason: 'the resources of the page cannot be extended with a text layer' }); continue; }
    const qNum = next++, tNum = next++;
    const old = refs(value(ref.obj.dict, 'Contents')).map((n) => `${n} 0 R`);
    added.push({ num: qNum, body: '<< /Length 1 >>', stream: 'q' }, { num: tNum, body: `<< /Length ${layer(p, code).length} >>`, stream: layer(p, code) });
    added.push({ num: ref.obj.num, body: setKey(setKey(ref.obj.dict.trim(), 'Contents', `[ ${qNum} 0 R ${old.join(' ')} ${tNum} 0 R ]`), 'Resources', res) });
    made.push(p.page);
  }
  if (!made.length) return { bytes: original, made, left };
  const cmap = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange ${chars.length} beginbfchar ${chars.map((c, i) => `<${HEX(i + 1)}> <${UTF16(c)}>`).join(' ')} endbfchar endcmap CMapName currentdict /CMap defineresource pop end end`;
  added.unshift({ num: fontNum, body: `<< /Type /Font /Subtype /Type0 /BaseFont /OcrText /Encoding /Identity-H /DescendantFonts [ ${descNum} 0 R ] /ToUnicode ${cmapNum} 0 R >>` },
    { num: descNum, body: '<< /Type /Font /Subtype /CIDFontType2 /BaseFont /OcrText /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /DW 500 >>' },
    { num: cmapNum, body: `<< /Length ${cmap.length} >>`, stream: cmap });
  const parts: Buffer[] = [original, Buffer.from(original.length && original[original.length - 1] !== 0x0a ? '\n' : '', 'latin1')];
  let at = parts.reduce((n, b) => n + b.length, 0);
  const offsets = new Map<number, number>();
  for (const o of added) {
    const b = Buffer.from(`${o.num} 0 obj\n${o.body}\n${o.stream !== undefined ? `stream\n${o.stream}\nendstream\n` : ''}endobj\n`, 'latin1');
    offsets.set(o.num, at);
    at += b.length;
    parts.push(b);
  }
  const prev = [...text.matchAll(/startxref\s+(\d+)/g)].pop()?.[1];
  const info = [...text.matchAll(/\/Info\s+(\d+)\s+\d+\s+R/g)].pop()?.[1];
  const nums = [...offsets.keys()].sort((a, b) => a - b);
  const table = nums.map((n) => `${n} 1\n${String(offsets.get(n)).padStart(10, '0')} 00000 n \n`).join('');
  parts.push(Buffer.from(`xref\n0 1\n0000000000 65535 f \n${table}trailer\n<< /Size ${next} /Root ${root} 0 R${info ? ` /Info ${info} 0 R` : ''}${prev ? ` /Prev ${prev}` : ''} >>\nstartxref\n${at}\n%%EOF\n`, 'latin1'));
  return { bytes: Buffer.concat(parts), made, left };
}
