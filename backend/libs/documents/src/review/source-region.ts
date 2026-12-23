/**
 * @file    source-region.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The rule for the source of a section. In plain words: a section points to a place on a page only when that place is a real one (a page of the file and a box on it); otherwise it points nowhere and says why. Nothing is guessed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/source-region.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-007
 * @ac       AC-REV-30, AC-REV-32
 * @contract API-REV-02
 * @subtask  ST-REV01-007-BE-02
 */



import type { NodeSource, ReviewNode } from './draft';

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/** The region when it is a real one: a whole page number inside the file, and a box with a place on the page and a size above zero. Anything else is nothing, so that no section points to a wrong place. */
export function verifiedSource(region: { page: number; bbox: { x: number; y: number; width: number; height: number } } | null | undefined, pageCount: number): NodeSource | null {
  if (!region) return null;
  const { page, bbox } = region;
  if (!Number.isInteger(page) || page < 1 || page > pageCount) return null;
  if (!bbox || !finite(bbox.x) || !finite(bbox.y) || !finite(bbox.width) || !finite(bbox.height) || bbox.x < 0 || bbox.y < 0 || bbox.width <= 0 || bbox.height <= 0) return null;
  return { page, bbox: { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height } };
}

/** Why a section has (or has not) a source: found on a page; added by a reviewer so there is none; or none found. */
export function sourceStatus(n: Pick<ReviewNode, 'source' | 'added'>): 'found' | 'added' | 'none' {
  return n.source ? 'found' : n.added ? 'added' : 'none';
}
