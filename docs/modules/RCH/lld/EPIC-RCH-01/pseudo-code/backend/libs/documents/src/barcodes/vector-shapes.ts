/**
 * @file    vector-shapes.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Drawn codes. In plain words: finds the codes that a page draws as small filled rectangles (most generated QR and bar codes are drawn so, not placed as pictures), groups the rectangles that belong together, and paints each group as a black and white picture so that the readers can read it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/vector-shapes.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-01
 */


import type { BoundingBox } from '../extraction/content-model';
import { pageList, resolveRef } from '../extraction/page-tree';
import { decoded, readObjects, refs, value } from '../extraction/pdf-objects';
import type { Raw } from '../images/png';

export interface Drawn { page: number; bbox: BoundingBox; raw: Raw }
export const MAX_RECTS = 20_000;
export const MIN_RECTS = 12;
const JOIN = 8;       // points between two rectangles of one code
const MAX_SIDE = 2400;
const MAX_SHAPE = 150;   // a bigger filled rectangle is a box or a rule, not a bar of a code
type Rect = [x0: number, y0: number, x1: number, y1: number];

/** The dark rectangles a page content fills, in points from the bottom left corner; only scaling and moving matrices are followed. */
export function darkRects(content: string): Rect[] {
  const clean = content.replace(/\((?:\\[\s\S]|[^\\()])*\)/g, ' ').replace(/<[0-9a-fA-F\s]*>/g, ' ').replace(/\bBI\b[\s\S]*?\bEI\b/g, ' ').replace(/%[^\r\n]*/g, ' ');
  type State = { m: number[]; dark: boolean };
  let st: State = { m: [1, 0, 0, 1, 0, 0], dark: true };
  const stack: State[] = [], nums: number[] = [], path: Rect[] = [], out: Rect[] = [];
  for (const t of clean.match(/\/[^\s/<>[\]()]+|[-+]?(?:\d+\.?\d*|\.\d+)|[A-Za-z'"*]+/g) ?? []) {
    if (/^[-+.\d]/.test(t)) { nums.push(Number(t)); if (nums.length > 6) nums.shift(); continue; }
    if (t[0] === '/') continue;
    const n = nums;
    if (t === 'q' && stack.length < 64) stack.push({ m: st.m.slice(), dark: st.dark });
    else if (t === 'Q') st = stack.pop() ?? st;
    else if (t === 'cm' && n.length === 6) { const [a, b, c, d, e, f] = n, [A, B, C, D, E, F] = st.m; st = { ...st, m: [a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F] }; }
    else if (t === 'g' && n.length >= 1) st = { ...st, dark: n[n.length - 1] < 0.5 };
    else if (t === 'rg' && n.length >= 3) st = { ...st, dark: (n[n.length - 1] + n[n.length - 2] + n[n.length - 3]) / 3 < 0.5 };
    else if (t === 'k' && n.length >= 4) st = { ...st, dark: n[n.length - 1] >= 0.5 };
    else if (t === 're' && n.length >= 4) {
      const [x, y, w, h] = n.slice(-4);
      const [a, b, c, d, e, f] = st.m;
      if (b === 0 && c === 0 && a !== 0 && d !== 0 && path.length < MAX_RECTS) { const xs = [a * x + e, a * (x + w) + e], ys = [d * y + f, d * (y + h) + f]; path.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]); }
    }
    else if (['f', 'F', 'f*', 'B', 'B*', 'b', 'b*'].includes(t)) { if (st.dark) for (const r of path) if (out.length < MAX_RECTS && r[2] - r[0] <= MAX_SHAPE && r[3] - r[1] <= MAX_SHAPE) out.push(r); path.length = 0; }
    else if (['n', 'S', 's'].includes(t)) path.length = 0;
    nums.length = 0;
  }
  return out;
}

/** Groups of rectangles that touch or nearly touch, as lists of indexes. */
function clusters(rects: readonly Rect[]): number[][] {
  const parent = rects.map((_, i) => i);
  const find = (i: number): number => { let r = i; while (parent[r] !== r) r = parent[r]; for (let k = i; parent[k] !== r;) { const nx = parent[k]; parent[k] = r; k = nx; } return r; };
  const maxW = Math.max(0, ...rects.map((r) => r[2] - r[0]));
  const order = rects.map((_, i) => i).sort((a, b) => rects[a][0] - rects[b][0]);
  for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
    const a = rects[order[i]], b = rects[order[j]];
    if (b[0] > a[0] + maxW + JOIN) break;   // sorted by left edge: nothing further right can touch a
    if (b[0] <= a[2] + JOIN && b[1] <= a[3] + JOIN && a[1] <= b[3] + JOIN) parent[find(order[j])] = find(order[i]);
  }
  const groups = new Map<number, number[]>();
  rects.forEach((_, i) => { const r = find(i); groups.set(r, [...(groups.get(r) ?? []), i]); });
  return [...groups.values()];
}

function paint(rects: readonly Rect[]): { raw: Raw; box: Rect } | null {
  const box: Rect = [Math.min(...rects.map((r) => r[0])), Math.min(...rects.map((r) => r[1])), Math.max(...rects.map((r) => r[2])), Math.max(...rects.map((r) => r[3]))];
  const small = Math.min(...rects.map((r) => Math.min(r[2] - r[0], r[3] - r[1])).filter((v) => v > 0.05));
  if (!Number.isFinite(small)) return null;
  const w = box[2] - box[0], h = box[3] - box[1];
  const scale = Math.min(Math.ceil(3 / small), 24, (MAX_SIDE - 40) / Math.max(w, h));
  if (scale < 1.5) return null;
  const q = 20, width = Math.ceil(w * scale) + 2 * q, height = Math.ceil(h * scale) + 2 * q;
  const pixels = new Uint8Array(width * height).fill(255);
  for (const r of rects) {
    const x0 = Math.round((r[0] - box[0]) * scale) + q, x1 = Math.max(x0 + 1, Math.round((r[2] - box[0]) * scale) + q);
    const y0 = Math.round((box[3] - r[3]) * scale) + q, y1 = Math.max(y0 + 1, Math.round((box[3] - r[1]) * scale) + q);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) pixels[y * width + x] = 0;
  }
  return { raw: { width, height, channels: 1, pixels }, box };
}

/** The groups of filled rectangles on each page that could be a code (at least MIN_RECTS of them), as pictures with their place on the page in points from the top left. */
export function readDrawn(bytes: Buffer): Drawn[] {
  const objects = readObjects(bytes);
  const out: Drawn[] = [];
  pageList(objects, bytes.toString('latin1')).forEach((p, pi) => {
    const pb = (/\[([^\]]*)\]/.exec(resolveRef(objects, p.inherited.box))?.[1] ?? '0 0 612 792').trim().split(/\s+/).map(Number);
    const [x0, , , y1] = pb.length === 4 && pb.every(Number.isFinite) ? pb : [0, 0, 612, 792];
    let content = '';
    for (const n of refs(value(p.obj.dict, 'Contents'))) { const s = objects.get(n); const d = s ? decoded(s) : undefined; if (d) content += `${d.toString('latin1')}\n`; }
    const rects = darkRects(content);
    for (const g of clusters(rects)) {
      if (g.length < MIN_RECTS) continue;
      const painted = paint(g.map((i) => rects[i]));
      if (painted) out.push({ page: pi + 1, raw: painted.raw, bbox: { x: round(painted.box[0] - x0), y: round(y1 - painted.box[3]), width: round(painted.box[2] - painted.box[0]), height: round(painted.box[3] - painted.box[1]) } });
    }
  });
  return out;
}
const round = (n: number): number => Math.round(n * 100) / 100;
