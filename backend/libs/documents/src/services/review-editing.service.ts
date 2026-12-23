/**
 * @file    review-editing.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Lets a reviewer change a node. In plain words: changes the number, title or text of one section of the working draft, keeps the machine output beside it, refuses the change when the review moved on since the reviewer read it or another reviewer holds it, and records who changed what.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-editing.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-002
 * @ac       AC-REV-05, AC-REV-06, AC-REV-07, AC-REV-09, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-03
 * @subtask  ST-REV01-002-BE-02
 */


import type { AuditPort, Caller } from '@pdf/tenancy';
import { nodeEditRequest, NODE_ID } from '../review/node-edit-request';
import type { ReviewNode } from '../review/draft';
import type { ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import { heldByAnother, ownReview } from './review-access';

/**
 * ReviewEditingService
 * Holds the business rules of the story.
 * In plain words: a reviewer edits the draft of the review of a document of the caller's own tenant; nothing is saved when the draft changed meanwhile.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-002; contracts API-REV-03
 * @story    US-REV01-002
 * @contract API-REV-03
 * @ac       AC-REV-05, AC-REV-06, AC-REV-07, AC-REV-09
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 * @owasp   A09 AC-SEC-REV-04
 */
export class ReviewEditingService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly reviews: ReviewsRepository,
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-03 @ac AC-REV-05, AC-REV-06, AC-REV-07, AC-REV-09 */
  async editNode(caller: Caller, params: unknown, input: unknown): Promise<ReviewRow> {
    const row = await ownReview({ documents: this.documents, reviews: this.reviews, audit: this.audit }, caller, params);
    const nodeId = (params as Record<string, unknown>).node_id;
    const q = nodeEditRequest(input);
    if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    if (typeof nodeId !== 'string' || !NODE_ID.test(nodeId)) throw new Error('NODE_NOT_FOUND');
    const at = row.nodes.findIndex((n) => n.id === nodeId);
    if (at < 0) throw new Error('NODE_NOT_FOUND');
    if (row.status === 'approved') throw new Error('REVIEW_CLOSED');
    const now = this.now();
    if (heldByAnother(row, caller, now)) throw Object.assign(new Error('REVIEW_CLAIMED'), { hint: `It is being edited by ${row.claimedBy}.` });
    if (row.revision !== q.baseRevision) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: `The review is now at revision ${row.revision}; read it again.` });
    const old = row.nodes[at];
    const next: ReviewNode = { ...old, ...(q.number !== undefined ? { number: q.number } : {}), ...(q.title !== undefined ? { title: q.title } : {}), ...(q.text !== undefined ? { text: q.text } : {}) };
    next.edited = next.number !== old.original.number || next.title !== old.original.title || next.text !== old.original.text;
    const keys = (['number', 'title', 'text'] as const).filter((k) => q[k] !== undefined && q[k] !== old[k]);
    if (keys.length === 0) return row;   // nothing differs: nothing is saved and no change is recorded
    const nodes = row.nodes.map((n, i) => (i === at ? next : n));
    const saved = await this.reviews.change({
      tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes, summary: row.summary, status: row.status === 'open' || row.status === 'returned' ? 'in_progress' : row.status,
      claimedBy: caller.userId, claimedAt: now, ...(row.approvalLevel > 0 ? { approvalLevel: 0 } : {}),
      event: { actorId: caller.userId, kind: 'edit_node', nodeId, before: Object.fromEntries(keys.map((k) => [k, old[k]])), after: Object.fromEntries(keys.map((k) => [k, next[k]])) },
    });
    if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
    await this.audit.write({ actorId: caller.userId, action: 'review.node_edited', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { node_id: nodeId, fields: keys, revision: saved.revision } });
    return saved;
  }
}
