/**
 * @file    review-history.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Gives the change history of a review. In plain words: every change made during the review, newest first, with who made it, what it was (the values before and after) and when, and whether it was undone; read only.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-history.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-006
 * @ac       AC-REV-26, AC-REV-28, AC-REV-29, AC-SEC-REV-01, AC-SEC-REV-02
 * @contract API-REV-06, API-REV-04
 * @subtask  ST-REV01-006-BE-02
 */



import type { AuditPort, Caller } from '@pdf/tenancy';
import type { ReviewEventRow, ReviewsRepository } from '../repositories/document-reviews';
import type { DocumentRow } from '../repositories/single-file-upload';
import { encodeHistoryCursor, historyRequest } from '../review/history-request';
import { ownReview } from './review-access';

export interface HistoryEntry { event: ReviewEventRow; undone: boolean }
export interface HistoryAnswer { reviewId: string; items: HistoryEntry[]; nextCursor: string | null }

/**
 * ReviewHistoryService
 * Holds the business rules of the story.
 * In plain words: gives the changes made during the review of a document of the caller's own tenant, newest first. It only reads: no change of the history can be made through it.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-006; contracts API-REV-06
 * @story    US-REV01-006
 * @contract API-REV-06
 * @ac       AC-REV-26, AC-REV-28, AC-REV-29
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 */
export class ReviewHistoryService {
  constructor(
    private readonly documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> },
    private readonly reviews: ReviewsRepository,
    private readonly audit: AuditPort,
  ) {}

  /** @contract API-REV-06 @ac AC-REV-26, AC-REV-28 */
  async history(caller: Caller, params: unknown, query: unknown): Promise<HistoryAnswer> {
    const row = await ownReview({ documents: this.documents, reviews: this.reviews, audit: this.audit }, caller, params);
    const q = historyRequest(query);
    if (Array.isArray(q)) {
      await this.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'review_history' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    }
    const rows = await this.reviews.history(caller.tenantId, row.id, { limit: q.limit + 1, before: q.before });
    const page = rows.slice(0, q.limit);
    const undone = new Set(await this.reviews.undone(caller.tenantId, row.id));
    const last = page[page.length - 1];
    return { reviewId: row.id, items: page.map((event) => ({ event, undone: undone.has(event.seq) })), nextCursor: rows.length > q.limit && last ? encodeHistoryCursor(last.seq) : null };
  }
}
