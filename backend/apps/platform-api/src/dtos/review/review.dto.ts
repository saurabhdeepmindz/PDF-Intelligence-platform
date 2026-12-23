/**
 * @file    review.dto.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * The shape of the review in the answers. In plain words: turns the stored review into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/apps/platform-api/src/dtos/review/review.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01, AC-REV-02
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-04
 */


import { sourceStatus } from '@pdf/documents';
import type { CorrectionAnswer, HistoryAnswer, ApprovalAnswer, QueueAnswer, ReviewView } from '@pdf/documents';

type Node = ReviewView['row']['nodes'][number];
const nodeOf = (n: Node): Record<string, unknown> => ({
  id: n.id, parent_id: n.parentId, level: n.level, order: n.order, number: n.number, title: n.title, text: n.text, page: n.source?.page ?? null,
  source: n.source ? { page: n.source.page, bbox: { ...n.source.bbox } } : null, has_source: n.source !== null, source_status: sourceStatus(n),
  confidence: n.confidence, needs_review: n.needsReview, reason: n.reason, edited: n.edited, removed: n.removed, added: n.added === true, removed_with: n.removedWith ?? null,
  extra_sources: (n.extraSources ?? []).map((s) => ({ page: s.page, bbox: { ...s.bbox } })), original: { number: n.original.number, title: n.original.title, text: n.original.text },
});

export const ReviewDto = {
  /** The answer to a correction: the corrected value (marked human-verified), the machine value kept beside it, and the new revision. */
  toCorrection(a: CorrectionAnswer): Record<string, unknown> {
    const k = a.correction;
    return { id: k.extractionId, kind: k.kind, revision: a.row.revision, status: a.row.status, changed: a.changed, human_verified: true, verified_by: k.verifiedBy, verified_at: k.verifiedAt.toISOString(), value: k.current, original: k.original, updated_at: a.row.updatedAt.toISOString() };
  },
  /** The answer of the history: each change with who, what (before and after), when and whether it was undone; newest first. */
  toHistory(a: HistoryAnswer): Record<string, unknown> {
    return { review_id: a.reviewId, items: a.items.map(({ event: e, undone }) => ({ seq: e.seq, kind: e.kind, actor_id: e.actorId, node_id: e.nodeId, before: e.before, after: e.after, undo_of: e.undoOf, undone, at: e.at.toISOString() })) };
  },
  /** The answer to an approval or a return: the status, the level reached of the levels needed, and every decision so far. */
  toApproval(a: ApprovalAnswer): Record<string, unknown> {
    const r = a.row;
    return {
      id: r.id, revision: r.revision, status: r.status, approval_level: r.approvalLevel, required_levels: a.requiredLevels, approved: r.status === 'approved', updated_at: r.updatedAt.toISOString(),
      approvals: a.approvals.map((p) => ({ level: p.level, decision: p.decision, actor_id: p.actorId, reason: p.reason, revision: p.revision, at: p.at.toISOString() })),
    };
  },
  /** The answer of the queue: the items (without their nodes), how many wait, are in progress and are done, and the confidence below which a section is flagged. */
  toQueue(a: QueueAnswer): Record<string, unknown> {
    return {
      items: a.items.map(({ item: r, title, stale, held }) => ({
        id: r.id, document_id: r.documentId, title, version: r.version, stale, status: r.status, revision: r.revision, claimed_by: r.claimedBy, assigned_to: r.assignedTo, approval_level: r.approvalLevel, held,
        summary: { nodes: r.summary.nodes, flagged: r.summary.flagged, min_confidence: r.summary.minConfidence, review_required: r.summary.reviewRequired, reason: r.summary.reason, threshold: r.summary.threshold },
        created_at: r.createdAt.toISOString(), updated_at: r.updatedAt.toISOString(),
      })),
      counts: a.counts, threshold: a.threshold,
    };
  },
  /** The answer to an operation on the tree: the new revision and the whole tree as it is now. */
  toOperation(r: ReviewView['row'], operation: string, changed: number): Record<string, unknown> {
    return { id: r.id, revision: r.revision, status: r.status, claimed_by: r.claimedBy, updated_at: r.updatedAt.toISOString(), operation, changed, summary: { nodes: r.summary.nodes, flagged: r.summary.flagged, min_confidence: r.summary.minConfidence, review_required: r.summary.reviewRequired, reason: r.summary.reason, threshold: r.summary.threshold }, nodes: r.nodes.map(nodeOf) };
  },
  /** The answer to a change of one node: the new revision and the node as it is now. */
  toEdit(r: ReviewView['row'], nodeId: string): Record<string, unknown> {
    return { id: r.id, revision: r.revision, status: r.status, claimed_by: r.claimedBy, updated_at: r.updatedAt.toISOString(), node: nodeOf(r.nodes.find((n) => n.id === nodeId) as Node) };
  },
  toReview(v: ReviewView): Record<string, unknown> {
    const r = v.row;
    return {
      id: r.id, document_id: r.documentId, title: v.title, version: r.version, structure_version: r.structureVersion, stale: v.stale,
      status: r.status, revision: r.revision, claimed_by: r.claimedBy, assigned_to: r.assignedTo, approval_level: r.approvalLevel, opened_by: r.openedBy,
      summary: { nodes: r.summary.nodes, flagged: r.summary.flagged, min_confidence: r.summary.minConfidence, review_required: r.summary.reviewRequired, reason: r.summary.reason, threshold: r.summary.threshold },
      nodes: r.nodes.map(nodeOf),
      corrections: v.corrections.map((k) => ({ extraction_id: k.extractionId, kind: k.kind, human_verified: true, verified_by: k.verifiedBy, verified_at: k.verifiedAt.toISOString() })),
      created_at: r.createdAt.toISOString(), updated_at: r.updatedAt.toISOString(),
    };
  },
};
