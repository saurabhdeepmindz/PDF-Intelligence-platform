/**
 * @file    pdf-objects.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * A light reader of the objects of a PDF. In plain words: finds each numbered object of the file, opens the streams that are compressed with the common method, and also opens objects that are kept together in a compressed bundle; reads values out of an object by name.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/pdf-objects.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-001
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-01
 * @subtask  ST-EXT01-001-BE-02
 */


import { inflateSync } from 'node:zlib';

export interface PdfObject { num: number; dict: string; data?: Buffer }

const MAX_OBJECTS = 200_000;
const MAX_FILE = 64 * 1024 * 1024;
const MAX_INFLATED = 32 * 1024 * 1024;

/** The text from `at` to the bracket that closes the one found there. */
export function balanced(s: string, at: number, open: string, close: string): string {
  let depth = 0;
  for (let i = at; i < s.length; i += 1) {
    if (s.startsWith(open, i)) { depth += 1; i += open.length - 1; } else if (s.startsWith(close, i)) { depth -= 1; i += close.length - 1; if (depth === 0) return s.slice(at, i + 1); }
  }
  return s.slice(at);
}

/** The value written after /Key in a dictionary text: a dictionary, an array, a reference, a name, a number or a string. */
export function value(dict: string, key: string): string | undefined {
  const m = new RegExp(`/${key}(?![A-Za-z0-9_.#-])\\s*`).exec(dict);
  if (!m) return undefined;
  const i = m.index + m[0].length;
  if (dict.startsWith('<<', i)) return balanced(dict, i, '<<', '>>');
  if (dict[i] === '[') return balanced(dict, i, '[', ']');
  return /^(\d+\s+\d+\s+R|\/[^\s/<>[\]()]+|[-+.\d]+|\([^)]*\)|true|false|null)/.exec(dict.slice(i, i + 300))?.[0];
}

/** The numbers of the objects a text refers to ("4 0 R"). */
export const refs = (s: string | undefined): number[] => [...(s ?? '').matchAll(/(\d+)\s+\d+\s+R/g)].map((m) => Number(m[1]));

/** The bytes of a stream after its filter; undefined when the stream uses a method this reader does not open. */
export function decoded(o: PdfObject): Buffer | undefined {
  if (!o.data) return undefined;
  const filter = value(o.dict, 'Filter');
  if (!filter) return o.data;
  if (!/FlateDecode|\/Fl\b/.test(filter) || /ASCII|LZW|DCT|JPX|CCITT|RunLength|Crypt|JBIG/.test(filter)) return undefined;
  try { return inflateSync(o.data, { maxOutputLength: MAX_INFLATED }); } catch { return undefined; }
}

function bundled(out: Map<number, PdfObject>): void {
  for (const o of [...out.values()]) {
    if (!/\/Type\s*\/ObjStm/.test(o.dict)) continue;
    const d = decoded(o);
    const n = Number(value(o.dict, 'N')), first = Number(value(o.dict, 'First'));
    if (!d || !Number.isInteger(n) || !Number.isInteger(first) || n < 0 || n > MAX_OBJECTS) continue;
    const head = d.toString('latin1', 0, first).trim().split(/\s+/).map(Number);
    for (let i = 0; i < n; i += 1) {
      const num = head[2 * i], at = head[2 * i + 1];
      if (!Number.isInteger(num) || !Number.isInteger(at)) break;
      const end = i + 1 < n ? head[2 * i + 3] : d.length - first;
      out.set(num, { num, dict: d.toString('latin1', first + at, first + end) });
    }
  }
}

/** Every object of the file by number. A later copy of an object (an update) replaces the earlier one. */
export function readObjects(bytes: Buffer): Map<number, PdfObject> {
  const out = new Map<number, PdfObject>();
  if (bytes.length > MAX_FILE) return out;
  const text = bytes.toString('latin1');
  const start = /(\d{1,7})\s+(\d{1,5})\s+obj\b/g;
  let m: RegExpExecArray | null;
  while (out.size < MAX_OBJECTS && (m = start.exec(text))) {
    const from = m.index + m[0].length;
    const stop = text.indexOf('endobj', from);
    const kw = /stream\r?\n/g;
    kw.lastIndex = from;
    const k = kw.exec(text);
    if (k && (stop < 0 || k.index < stop)) {
      const dataAt = k.index + k[0].length;
      const dict = text.slice(from, k.index);
      const len = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dict);
      let end = len && /^\s*endstream/.test(text.slice(dataAt + Number(len[1]), dataAt + Number(len[1]) + 12)) ? dataAt + Number(len[1]) : text.indexOf('endstream', dataAt);
      if (end < 0) end = bytes.length;
      out.set(Number(m[1]), { num: Number(m[1]), dict, data: bytes.subarray(dataAt, end) });
      start.lastIndex = Math.min(text.length, end + 9);
    } else {
      out.set(Number(m[1]), { num: Number(m[1]), dict: text.slice(from, stop < 0 ? text.length : stop) });
      start.lastIndex = stop < 0 ? text.length : stop + 6;
    }
  }
  bundled(out);
  return out;
}
