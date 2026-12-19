/**
 * @file    profiling-rules.ts
 * @module  EPIC-VAL-01 Validation, preflight and security scanning
 *
 * @description
 * What kind of PDF this is. In plain words: looks at each page for readable text and for large pictures, calls the page native, scanned, image-only or blank, calls the file native, scanned, mixed, form-based or image-only, and names the extraction path that fits.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @lld-file      docs/modules/VAL/lld/EPIC-VAL-01/LLD-EPIC-VAL-01-validation-and-security-scanning-v0.1.md
 * @pseudo-source docs/modules/VAL/lld/EPIC-VAL-01/pseudo-code/backend/libs/documents/src/validation/profiling-rules.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-VAL01-006
 * @ac       AC-VAL-23, AC-VAL-24, AC-VAL-25, AC-VAL-26, AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-04
 * @contract none
 * @subtask  ST-VAL01-006-BE-01, ST-VAL01-006-BE-02
 */


import { inflateSync } from 'node:zlib';

export const DOCUMENT_CLASSES = ['native', 'scanned', 'mixed', 'form_based', 'image_only'] as const;
export type DocumentClass = (typeof DOCUMENT_CLASSES)[number];
export type PageClass = 'native' | 'scanned' | 'image_only' | 'blank';
export type ExtractionPath = 'text_layer' | 'ocr' | 'per_page' | 'form_fields';

export interface Profile { documentClass?: DocumentClass; pageClasses: PageClass[] }

/** Files larger than this are not profiled here (the worker step does it); they get no classification. */
export const MAX_PROFILE_BYTES = 64 * 1024 * 1024;
/** A picture at least this wide and this high is taken as a scanned page. */
const SCAN_SIDE = 800;

export interface Obj { dict: string; stream?: Buffer }

/** The objects of the file by number, with the dictionary text and the raw stream of each. Objects packed in compressed object streams are not seen. */
export function indexObjects(bytes: Buffer): Map<number, Obj> {
  const text = bytes.toString('latin1');
  const out = new Map<number, Obj>();
  const head = /(\d+)\s+\d+\s+obj\b/g;
  for (let m = head.exec(text); m; m = head.exec(text)) {
    const start = head.lastIndex;
    const end = text.indexOf('endobj', start);
    if (end < 0) break;
    const body = text.slice(start, end);
    const s = body.indexOf('stream');
    if (s < 0) { out.set(Number(m[1]), { dict: body }); head.lastIndex = end; continue; }
    const from = start + s + 'stream'.length + (text.startsWith('\r\n', start + s + 6) ? 2 : 1);
    const to = text.lastIndexOf('endstream', end);
    out.set(Number(m[1]), { dict: body.slice(0, s), stream: bytes.subarray(from, to > from ? to : end) });
    head.lastIndex = end;
  }
  return out;
}

export const refs = (s: string): number[] => [...s.matchAll(/(\d+)\s+\d+\s+R/g)].map((m) => Number(m[1]));

function content(o: Obj | undefined): string {
  if (!o?.stream) return '';
  try { return (/FlateDecode/.test(o.dict) ? inflateSync(o.stream) : o.stream).toString('latin1'); } catch { return ''; }
}

/** True when the page content shows text that a reader can see (text in render mode 3 is the hidden layer under a scan). */
function showsText(data: string): boolean {
  const shown = /\((?:\\.|[^\\)])+\)\s*(Tj|'|")|\[[^\]]*[(<][^\]]*\]\s*TJ|<[0-9A-Fa-f]{2,}>\s*Tj/.test(data);
  if (!shown) return false;
  return !(/\b3\s+Tr\b/.test(data) && !/\b[0124567]\s+Tr\b/.test(data));
}

function pageOf(page: Obj, objects: Map<number, Obj>): PageClass {
  const c = /\/Contents\s*(\[[^\]]*\]|\d+\s+\d+\s+R)/.exec(page.dict);
  const data = c ? refs(c[1]).map((n) => content(objects.get(n))).join('\n') : '';
  const resources = /\/Resources\s*(\d+\s+\d+\s+R)/.exec(page.dict);
  const resText = resources ? (objects.get(refs(resources[1])[0])?.dict ?? '') : page.dict;
  const xo = /\/XObject\s*(<<[\s\S]*?>>|\d+\s+\d+\s+R)/.exec(resText);
  const images = xo ? refs(xo[1]).map((n) => objects.get(n)?.dict ?? '').filter((d) => /\/Subtype\s*\/Image/.test(d)) : [];
  const big = images.some((d) => Number(/\/Width\s+(\d+)/.exec(d)?.[1] ?? 0) >= SCAN_SIDE && Number(/\/Height\s+(\d+)/.exec(d)?.[1] ?? 0) >= SCAN_SIDE);
  const text = showsText(data);
  if (text) return 'native';
  if (big) return 'scanned';
  if (images.length || /\bBI\b[\s\S]*\bEI\b/.test(data)) return 'image_only';
  return 'blank';
}

/** The pages in reading order: down the page tree when there is one, else in the order of the objects. */
export function pages(objects: Map<number, Obj>): Obj[] {
  const isPage = (o: Obj): boolean => /\/Type\s*\/Page(?![A-Za-z])/.test(o.dict);
  const root = [...objects.values()].find((o) => /\/Type\s*\/Pages(?![A-Za-z])/.test(o.dict) && !/\/Parent\b/.test(o.dict));
  const walk = (o: Obj, depth: number): Obj[] => {
    if (isPage(o)) return [o];
    if (depth > 20) return [];
    const kids = /\/Kids\s*\[([^\]]*)\]/.exec(o.dict);
    return kids ? refs(kids[1]).flatMap((n) => { const k = objects.get(n); return k ? walk(k, depth + 1) : []; }) : [];
  };
  const ordered = root ? walk(root, 0) : [];
  return ordered.length ? ordered : [...objects.values()].filter(isPage);
}

/**
 * Classifies the file and each of its pages from the bytes, without a PDF parser. The result has no document class when no page could be seen
 * (pages packed in compressed objects, or a file too large for this step); the worker then decides.
 */
export function profilePdf(bytes: Buffer): Profile {
  if (bytes.length > MAX_PROFILE_BYTES) return { pageClasses: [] };
  const objects = indexObjects(bytes);
  const pageClasses = pages(objects).map((p) => pageOf(p, objects));
  const seen = pageClasses.filter((c) => c !== 'blank');
  const hasFields = (d: string): boolean => /\/Fields\s*\[\s*\d/.test(d);
  const form = [...objects.values()].some((o) => {
    const a = /\/AcroForm\s*(\d+\s+\d+\s+R|<<[\s\S]*?>>)/.exec(o.dict);
    return a ? (/R$/.test(a[1]) ? hasFields(objects.get(refs(a[1])[0])?.dict ?? '') : hasFields(a[1])) : false;
  });
  if (form) return { documentClass: 'form_based', pageClasses };
  if (!seen.length) return { pageClasses };
  const kinds = new Set(seen);
  if (kinds.size > 1) return { documentClass: 'mixed', pageClasses };
  const only = seen[0];
  return { documentClass: only === 'native' ? 'native' : only === 'scanned' ? 'scanned' : 'image_only', pageClasses };
}

/** The way the text is taken from a file of this class. */
export function extractionPathFor(c: DocumentClass): ExtractionPath {
  return c === 'native' ? 'text_layer' : c === 'scanned' || c === 'image_only' ? 'ocr' : c === 'form_based' ? 'form_fields' : 'per_page';
}
