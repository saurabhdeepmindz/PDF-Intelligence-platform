/**
 * @file    review-node-operations.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Lets a reviewer change the tree. In plain words: adds, removes, restores, moves, merges and splits sections of the working draft, refuses the change when the review moved on since it was read or another reviewer holds it, and keeps the change and its record together.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-node-operations.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-003
 * @ac       AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-04
 * @subtask  ST-REV01-003-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import type { DraftSummary, ReviewNode } from '../review/draft';
import { nodeOperationRequest } from '../review/node-operation-request';
import { applyOperation } from '../review/node-operations';
import { undoChange } from '../review/undo';
import type { ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import { heldByAnother, ownReview } from './review-access';

/** The numbers of the summary follow the sections that are still there. */
export function summaryOf(old: DraftSummary, nodes: readonly ReviewNode[]): DraftSummary {
  const live = nodes.filter((n) => !n.removed);
  const flagged = live.filter((n) => n.needsReview).length;
  return { ...old, nodes: live.length, flagged, minConfidence: live.length ? Math.min(...live.map((n) => n.confidence)) : null, reviewRequired: flagged > 0, reason: flagged > 0 ? `${flagged} of ${live.length} sections are doubtful` : null };
}

/**
 * ReviewNodeOperationsService
 * Holds the business rules of the story.
 * In plain words: changes the tree of the review of a document of the caller's own tenant; nothing is saved when the draft changed meanwhile.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-003; contracts API-REV-04
 * @story    US-REV01-003
 * @contract API-REV-04
 * @ac       AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 * @owasp   A09 AC-SEC-REV-04
 */
export class ReviewNodeOperationsService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly reviews: ReviewsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-04 @ac AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14 */
  async operate(caller: Caller, params: unknown, input: unknown): Promise<{ row: ReviewRow; operation: string; changed: number }> {
    const row = await ownReview({ documents: this.documents, reviews: this.reviews, audit: this.audit }, caller, params);
    const q = nodeOperationRequest(input);
    if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    if (row.status === 'approved') throw new Error('REVIEW_CLOSED');
    const now = this.now();
    if (heldByAnother(row, caller, now)) throw Object.assign(new Error('REVIEW_CLAIMED'), { hint: `It is being edited by ${row.claimedBy}.` });
    if (row.revision !== q.baseRevision) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: `The review is now at revision ${row.revision}; read it again.` });
    if (q.operation === 'undo') return this.undo(caller, row, q.seq as number, now);
    const done = applyOperation(row.nodes, q);
    const was = new Map(row.nodes.map((n) => [n.id, n]));
    const now2 = new Map(done.nodes.map((n) => [n.id, n]));
    const before = Object.fromEntries(done.changed.map((id) => [id, was.get(id) ?? null]));
    const after = Object.fromEntries(done.changed.map((id) => [id, now2.get(id) ?? null]));
    const saved = await this.reviews.change({
      tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes: done.nodes, summary: summaryOf(row.summary, done.nodes), status: row.status === 'open' || row.status === 'returned' ? 'in_progress' : row.status,
      claimedBy: caller.userId, claimedAt: now, ...(row.approvalLevel > 0 ? { approvalLevel: 0 } : {}),
      event: { actorId: caller.userId, kind: 'node_operation', nodeId: done.primary || null, before: { operation: q.operation, nodes: before }, after: { operation: q.operation, nodes: after } },
    });
    if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
    await this.audit.write({ actorId: caller.userId, action: 'review.nodes_changed', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { operation: q.operation, node_id: done.primary || null, nodes_changed: done.changed.length, revision: saved.revision } });
    return { row: saved, operation: q.operation, changed: done.changed.length };
  }

  /** Puts back what one recorded change touched, and records the undo as a change of its own. */
  private async undo(caller: Caller, row: ReviewRow, seq: number, now: Date): Promise<{ row: ReviewRow; operation: string; changed: number }> {
    const ev = await this.reviews.eventAt(caller.tenantId, row.id, seq);
    if (!ev) throw new Error('EVENT_NOT_FOUND');
    if (ev.kind !== 'edit_node' && ev.kind !== 'node_operation') throw Object.assign(new Error('VALIDATION_FAILED'), { fields: [{ field: 'seq', problem: 'only an edit or a change of the tree can be undone' }] });
    if ((await this.reviews.undone(caller.tenantId, row.id)).includes(seq)) throw Object.assign(new Error('UNDO_BLOCKED'), { hint: 'This change was already undone.' });
    const u = undoChange(row.nodes, ev);
    const saved = await this.reviews.change({
      tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes: u.nodes, summary: summaryOf(row.summary, u.nodes), status: row.status === 'open' || row.status === 'returned' ? 'in_progress' : row.status,
      claimedBy: caller.userId, claimedAt: now, ...(row.approvalLevel > 0 ? { approvalLevel: 0 } : {}),
      event: { actorId: caller.userId, kind: 'undo', nodeId: ev.nodeId, before: { operation: 'undo', seq, nodes: u.before }, after: { operation: 'undo', seq, nodes: u.after }, undoOf: seq },
    });
    if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
    await this.audit.write({ actorId: caller.userId, action: 'review.change_undone', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { undo_of: seq, nodes_changed: u.changed.length, revision: saved.revision } });
    return { row: saved, operation: 'undo', changed: u.changed.length };
  }
}
