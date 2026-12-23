/**
 * @file    draft.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The working draft of a review. In plain words: turns the structure the platform found (sections with number, title, text, page and place) into the list of nodes a reviewer edits, keeps the machine output of each node beside it, and counts what is flagged.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/review/draft.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-02
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-02
 */


import type { BoundingBox } from '../extraction/content-model';
import type { CanonicalDocument } from '../structuring/canonical-output';
import { verifiedSource } from './source-region';

/** What the machine found for a node; it is kept unchanged beside the corrected value. */
export interface NodeOriginal { number: string | null; title: string | null; text: string }
export interface NodeSource { page: number; bbox: BoundingBox }
export interface ReviewNode {
  id: string; parentId: string | null; level: number; order: number;
  number: string | null; title: string | null; text: string;
  /** Where the node comes from on the page of the file; null when no region is known (nothing is guessed). */
  source: NodeSource | null;
  confidence: number; needsReview: boolean; reason: string | null;
  original: NodeOriginal; edited: boolean; removed: boolean;
  /** Set when the node was added by a reviewer (it has no machine output). */
  added?: boolean;
  /** For a removed node: the node whose removal took it away (itself, or the ancestor removed with it), or merge:<id> when it was merged. */
  removedWith?: string | null;
  /** The other source regions of a node made by a merge, so that no link to the page is lost. */
  extraSources?: NodeSource[];
}
export interface DraftSummary { nodes: number; flagged: number; minConfidence: number | null; reviewRequired: boolean; reason: string | null; threshold: number }
export const MAX_NODES = 2000;
const round = (n: number): number => Math.round(n * 1000) / 1000;

/** The nodes of the canonical document in reading order, each with its text, its source and its flags. */
export function draftOf(doc: CanonicalDocument, flagBelow: number): { nodes: ReviewNode[]; summary: DraftSummary } {
  const nodes: ReviewNode[] = doc.sections.slice(0, MAX_NODES).map((s, i) => {
    const text = s.blocks.map((b) => b.text.trim()).filter(Boolean).join('\n');
    const first = s.heading ?? s.blocks[0] ?? null;
    const blockFlag = s.blocks.find((b) => b.needsReview);
    const low = s.confidence < flagBelow;
    const number = s.number?.printed ?? null;
    return {
      id: s.sectionId, parentId: s.parentId, level: s.level, order: i + 1, number, title: s.title, text,
      source: verifiedSource(first, doc.document.pageCount),
      confidence: round(s.confidence), needsReview: low || !!blockFlag,
      reason: low ? 'the platform is not sure of this heading' : blockFlag ? (blockFlag.reason ?? 'a block of this section is doubtful') : null,
      original: { number, title: s.title, text }, edited: false, removed: false,
    };
  });
  const flagged = nodes.filter((n) => n.needsReview).length;
  const conf = nodes.map((n) => n.confidence);
  return { nodes, summary: { nodes: nodes.length, flagged, minConfidence: conf.length ? Math.min(...conf) : null, reviewRequired: flagged > 0, reason: flagged > 0 ? `${flagged} of ${nodes.length} sections are doubtful` : null, threshold: flagBelow } };
}
