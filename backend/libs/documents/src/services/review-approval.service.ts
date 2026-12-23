/**
 * @file    review-approval.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Approves a review or sends it back. In plain words: the approvers give their approval one level after the other, each level by a different person; when the last level is given the review is approved and the document can be published; a return needs a reason and starts the rounds again.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-approval.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-005
 * @ac       AC-REV-21, AC-REV-22, AC-REV-23, AC-REV-24, AC-REV-25, AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-04
 * @contract API-REV-07, API-REV-08
 * @subtask  ST-REV01-005-BE-02
 */



import type { AuditPort, Caller } from '@pdf/tenancy';
import type { ReviewApprovalRow, ReviewRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import { approvalRequest } from '../review/approval-request';
import { heldByAnother, ownReview } from './review-access';

export interface ApprovalAnswer { row: ReviewRow; requiredLevels: number; approvals: ReviewApprovalRow[] }

/**
 * ReviewApprovalService
 * Holds the business rules of the story.
 * In plain words: an approver of the caller's own tenant approves the review at the next level (as many levels as the tenant set, each by another person) or sends it back with a reason; nothing is saved when the review changed meanwhile.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-005; contracts API-REV-07, API-REV-08
 * @story    US-REV01-005
 * @contract API-REV-07, API-REV-08
 * @ac       AC-REV-21, AC-REV-22, AC-REV-23, AC-REV-24, AC-REV-25
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 * @owasp   A09 AC-SEC-REV-04
 */
export class ReviewApprovalService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly reviews: ReviewsRepository,
    private readonly settings: { of(tenantId: string): Promise<{ approvalLevels: number }> },
    private readonly audit: AuditPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** @contract API-REV-07 @ac AC-REV-21, AC-REV-22, AC-REV-24, AC-REV-25 */
  approve(caller: Caller, params: unknown, input: unknown): Promise<ApprovalAnswer> { return this.decide(caller, params, input, 'approve'); }

  /** @contract API-REV-08 @ac AC-REV-23 */
  sendBack(caller: Caller, params: unknown, input: unknown): Promise<ApprovalAnswer> { return this.decide(caller, params, input, 'return'); }

  private async decide(caller: Caller, params: unknown, input: unknown, kind: 'approve' | 'return'): Promise<ApprovalAnswer> {
    const row = await ownReview({ documents: this.documents, reviews: this.reviews, audit: this.audit }, caller, params);
    const q = approvalRequest(input, kind);
    if (Array.isArray(q)) throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    if (row.status === 'approved') throw new Error('REVIEW_CLOSED');
    const now = this.now();
    if (heldByAnother(row, caller, now)) throw Object.assign(new Error('REVIEW_CLAIMED'), { hint: `It is being edited by ${row.claimedBy}.` });
    if (row.revision !== q.baseRevision) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: `The review is now at revision ${row.revision}; read it again.` });
    const required = Math.max(1, (await this.settings.of(caller.tenantId)).approvalLevels);
    const level = row.approvalLevel + 1;
    const before = { status: row.status, approval_level: row.approvalLevel };
    if (kind === 'approve') {
      const approved = (await this.reviews.approvals(caller.tenantId, row.id)).filter((a) => a.decision === 'approved');
      const given = row.approvalLevel > 0 ? approved.slice(-row.approvalLevel) : [];   // the approvals of this round are the last ones, one for each level given
      if (given.some((a) => a.actorId === caller.userId)) throw Object.assign(new Error('APPROVER_REPEATED'), { hint: `Level ${level} of ${required} needs a different approver.` });
      const last = level >= required;
      const saved = await this.reviews.change({
        tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes: row.nodes, summary: row.summary, status: last ? 'approved' : 'in_progress',
        claimedBy: null, claimedAt: null, approvalLevel: level, approval: { level, decision: 'approved', actorId: caller.userId, reason: q.note },
        event: { actorId: caller.userId, kind: 'approve', nodeId: null, before, after: { status: last ? 'approved' : 'in_progress', approval_level: level } },
      });
      if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
      await this.audit.write({ actorId: caller.userId, action: 'review.approved', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { level, required_levels: required, final: last, revision: saved.revision } });
      return { row: saved, requiredLevels: required, approvals: await this.reviews.approvals(caller.tenantId, row.id) };
    }
    const saved = await this.reviews.change({
      tenantId: caller.tenantId, reviewId: row.id, expectedRevision: row.revision, nodes: row.nodes, summary: row.summary, status: 'returned',
      claimedBy: null, claimedAt: null, approvalLevel: 0, approval: { level, decision: 'returned', actorId: caller.userId, reason: q.note },
      event: { actorId: caller.userId, kind: 'return', nodeId: null, before, after: { status: 'returned', approval_level: 0 } },
    });
    if (!saved) throw Object.assign(new Error('REVIEW_CHANGED'), { hint: 'The review was changed by someone else; read it again.' });
    await this.audit.write({ actorId: caller.userId, action: 'review.returned', tenantId: caller.tenantId, result: 'success', targetId: row.id, detail: { level, reason_length: (q.note ?? '').length, revision: saved.revision } });
    return { row: saved, requiredLevels: required, approvals: await this.reviews.approvals(caller.tenantId, row.id) };
  }
}
