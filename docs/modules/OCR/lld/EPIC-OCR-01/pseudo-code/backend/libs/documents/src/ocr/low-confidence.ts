/**
 * @file    low-confidence.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Low-confidence flagging. In plain words: a page or a word read with less confidence than the threshold is flagged for a human to look at; each flag says the page, the place, the score and the reason; the threshold is a tenant setting that a request can override; corrections made by reviewers are laid over the words and the flag shows it was corrected.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/libs/documents/src/ocr/low-confidence.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-OCR01-009
 * @ac       AC-OCR-30, AC-OCR-31, AC-OCR-32, AC-OCR-33, AC-OCR-34, AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04
 * @contract API-CNT-08
 * @subtask  ST-OCR01-009-BE-01
 */


import type { FieldRule } from '@pdf/security';
import type { BoundingBox } from '../extraction/content-model';
import type { OcrCorrection, OcrPage } from './ocr-model';

export const DEFAULT_FLAG_BELOW = 85;
const MAX_FLAGS = 500;
/** The query of the recognition route for the threshold, in percent; it replaces the tenant setting for the request. */
export const FLAG_QUERY: Readonly<Record<string, FieldRule>> = { flag_below: { type: 'string', min: 1, max: 3, pattern: /^(100|[1-9]?\d)$/, optional: true } };

/** The threshold in percent: the request's, else the tenant's, else the platform's. */
export function thresholdOf(query: unknown, tenant?: number): number {
  const q = ((query ?? {}) as { flag_below?: string }).flag_below;
  return q !== undefined ? Number(q) : tenant ?? DEFAULT_FLAG_BELOW;
}

export interface Flag { page: number; word: number | null; region: BoundingBox; score: number; reason: string; status: 'open' | 'corrected' }
export interface Review { threshold: number; flagCount: number; openCount: number; truncated: boolean; flags: Flag[]; corrections: OcrCorrection[] }
const round = (n: number): number => Math.round(n * 100) / 100;

/** Lays the corrections over the words (the last correction of a word counts; the engine's reading is kept as `original`). */
export function applyCorrections(pages: readonly OcrPage[], corrections: readonly OcrCorrection[]): OcrPage[] {
  if (!corrections.length) return [...pages];
  return pages.map((p) => {
    const mine = corrections.filter((c) => c.page === p.page);
    if (!mine.length) return p;
    return { ...p, words: p.words.map((w, i) => { const c = mine.filter((x) => x.word === i).pop(); return c ? { ...w, text: c.text, corrected: true, original: c.original } : w; }) };
  });
}

/** The pages with the corrections laid over, and the flags for review: every unreadable page, every page whose mean confidence is below the threshold, and every word below it. */
export function reviewOf(pages: readonly OcrPage[], corrections: readonly OcrCorrection[], thresholdPercent: number): { pages: OcrPage[]; review: Review } {
  const t = thresholdPercent / 100;
  const shown = applyCorrections(pages, corrections);
  const flags: Flag[] = [];
  let all = 0;
  const add = (f: Flag): void => { all += 1; if (flags.length < MAX_FLAGS) flags.push(f); };
  for (const p of shown) {
    const whole: BoundingBox = { x: 0, y: 0, width: p.width, height: p.height };
    if (p.status === 'unreadable') { add({ page: p.page, word: null, region: whole, score: 0, reason: `the page could not be read: ${p.reason ?? 'no reason given'}`, status: 'open' }); continue; }
    if (p.status !== 'recognised') continue;
    if (p.meanConfidence !== null && p.meanConfidence < t) add({ page: p.page, word: null, region: whole, score: p.meanConfidence, reason: `the mean confidence of the page (${p.meanConfidence.toFixed(2)}) is below the threshold (${t.toFixed(2)})`, status: 'open' });
    p.words.forEach((w, i) => {
      if (w.confidence >= t) return;
      add({ page: p.page, word: i, region: w.bbox, score: round(w.confidence), reason: `the word was read with confidence ${w.confidence.toFixed(2)}, below the threshold ${t.toFixed(2)}`, status: w.corrected ? 'corrected' : 'open' });
    });
  }
  return { pages: shown, review: { threshold: thresholdPercent, flagCount: all, openCount: flags.filter((f) => f.status === 'open').length, truncated: all > flags.length, flags, corrections: [...corrections] } };
}
