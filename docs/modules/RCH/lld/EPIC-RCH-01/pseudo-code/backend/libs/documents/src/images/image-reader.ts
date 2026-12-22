/**
 * @file    image-reader.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Pictures of a PDF. In plain words: finds every picture placed on every page, with its size, its place on the page (from the way the page positions it), its kind and its bytes; a picture that is a JPEG is given as the file it is, a plain picture is written as a lossless PNG, and a picture in a format that cannot be opened is listed with the reason.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/images/image-reader.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-002
 * @ac       AC-RCH-06, AC-RCH-07, AC-RCH-08, AC-RCH-09
 * @contract API-CNT-04
 * @subtask  ST-RCH01-002-BE-02
 */


import { createHash } from 'crypto';
import type { BoundingBox } from '../extraction/content-model';
import { pageList, resolveRef } from '../extraction/page-tree';
import { decoded, readObjects, refs, value } from '../extraction/pdf-objects';
import type { PdfObject } from '../extraction/pdf-objects';
import { encodePng } from './png';
import type { Raw } from './png';

export const MAX_IMAGES = 500;
const MAX_PIXELS = 40_000_000;
export type Matrix = [number, number, number, number, number, number];
export type Format = 'jpeg' | 'png' | 'jp2';
export interface Original { format: Format; mediaType: string; bytes: Buffer; sha256: string }
export interface PageImage {
  page: number; index: number; width: number; height: number; colorSpace: string; bits: number; filter: string; bbox: BoundingBox | null;
  raw: Raw | null; original: Original | null; problem: string | null; objectNumber: number;
}
export interface ReadImages { pageCount: number; images: PageImage[]; truncated: boolean }

const mul = (a: Matrix, b: Matrix): Matrix => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Where the page puts each picture: the names of the pictures drawn, in order, with the matrix in force. Text strings and inline pictures are skipped. */
export function placements(content: string): Array<{ name: string; matrix: Matrix }> {
  const clean = content.replace(/\((?:\\[\s\S]|[^\\()])*\)/g, ' ').replace(/<[0-9a-fA-F\s]*>/g, ' ').replace(/\bBI\b[\s\S]*?\bEI\b/g, ' ').replace(/%[^\r\n]*/g, ' ');
  const out: Array<{ name: string; matrix: Matrix }> = [];
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  const stack: Matrix[] = [], nums: number[] = [];
  let name = '';
  for (const t of clean.match(/\/[^\s/<>[\]()]+|[-+]?(?:\d+\.?\d*|\.\d+)|[A-Za-z'"*]+/g) ?? []) {
    if (t[0] === '/') name = t.slice(1); else if (/^[-+.\d]/.test(t)) { nums.push(Number(t)); if (nums.length > 6) nums.shift(); } else {
      if (t === 'q' && stack.length < 64) stack.push(ctm); else if (t === 'Q') ctm = stack.pop() ?? ctm;
      else if (t === 'cm' && nums.length === 6) ctm = mul(nums as Matrix, ctm);
      else if (t === 'Do') out.push({ name, matrix: ctm });
      nums.length = 0;
    }
  }
  return out;
}

/** The box a picture covers on the page, in points from the top left corner (the picture is a unit square moved by the matrix). */
export function boxOf(m: Matrix, page: { x0: number; y1: number }): BoundingBox | null {
  const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const box = { x: round2(Math.min(...xs) - page.x0), y: round2(page.y1 - Math.max(...ys)), width: round2(Math.max(...xs) - Math.min(...xs)), height: round2(Math.max(...ys) - Math.min(...ys)) };
  return Number.isFinite(box.x + box.y + box.width + box.height) && box.width > 0 && box.height > 0 ? box : null;
}

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const COMPONENTS: Record<string, number> = { DeviceGray: 1, G: 1, DeviceRGB: 3, RGB: 3 };

function openImage(o: PdfObject, w: number, h: number, space: string, bits: number, filter: string): Pick<PageImage, 'raw' | 'original' | 'problem'> {
  const none = { raw: null, original: null };
  if (/DCTDecode|\/DCT\b/.test(filter)) {
    const d = o.data;
    if (!d || d.length < 4 || d[0] !== 0xff || d[1] !== 0xd8) return { ...none, problem: 'the JPEG data is damaged' };
    return { raw: null, original: { format: 'jpeg', mediaType: 'image/jpeg', bytes: d, sha256: sha(d) }, problem: null };
  }
  if (/JPXDecode/.test(filter) && o.data) return { raw: null, original: { format: 'jp2', mediaType: 'image/jp2', bytes: o.data, sha256: sha(o.data) }, problem: null };
  const comps = COMPONENTS[space.replace(/[/[\]\s]/g, '')] ?? 0;
  if (filter && !/^\/?\[?\s*\/?(FlateDecode|Fl)\s*\]?$/.test(filter.trim())) return { ...none, problem: `the picture uses a format that cannot be opened (${filter.replace(/[/\[\]]/g, ' ').trim()})` };
  if (!comps || ![1, 8].includes(bits) || (bits === 1 && comps !== 1)) return { ...none, problem: 'the picture is not a plain grey or colour picture that can be opened' };
  if (/Predictor\s+(?:[2-9]|\d\d)/.test(o.dict)) return { ...none, problem: 'the picture data is stored with a predictor that cannot be opened' };
  const data = decoded(o);
  const need = bits === 1 ? Math.ceil(w / 8) * h : w * h * comps;
  if (!data || data.length < need) return { ...none, problem: 'the picture data is damaged or cut short' };
  const pixels = new Uint8Array(w * h * comps);
  if (bits === 8) pixels.set(data.subarray(0, w * h * comps)); else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) pixels[y * w + x] = (data[y * Math.ceil(w / 8) + (x >> 3)] >> (7 - (x & 7))) & 1 ? 255 : 0;
  const png = encodePng(w, h, comps as 1 | 3, pixels);
  return { raw: { width: w, height: h, channels: comps as 1 | 3, pixels }, original: { format: 'png', mediaType: 'image/png', bytes: png, sha256: sha(png) }, problem: null };
}

/** Every picture placed on a page of the file, page by page and in drawing order; at most MAX_IMAGES. */
export function readImages(bytes: Buffer): ReadImages {
  const objects = readObjects(bytes);
  const pages = pageList(objects, bytes.toString('latin1'));
  const images: PageImage[] = [];
  let truncated = false;
  pages.forEach((p, pi) => {
    const box = (/\[([^\]]*)\]/.exec(resolveRef(objects, p.inherited.box))?.[1] ?? '0 0 612 792').trim().split(/\s+/).map(Number);
    const [x0, , , y1] = box.length === 4 && box.every(Number.isFinite) ? box : [0, 0, 612, 792];
    const xo = resolveRef(objects, value(resolveRef(objects, p.inherited.resources), 'XObject'));
    const named = new Map<string, number>([...xo.matchAll(/\/([^\s/<>[\]()]+)\s+(\d+)\s+\d+\s+R/g)].map((m) => [m[1], Number(m[2])]));
    let content = '';
    for (const n of refs(value(p.obj.dict, 'Contents'))) { const s = objects.get(n); const d = s ? decoded(s) : undefined; if (d) content += `${d.toString('latin1')}\n`; }
    for (const { name, matrix } of placements(content)) {
      const o = named.get(name) === undefined ? undefined : objects.get(named.get(name) as number);
      if (!o || !/\/Subtype\s*\/Image/.test(o.dict)) continue;
      if (images.length >= MAX_IMAGES) { truncated = true; return; }
      const w = Number(value(o.dict, 'Width')), h = Number(value(o.dict, 'Height'));
      const space = value(o.dict, 'ColorSpace') ?? '', bits = Number(value(o.dict, 'BitsPerComponent') ?? 8), filter = value(o.dict, 'Filter') ?? '';
      const base = { page: pi + 1, index: images.length + 1, width: w, height: h, colorSpace: space.replace(/[/[\]]/g, ' ').trim() || 'unknown', bits, filter: filter.replace(/[/[\]]/g, ' ').trim() || 'none', bbox: boxOf(matrix, { x0, y1 }), objectNumber: o.num };
      const ok = Number.isInteger(w) && Number.isInteger(h) && w >= 1 && h >= 1 && w * h <= MAX_PIXELS;
      images.push({ ...base, ...(ok ? openImage(o, w, h, space, bits, filter) : { raw: null, original: null, problem: 'the picture has a size that cannot be opened' }) });
    }
  });
  return { pageCount: pages.length, images, truncated };
}
