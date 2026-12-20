/**
 * @file    reading-order.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * The reading order of a page with columns. In plain words: finds the empty strips (gutters) between columns, then reads the page in bands: a block that spans the page ends a band, and inside a band each column is read from the top down, the left column first.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/libs/documents/src/extraction/reading-order.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-EXT01-002
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 * @contract API-CNT-02
 * @subtask  ST-EXT01-002-BE-02
 */


import type { BoundingBox } from './content-model';

interface Boxed { bbox: BoundingBox }
export interface InOrder<T> { block: T; column: number }

/** A block wider than this share of the text width spans the columns. */
const SPANS = 0.55;
const MIN_PER_SIDE = 3;

/** The x positions of the empty strips that have at least three narrow blocks on each side. */
function gutters(narrow: Boxed[], span: number): number[] {
  const iv = narrow.map((b) => [b.bbox.x, b.bbox.x + b.bbox.width] as const).sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const [a, b] of iv) { const last = merged[merged.length - 1]; if (last && a <= last[1]) last[1] = Math.max(last[1], b); else merged.push([a, b]); }
  const found: number[] = [];
  for (let i = 1; i < merged.length; i += 1) {
    const from = merged[i - 1][1], to = merged[i][0];
    const left = narrow.filter((b) => b.bbox.x + b.bbox.width <= from + 0.5).length, right = narrow.filter((b) => b.bbox.x >= to - 0.5).length;
    if (to - from >= Math.max(12, 0.04 * span) && left >= MIN_PER_SIDE && right >= MIN_PER_SIDE) found.push((from + to) / 2);
  }
  return found;
}

/** The blocks of a page in reading order and the number of columns found (1 when the page has none). */
export function readingOrder<T extends Boxed>(blocks: T[]): { ordered: Array<InOrder<T>>; columns: number } {
  const top = [...blocks].sort((a, b) => a.bbox.y - b.bbox.y || a.bbox.x - b.bbox.x);
  const single = { ordered: top.map((block) => ({ block, column: 1 })), columns: 1 };
  if (top.length < 2 * MIN_PER_SIDE) return single;
  const minX = Math.min(...top.map((b) => b.bbox.x)), span = Math.max(...top.map((b) => b.bbox.x + b.bbox.width)) - minX;
  const wide = (b: Boxed): boolean => b.bbox.width > SPANS * span;
  const cuts = span > 0 ? gutters(top.filter((b) => !wide(b)), span) : [];
  if (!cuts.length) return single;
  const columnOf = (b: Boxed): number => 1 + cuts.filter((g) => b.bbox.x + b.bbox.width / 2 > g).length;
  const ordered: Array<InOrder<T>> = [];
  let band: T[] = [];
  const flush = (): void => {
    for (let c = 1; c <= cuts.length + 1; c += 1) for (const block of band.filter((b) => columnOf(b) === c)) ordered.push({ block, column: c });
    band = [];
  };
  for (const b of top) { if (wide(b)) { flush(); ordered.push({ block: b, column: 0 }); } else band.push(b); }
  flush();
  return { ordered, columns: cuts.length + 1 };
}
