/**
 * @file    marked-text.ts
 * @module  EPIC-RCH-01 Tables, images and forms
 *
 * @description
 * Marked text. In plain words: finds the text a highlight, underline or strike-out marks, as the text blocks of the page that lie under its marked areas; the platform gives whole blocks, so the answer says which blocks it took.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-22
 *
 * @lld           LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @lld-file      docs/modules/RCH/lld/EPIC-RCH-01/LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md
 * @pseudo-source docs/modules/RCH/lld/EPIC-RCH-01/pseudo-code/backend/libs/documents/src/annotations/marked-text.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-RCH01-007
 * @ac       AC-RCH-27
 * @contract API-CNT-05
 * @subtask  ST-RCH01-007-BE-03
 */


import type { BoundingBox } from '../extraction/content-model';
import type { LaidPage } from '../extraction/layout-analysis.policy';
import type { FileAnnotation } from './annotation-reader';

export interface MarkedAnnotation extends FileAnnotation { markedText: string | null; markedBlockIds: string[] }
const MIN_SHARE = 0.25;

const overlap = (a: BoundingBox, b: BoundingBox): number => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));

/** Each annotation with the text under its marked areas (markup kinds only; a note or a stamp marks no text). */
export function withMarkedText(annotations: readonly FileAnnotation[], pages: readonly LaidPage[]): MarkedAnnotation[] {
  return annotations.map((a) => {
    const areas = a.category === 'markup' ? (a.quads.length ? a.quads : a.bbox ? [a.bbox] : []) : [];
    const blocks = (pages.find((p) => p.page === a.page)?.blocks ?? []).filter((b) => areas.some((q) => overlap(q, b.bbox) >= MIN_SHARE * Math.min(q.width * q.height, b.bbox.width * b.bbox.height)));
    return { ...a, markedText: blocks.length ? blocks.map((b) => b.text.replace(/\s+/g, ' ').trim()).join(' ') : null, markedBlockIds: blocks.map((b) => b.id) };
  });
}
