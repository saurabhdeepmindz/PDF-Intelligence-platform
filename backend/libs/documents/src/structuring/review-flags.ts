/**
 * @file    review-flags.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Confidence and ambiguity flags. In plain words: every node of the structure has a confidence score. Whatever is unclear (a heading under the tenant's score, content the layout is unsure of, a gap or repeat in the numbering, a structure that failed its checks) is flagged with what is unclear and its page and place. When many nodes are flagged, or the checks failed, the document is marked for human review.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/libs/documents/src/structuring/review-flags.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-STR01-008
 * @ac       AC-STR-29, AC-STR-30, AC-STR-31, AC-STR-32
 * @contract API-CNT-06
 * @subtask  ST-STR01-008-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { CanonicalDocument } from './canonical-output';
import type { Validation } from './output-validation';

export type FlagKind = 'heading' | 'content' | 'numbering' | 'validation';
export interface Flag { flagId: string; kind: FlagKind; nodeId: string | null; what: string; page: number | null; bbox: BoundingBox | null; confidence: number | null }
export interface Review { required: boolean; reason: string | null; threshold: number; nodeCount: number; flagCount: number; truncated: boolean; flags: Flag[] }

/** More than this share of the nodes flagged (and at least 3 flags) sends the document to review (Suggested). */
export const MANY_SHARE = 0.25;
export const MANY_FLAGS = 3;
export const MAX_FLAGS = 500;

/** The flags of a structure and the decision on human review. `threshold` is the tenant's score (0 to 1) below which a node is flagged. */
export function reviewOf(d: CanonicalDocument, validation: Validation, threshold: number): Review {
  const flags: Flag[] = [];
  const add = (f: Omit<Flag, 'flagId'>): void => { flags.push({ flagId: `f${flags.length + 1}`, ...f }); };
  const where = new Map<string, { page: number; bbox: BoundingBox }>();
  for (const s of d.sections) if (s.heading) where.set(s.heading.blockId, { page: s.heading.page, bbox: s.heading.bbox });
  let nodes = 0;
  for (const s of d.sections) {
    if (s.heading) {
      nodes += 1;
      if (s.heading.confidence < threshold) add({ kind: 'heading', nodeId: s.sectionId, what: `it is unclear whether "${s.heading.text.slice(0, 60)}" is a heading of level ${s.level} (confidence ${s.heading.confidence}, below ${threshold})`, page: s.heading.page, bbox: s.heading.bbox, confidence: s.heading.confidence });
    }
    for (const b of s.blocks) {
      nodes += 1;
      if (b.needsReview) add({ kind: 'content', nodeId: b.blockId, what: `it is unclear that this ${b.type} belongs in section ${s.sectionId}: ${b.reason ?? 'marked for review'}`, page: b.page, bbox: b.bbox, confidence: b.confidence });
    }
  }
  const content = flags.length;
  for (const o of d.observations) { const w = where.get(o.headingId); add({ kind: 'numbering', nodeId: o.headingId, what: `the numbering is ${o.kind === 'gap' ? 'not continuous' : o.kind === 'repeat' ? 'repeated' : 'out of order'}: ${o.message} (expected ${o.expected})`, page: w?.page ?? null, bbox: w?.bbox ?? null, confidence: null }); }
  if (validation.status === 'needs_review') add({ kind: 'validation', nodeId: null, what: validation.reason ?? 'the structure failed its checks', page: null, bbox: null, confidence: null });
  const many = content >= MANY_FLAGS && nodes > 0 && content / nodes > MANY_SHARE;
  const required = validation.status === 'needs_review' || many;
  const reason = validation.status === 'needs_review' ? validation.reason : many ? `${content} of ${nodes} nodes are flagged as unclear (more than ${Math.round(MANY_SHARE * 100)} percent)` : null;
  return { required, reason, threshold, nodeCount: nodes, flagCount: flags.length, truncated: flags.length > MAX_FLAGS, flags: flags.slice(0, MAX_FLAGS) };
}
