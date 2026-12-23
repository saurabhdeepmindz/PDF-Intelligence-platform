/**
 * @file    visual.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Prepares the visual comparison. In plain words: lists, page by page, the regions of the two versions that differ (added, deleted or changed), each with its page and its box in points and as a share of the page so that a viewer can draw it on a picture of any size, and says how the side-by-side view and the overlay view are drawn and where the page pictures come from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/libs/documents/src/compare/visual.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-CMP01-005
 * @ac       AC-CMP-18, AC-CMP-19, AC-CMP-20, AC-CMP-21
 * @contract API-DOC-32, API-DOC-33
 * @subtask  ST-CMP01-005-BE-01
 */


import { POSITION_ORIGIN, POSITION_UNIT } from '../extraction/content-model';
import type { BoundingBox } from '../extraction/content-model';
import type { Change } from './compare-units';

export interface PageSize { width: number; height: number }
export interface Region { id: number; changeId: number; side: 'from' | 'to'; kind: Change['kind']; page: number; bbox: BoundingBox; relative: BoundingBox | null; similarity: number | null }
export interface VisualPage { page: number; from: PageSize | null; to: PageSize | null; aligned: boolean; regions: Region[] }
export interface Visual {
  unit: string; origin: string; regionCount: number; pagesWithDifferences: number; pages: VisualPage[];
  /** Whether the picture of a version can be had through the route of the page pictures (it serves the current version of the document). */
  imagesFrom: boolean; imagesTo: boolean;
}

const clamp = (n: number): number => Math.round(Math.min(1, Math.max(0, n)) * 10000) / 10000;
/** The box as a share of the page: x and width of the page width, y and height of the page height, from the top left. */
function relativeOf(b: BoundingBox, s: PageSize | null): BoundingBox | null {
  if (!s || s.width <= 0 || s.height <= 0) return null;
  return { x: clamp(b.x / s.width), y: clamp(b.y / s.height), width: clamp(b.width / s.width), height: clamp(b.height / s.height) };
}

/**
 * The regions that differ, page by page. Page N of the earlier version stands beside page N of the new version. A deleted block is a region of the earlier version, an added block a region of the new version, and a changed block is both (same change_id). The overlay view draws both sides on the picture of the new version, which is right only when the two pages have the same size (`aligned`).
 */
export function visualOf(changes: readonly Change[], sizesFrom: readonly PageSize[], sizesTo: readonly PageSize[], imagesFrom: boolean, imagesTo: boolean): Visual {
  const byPage = new Map<number, Region[]>();
  let id = 0;
  const put = (changeId: number, side: Region['side'], c: Change, p: NonNullable<Change['from']>): void => {
    const sizes = side === 'from' ? sizesFrom : sizesTo;
    const r: Region = { id: ++id, changeId, side, kind: c.kind, page: p.page, bbox: { ...p.bbox }, relative: relativeOf(p.bbox, sizes[p.page - 1] ?? null), similarity: c.similarity };
    byPage.set(p.page, [...(byPage.get(p.page) ?? []), r]);
  };
  changes.forEach((c, i) => {
    if (c.from) put(i, 'from', c, c.from);
    if (c.to) put(i, 'to', c, c.to);
  });
  const pages: VisualPage[] = [...byPage.keys()].sort((a, b) => a - b).map((page) => {
    const from = sizesFrom[page - 1] ?? null;
    const to = sizesTo[page - 1] ?? null;
    return { page, from, to, aligned: !!from && !!to && Math.abs(from.width - to.width) < 0.5 && Math.abs(from.height - to.height) < 0.5, regions: byPage.get(page)! };
  });
  return { unit: POSITION_UNIT, origin: POSITION_ORIGIN, regionCount: id, pagesWithDifferences: pages.length, pages, imagesFrom, imagesTo };
}
