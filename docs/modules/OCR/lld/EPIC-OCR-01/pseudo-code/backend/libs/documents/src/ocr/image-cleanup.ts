/**
 * @file    image-cleanup.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * The clean-up before reading. In plain words: a profile names which steps run (put the page upright, straighten it, remove speckle, correct the contrast, make it black and white); the steps work on a copy, never on the original picture; the steps that changed the page are recorded; the words found on the cleaned picture are mapped back to the place they have on the original page.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/image-cleanup.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-004
 * @ac       AC-OCR-10, AC-OCR-11, AC-OCR-12, AC-OCR-13, AC-OCR-14, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-004-BE-02
 */


import type { FieldRule } from '@pdf/security';
import type { BoundingBox } from '../extraction/content-model';
import { binarise, despeckle, rotate, skewOf, stretch, turn } from './image-ops';
import type { GrayImage, OcrEnginePort, OcrWord } from './ocr-model';

/** In the order they run: the steps that work on single pixels first, then the turns (which need a picture that reads well). */
export const STEPS = ['contrast', 'binarise', 'despeckle', 'orientation', 'deskew'] as const;
export type Step = (typeof STEPS)[number];
const STEP = '(orientation|deskew|despeckle|contrast|binarise)';
/** The query of the recognition route for the clean-up profile: default (every step), none, or a list of steps. */
export const CLEANUP_QUERY: Readonly<Record<string, FieldRule>> = { cleanup: { type: 'string', min: 1, max: 80, pattern: new RegExp(`^(default|none|${STEP}(,${STEP}){0,4})$`), optional: true } };
const MIN_SKEW = 0.4;
const GOOD = 0.97;

/** The steps a request asks for, in the order they run. */
export function profileOf(query: unknown): Step[] {
  const c = ((query ?? {}) as { cleanup?: string }).cleanup ?? 'default';
  if (c === 'none') return [];
  if (c === 'default') return [...STEPS];
  const asked = new Set(c.split(','));
  return STEPS.filter((s) => asked.has(s));
}

export interface Cleaned { image: GrayImage; applied: Step[]; back: (b: BoundingBox) => BoundingBox }

/** How well an engine reads a picture: the letters it is sure of. */
async function score(img: GrayImage, engine: OcrEnginePort, languages: readonly string[]): Promise<{ total: number; mean: number }> {
  const words = await engine.recognise(img, languages);
  const letters = words.reduce((n, w) => n + w.text.replace(/\?/g, '').length, 0);
  const total = words.reduce((n, w) => n + w.confidence * w.text.replace(/\?/g, '').length, 0);
  return { total, mean: words.length ? words.reduce((n, w) => n + w.confidence, 0) / words.length : 0 };
}

/** Cleans a copy of the picture with the steps of the profile. The picture given is not changed. */
export async function cleanup(original: GrayImage, steps: readonly Step[], engine: OcrEnginePort, languages: readonly string[] = engine.languages): Promise<Cleaned> {
  let img: GrayImage = { width: original.width, height: original.height, pixels: original.pixels.slice() };
  const applied: Step[] = [];
  const undo: Array<(p: [number, number]) => [number, number]> = [];
  if (steps.includes('contrast')) { const s = stretch(img); if (s) { img = s; applied.push('contrast'); } }
  if (steps.includes('binarise')) { const b = binarise(img); if (b) { img = b; applied.push('binarise'); } }
  if (steps.includes('despeckle')) { const d = despeckle(img); if (d.changed) { img = d.image; applied.push('despeckle'); } }
  if (steps.includes('orientation')) {
    const here = await score(img, engine, languages);
    if (!(here.mean >= GOOD && here.total > 0)) {
      let best = { k: 0, total: here.total };
      for (const k of [1, 2, 3]) { const s = await score(turn(img, k), engine, languages); if (s.total > best.total * 1.05) best = { k, total: s.total }; }
      if (best.k) {
        const { width: w, height: h } = img;
        img = turn(img, best.k);
        applied.push('orientation');
        undo.push(([x, y]) => (best.k === 1 ? [y, h - 1 - x] : best.k === 2 ? [w - 1 - x, h - 1 - y] : [w - 1 - y, x]));
      }
    }
  }
  if (steps.includes('deskew')) {
    const a = skewOf(img);
    if (Math.abs(a) >= MIN_SKEW) {
      const { width: w, height: h } = img;
      const t = (a * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t), cx = (w - 1) / 2, cy = (h - 1) / 2;
      img = rotate(img, a);
      applied.push('deskew');
      undo.push(([x, y]) => [cos * (x - cx) + sin * (y - cy) + cx, -sin * (x - cx) + cos * (y - cy) + cy]);
    }
  }
  const back = (b: BoundingBox): BoundingBox => {
    if (!undo.length) return b;
    const pts = ([[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]] as Array<[number, number]>).map((p) => [...undo].reverse().reduce((q, f) => f(q), p));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
  };
  return { image: img, applied, back };
}

export const mapWords = (words: OcrWord[], c: Cleaned): OcrWord[] => words.map((w) => ({ ...w, bbox: c.back(w.bbox) }));
