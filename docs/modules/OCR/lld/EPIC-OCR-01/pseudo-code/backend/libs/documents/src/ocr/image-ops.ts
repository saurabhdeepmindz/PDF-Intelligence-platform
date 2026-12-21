/**
 * @file    image-ops.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The picture operations of clean-up. In plain words: turn a picture by quarter turns, rotate it by a small angle, measure how much a page is tilted, remove speckle, stretch the contrast and make it black and white. Each operation gives a new picture; the one it was given is never changed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/image-ops.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-004
 * @ac       AC-OCR-10, AC-OCR-11, AC-OCR-12, AC-OCR-13, AC-OCR-14, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-004-BE-01
 */


import type { GrayImage } from './ocr-model';

const MAX_SAMPLE = 400_000;
const INK = 128;

/** Turns the picture clockwise by `quarters` quarter turns (0 to 3). */
export function turn(img: GrayImage, quarters: number): GrayImage {
  const k = ((quarters % 4) + 4) % 4;
  if (k === 0) return { width: img.width, height: img.height, pixels: img.pixels.slice() };
  const { width: w, height: h } = img;
  const [nw, nh] = k === 2 ? [w, h] : [h, w];
  const out = new Uint8Array(nw * nh);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const [nx, ny] = k === 1 ? [h - 1 - y, x] : k === 2 ? [w - 1 - x, h - 1 - y] : [y, w - 1 - x];
    out[ny * nw + nx] = img.pixels[y * w + x];
  }
  return { width: nw, height: nh, pixels: out };
}

/** Rotates the picture about its centre by `deg` degrees (the corners are filled with white). A point (x, y) goes to R(deg)(p - c) + c. */
export function rotate(img: GrayImage, deg: number): GrayImage {
  const { width: w, height: h } = img;
  const out = new Uint8Array(w * h).fill(255);
  const t = (deg * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t), cx = (w - 1) / 2, cy = (h - 1) / 2;
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const dx = x - cx, dy = y - cy;
    const sx = Math.round(cos * dx + sin * dy + cx), sy = Math.round(-sin * dx + cos * dy + cy);
    if (sx >= 0 && sy >= 0 && sx < w && sy < h) out[y * w + x] = img.pixels[sy * w + sx];
  }
  return { width: w, height: h, pixels: out };
}

/** The angle (degrees) by which the picture should be rotated to make its lines horizontal; 0 for a page that is straight or has no ink. */
export function skewOf(img: GrayImage): number {
  const { width: w, height: h, pixels } = img;
  const pts: number[] = [];
  const stride = Math.max(1, Math.ceil(pixels.length / MAX_SAMPLE));
  for (let i = 0; i < pixels.length; i += stride) if (pixels[i] < INK) pts.push(i % w, Math.floor(i / w));
  if (pts.length < 40) return 0;
  const cx = (w - 1) / 2, cy = (h - 1) / 2;
  const score = (a: number): number => {
    const t = (a * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t);
    const bins = new Map<number, number>();
    for (let i = 0; i < pts.length; i += 2) { const y = Math.round(sin * (pts[i] - cx) + cos * (pts[i + 1] - cy)); bins.set(y, (bins.get(y) ?? 0) + 1); }
    let s = 0;
    for (const n of bins.values()) s += n * n;
    return s;
  };
  let best = 0, top = score(0);
  const look = (from: number, to: number, step: number): void => { for (let a = from; a <= to + 1e-9; a += step) { const s = score(a); if (s > top * 1.0005) { top = s; best = a; } } };
  look(-8, 8, 0.25);
  const c = best;
  look(c - 0.25, c + 0.25, 0.05);
  return Math.round(best * 100) / 100;
}

/** The grey level most of the paper has: the most common level among the light pixels. */
function lightest(img: GrayImage): number {
  const hist = new Array<number>(256).fill(0);
  for (const v of img.pixels) if (v >= INK) hist[v] += 1;
  return hist.reduce((best, n, v) => (n > hist[best] ? v : best), 255);
}

/** Removes ink specks: groups of at most `most` touching dark pixels become paper. Returns the new picture and how many pixels changed. */
export function despeckle(img: GrayImage, most = 3): { image: GrayImage; changed: number } {
  const { width: w, height: h } = img;
  const out = img.pixels.slice();
  const paper = lightest(img);
  const seen = new Uint8Array(w * h);
  let changed = 0;
  for (let start = 0; start < w * h; start += 1) {
    if (seen[start] || img.pixels[start] >= INK) continue;
    const group = [start];
    seen[start] = 1;
    for (let i = 0; i < group.length; i += 1) {
      const p = group[i], x = p % w, y = (p - x) / w;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1]) if (q >= 0 && !seen[q] && img.pixels[q] < INK) { seen[q] = 1; group.push(q); }
    }
    if (group.length <= most) { for (const p of group) out[p] = paper; changed += group.length; }
  }
  return { image: { width: w, height: h, pixels: out }, changed };
}

/** Stretches the grey levels so that the darkest becomes 0 and the lightest 255; null when the picture already uses the whole range or is flat. */
export function stretch(img: GrayImage): GrayImage | null {
  let lo = 255, hi = 0;
  for (const v of img.pixels) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (hi <= lo || (lo === 0 && hi === 255)) return null;
  const out = new Uint8Array(img.pixels.length);
  for (let i = 0; i < out.length; i += 1) out[i] = Math.round(((img.pixels[i] - lo) * 255) / (hi - lo));
  return { width: img.width, height: img.height, pixels: out };
}

/** Makes the picture black and white at the level that best separates ink from paper (Otsu); null when it already is. */
export function binarise(img: GrayImage): GrayImage | null {
  const hist = new Array<number>(256).fill(0);
  for (const v of img.pixels) hist[v] += 1;
  if (hist[0] + hist[255] === img.pixels.length) return null;
  const total = img.pixels.length;
  let sum = 0;
  for (let i = 0; i < 256; i += 1) sum += i * hist[i];
  let wb = 0, sb = 0, best = 0, level = 128;
  for (let t = 0; t < 256; t += 1) {
    wb += hist[t];
    if (!wb) continue;
    const wf = total - wb;
    if (!wf) break;
    sb += t * hist[t];
    const between = wb * wf * (sb / wb - (sum - sb) / wf) ** 2;
    if (between > best) { best = between; level = t; }
  }
  const out = new Uint8Array(total);
  for (let i = 0; i < total; i += 1) out[i] = img.pixels[i] <= level ? 0 : 255;
  return { width: img.width, height: img.height, pixels: out };
}
