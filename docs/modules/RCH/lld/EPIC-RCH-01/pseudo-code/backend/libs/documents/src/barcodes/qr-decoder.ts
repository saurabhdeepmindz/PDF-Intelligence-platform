/**
 * @file    qr-decoder.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * QR code decoder. In plain words: finds the three corner squares of a QR code in a black and white picture (upright or turned), reads its squares, repairs wrong codewords, and gives the text; says why when it cannot (version above 10, too damaged, no clear squares).
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/barcodes/qr-decoder.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-006
 * @ac       AC-RCH-23, AC-RCH-24, AC-RCH-25
 * @contract API-CNT-04
 * @subtask  ST-RCH01-006-BE-02
 */


import { rsCorrect } from './gf-rs';
import { MASKS, MAX_VERSION, TOTAL_CODEWORDS, blockSizes, dataPlaces, formatPlaces, readFormat, sizeOf } from './qr-layout';

/** A picture reduced to dark (1) and light (0) squares, row by row. */
export interface Bits { width: number; height: number; at(x: number, y: number): number }
export interface Finder { x: number; y: number; size: number }
export type QrResult = { ok: true; text: string; version: number; fixed: number; mode: string } | { ok: false; reason: string; finders: number };

const RATIO = [1, 1, 3, 1, 1];
const alike = (runs: readonly number[]): number => {
  const total = runs.reduce((a, b) => a + b, 0);
  if (total < 7 || runs.some((r) => r === 0)) return 0;
  const unit = total / 7;
  return runs.every((r, i) => Math.abs(r - RATIO[i] * unit) <= unit * 0.55) ? unit : 0;
};
/** Along a slanted line through the centre the same 1:1:3:1:1 must show (each step is a diagonal step of the picture). */
function diagonal(b: Bits, cx: number, cy: number, unit: number, dir: 1 | -1): boolean {
  const reach = Math.ceil(unit * 5);
  const line = runsOf((i) => { const x = Math.floor(cx) - reach + i, y = Math.floor(cy) - dir * reach + dir * i; return x < 0 || y < 0 || x >= b.width || y >= b.height ? 0 : b.at(x, y); }, 2 * reach + 1);
  const at = line.findIndex((r) => r.dark && r.start <= reach && reach < r.start + r.len);
  if (at < 2 || at + 2 >= line.length) return false;
  const u = alike(line.slice(at - 2, at + 3).map((r) => r.len));
  return u > 0 && Math.abs(u * Math.SQRT2 - unit) <= unit * 0.5;
}
/** Run lengths along a line, starting with the first dark run. */
function runsOf(get: (i: number) => number, length: number): Array<{ start: number; len: number; dark: boolean }> {
  const out: Array<{ start: number; len: number; dark: boolean }> = [];
  for (let i = 0; i < length; i++) {
    const v = get(i) === 1;
    const last = out[out.length - 1];
    if (last && last.dark === v) last.len++; else out.push({ start: i, len: 1, dark: v });
  }
  return out;
}

/** The centres of the corner squares: a dark-light-dark-light-dark line of 1:1:3:1:1 both across and down. */
export function findFinders(b: Bits): Finder[] {
  const found: Finder[] = [];
  for (let y = 0; y < b.height; y++) {
    const runs = runsOf((x) => b.at(x, y), b.width);
    for (let i = 0; i + 4 < runs.length; i++) {
      if (!runs[i].dark) continue;
      const five = runs.slice(i, i + 5).map((r) => r.len);
      const unit = alike(five);
      if (!unit) continue;
      const cx = runs[i + 2].start + runs[i + 2].len / 2;
      const col = runsOf((yy) => b.at(Math.floor(cx), yy), b.height);
      const at = col.findIndex((r) => r.dark && r.start <= y && y < r.start + r.len);
      for (const j of [at - 2]) {
        if (j < 0 || j + 4 >= col.length) continue;
        const vertical = col.slice(j, j + 5);
        const vu = alike(vertical.map((r) => r.len));
        if (!vu || Math.abs(vu - unit) > unit * 0.5) continue;
        if (!diagonal(b, cx, vertical[2].start + vertical[2].len / 2, unit, 1) || !diagonal(b, cx, vertical[2].start + vertical[2].len / 2, unit, -1)) continue;
        const cy = vertical[2].start + vertical[2].len / 2;
        const size = (unit + vu) / 2;
        const same = found.find((f) => Math.hypot(f.x - cx, f.y - cy) < size * 4);
        if (same) { same.x = (same.x + cx) / 2; same.y = (same.y + cy) / 2; same.size = (same.size + size) / 2; } else found.push({ x: cx, y: cy, size });
      }
    }
  }
  return found;
}

/** The three finders as top left, top right and bottom left, whatever way the code is turned; null when no three of them fit. */
export function corners(f: readonly Finder[]): [Finder, Finder, Finder] | null {
  let best: [Finder, Finder, Finder] | null = null, bestScore = Infinity;
  for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) for (let c = b + 1; c < f.length; c++) {
    const t = [f[a], f[b], f[c]];
    const d = (p: Finder, q: Finder): number => Math.hypot(p.x - q.x, p.y - q.y);
    const sizes = t.map((p) => p.size);
    if (Math.max(...sizes) > Math.min(...sizes) * 1.6) continue;
    const sides = [d(t[1], t[2]), d(t[0], t[2]), d(t[0], t[1])];   // side i is opposite corner i
    const corner = sides.indexOf(Math.max(...sides));
    const [p, q] = t.filter((_, i) => i !== corner);
    const o = t[corner];
    const legs = [d(o, p), d(o, q)];
    const score = Math.abs(legs[0] - legs[1]) + Math.abs(sides[corner] - Math.hypot(legs[0], legs[1]));
    if (score < bestScore) {
      bestScore = score;
      const cross = (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x);
      best = cross > 0 ? [o, p, q] : [o, q, p];
    }
  }
  return best && bestScore < best[0].size * 6 ? best : null;
}

/** Reads the squares of a code from the corner squares: each square is sampled at its centre. */
export function sample(b: Bits, [tl, tr, bl]: [Finder, Finder, Finder]): { n: number; get(x: number, y: number): number } | null {
  const unit = (tl.size + tr.size + bl.size) / 3;
  const across = Math.hypot(tr.x - tl.x, tr.y - tl.y) / unit;
  const version = Math.round((across + 7 - 17) / 4);
  if (version < 1) return null;
  const n = sizeOf(version);
  const vx = [(tr.x - tl.x) / (n - 7), (tr.y - tl.y) / (n - 7)], vy = [(bl.x - tl.x) / (n - 7), (bl.y - tl.y) / (n - 7)];
  return { n, get: (x, y) => { const px = tl.x + (x - 3) * vx[0] + (y - 3) * vy[0], py = tl.y + (x - 3) * vx[1] + (y - 3) * vy[1]; const ix = Math.floor(px), iy = Math.floor(py); return ix < 0 || iy < 0 || ix >= b.width || iy >= b.height ? 0 : b.at(ix, iy); } };
}

const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function parse(data: readonly number[], version: number): { text: string; mode: string } | string {
  let pos = 0;
  const take = (n: number): number => { let v = 0; for (let i = 0; i < n; i++) { const bit = (data[pos >> 3] >> (7 - (pos & 7))) & 1; v = (v << 1) | bit; pos++; } return v; };
  const total = data.length * 8;
  const big = version >= 10 ? 1 : 0;
  let text = '';
  const modes = new Set<string>();
  while (pos + 4 <= total) {
    const mode = take(4);
    if (mode === 0) break;
    if (mode === 1) { modes.add('numeric'); let n = take(10 + 2 * big); while (n > 0) { const k = Math.min(3, n); text += String(take(k * 3 + 1)).padStart(k, '0'); n -= k; } }
    else if (mode === 2) { modes.add('alphanumeric'); let n = take(9 + 2 * big); while (n > 1) { const v = take(11); text += ALNUM[Math.floor(v / 45)] + ALNUM[v % 45]; n -= 2; } if (n === 1) text += ALNUM[take(6)]; }
    else if (mode === 4) { modes.add('byte'); const n = take(8 + 8 * big); const bytes = Buffer.alloc(n); for (let i = 0; i < n; i++) bytes[i] = take(8); const s = bytes.toString('utf8'); text += s.includes('\ufffd') ? bytes.toString('latin1') : s; }
    else return mode === 8 ? 'the code uses the Kanji mode, which is not read yet' : mode === 7 ? 'the code uses an ECI character set, which is not read yet' : 'the code uses a mode that is not read';
    if (pos > total) return 'the data of the code is cut short';
  }
  return { text, mode: [...modes].join('+') || 'empty' };
}

/** Decodes the code found in a picture, or says why not. */
export function decodeQr(b: Bits): QrResult {
  const finders = findFinders(b);
  const c = corners(finders);
  if (!c) return { ok: false, reason: finders.length >= 3 ? 'the corner squares do not fit one code' : 'fewer than three corner squares were found', finders: finders.length };
  const s = sample(b, c);
  if (!s) return { ok: false, reason: 'the size of the code could not be worked out', finders: finders.length };
  const version = (s.n - 17) / 4;
  if (!Number.isInteger(version) || version < 1) return { ok: false, reason: 'the size of the code could not be worked out', finders: finders.length };
  if (version > MAX_VERSION) return { ok: false, reason: `the code is of version ${version}; versions 1 to ${MAX_VERSION} are read`, finders: finders.length };
  const bitsAt = (places: Array<[number, number]>): number => places.reduce((v, [x, y]) => (v << 1) | s.get(x, y), 0);
  const [p1, p2] = formatPlaces(s.n);
  const fmt = readFormat(bitsAt(p1)) ?? readFormat(bitsAt(p2));
  if (!fmt) return { ok: false, reason: 'the format information of the code is damaged', finders: finders.length };
  const bytes: number[] = [];
  let acc = 0, k = 0;
  for (const [x, y] of dataPlaces(version)) {
    acc = (acc << 1) | (s.get(x, y) ^ (MASKS[fmt.mask](x, y) ? 1 : 0));
    if (++k === 8) { bytes.push(acc); acc = 0; k = 0; }
  }
  const words = bytes.slice(0, TOTAL_CODEWORDS[version]);
  const { data: sizes, ec } = blockSizes(version, fmt.level);
  const blocks = sizes.map((d) => ({ data: new Array<number>(d), ec: new Array<number>(ec) }));
  let at = 0;
  for (let i = 0; i < Math.max(...sizes); i++) for (const blk of blocks) if (i < blk.data.length) blk.data[i] = words[at++];
  for (let i = 0; i < ec; i++) for (const blk of blocks) blk.ec[i] = words[at++];
  const out: number[] = [];
  let fixed = 0;
  for (const blk of blocks) {
    const r = rsCorrect([...blk.data, ...blk.ec], ec);
    if (!r) return { ok: false, reason: 'the code is too damaged to be repaired', finders: finders.length };
    fixed += r.fixed;
    out.push(...r.codewords.slice(0, blk.data.length));
  }
  const parsed = parse(out, version);
  return typeof parsed === 'string' ? { ok: false, reason: parsed, finders: finders.length } : { ok: true, text: parsed.text, version, fixed, mode: parsed.mode };
}
