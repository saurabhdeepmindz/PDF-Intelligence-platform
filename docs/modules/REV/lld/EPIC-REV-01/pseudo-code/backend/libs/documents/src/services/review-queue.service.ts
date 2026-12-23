/**
 * @file    review-queue.service.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Gives the queue of the reviews of a tenant. In plain words: the documents that wait for a human, filtered by status and confidence, with how many wait, are in progress and are done, and who holds each item.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/services/review-queue.service.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-004
 * @ac       AC-REV-16, AC-REV-17, AC-REV-18, AC-REV-19, AC-REV-20, AC-SEC-REV-01, AC-SEC-REV-02
 * @contract API-REV-01
 * @subtask  ST-REV01-004-BE-02
 */



import type { AuditPort, Caller } from '@pdf/tenancy';
import type { CatalogueQuery } from '../catalogue-rules';
import type { QueueItemRow, ReviewsRepository } from '../repositories/document-reviews';
import type { CataloguePage } from '../repositories/document-catalogue';
import type { DocumentRow } from '../repositories/single-file-upload';
import { encodeQueueCursor, queueRequest } from '../review/review-queue-request';
import { CLAIM_MINUTES } from './review-access';
import { REVIEW_ROLES } from './review-structure.service';
import type { ReviewView } from './review-structure.service';

/** How many documents that wait for review get their review opened by one call of the queue. */
export const OPEN_PER_CALL = 10;
export interface QueueEntry { item: QueueItemRow; title: string | null; stale: boolean; held: boolean }
export interface QueueAnswer { items: QueueEntry[]; counts: { waiting: number; in_progress: number; done: number }; threshold: number; nextCursor: string | null }
export interface QueueDeps {
  documents: { find(tenantId: string, id: string): Promise<DocumentRow | undefined> };
  catalogue: { list(tenantId: string, q: CatalogueQuery): Promise<CataloguePage> };
  opener: { getReview(caller: Caller, params: unknown): Promise<ReviewView> };
  reviews: ReviewsRepository;
  settings: { of(tenantId: string): Promise<{ flagBelowPercent: number }> };
  audit: AuditPort;
}

/**
 * ReviewQueueService
 * Holds the business rules of the story.
 * In plain words: lists the reviews of the caller's own tenant that wait for a human, and opens the review of a document that is marked "Needs Review" when it has none yet.
 *
 * @rtm      epic EPIC-REV-01; stories US-REV01-004; contracts API-REV-01
 * @story    US-REV01-004
 * @contract API-REV-01
 * @ac       AC-REV-16, AC-REV-17, AC-REV-18, AC-REV-19, AC-REV-20
 * @owasp   A01 AC-SEC-REV-01
 * @owasp   A03 AC-SEC-REV-02
 */
export class ReviewQueueService {
  constructor(private readonly d: QueueDeps, private readonly now: () => Date = () => new Date()) {}

  /** @contract API-REV-01 @ac AC-REV-16, AC-REV-17, AC-REV-18, AC-REV-19, AC-REV-20 */
  async queue(caller: Caller, query: unknown): Promise<QueueAnswer> {
    if (!REVIEW_ROLES.has(caller.role)) throw new Error('FORBIDDEN');
    const q = queueRequest(query);
    if (Array.isArray(q)) {
      await this.d.audit.write({ actorId: caller.userId, action: 'document.refused', tenantId: caller.tenantId, result: 'refused', detail: { code: 'VALIDATION_FAILED', operation: 'review_queue' } });
      throw Object.assign(new Error('VALIDATION_FAILED'), { fields: q });
    }
    if (!q.cursor && (!q.status || q.status === 'open')) await this.openWaiting(caller);
    const rows = await this.d.reviews.queue(caller.tenantId, { status: q.status, maxConfidence: q.maxConfidence, limit: q.limit + 1, after: q.cursor ? { at: q.cursor.at, id: q.cursor.id } : undefined });
    const page = rows.slice(0, q.limit);
    const last = page[page.length - 1];
    const now = this.now().getTime();
    const items = await Promise.all(page.map(async (item): Promise<QueueEntry> => {
      const doc = await this.d.documents.find(caller.tenantId, item.documentId);
      const held = !!item.claimedBy && item.claimedBy !== caller.userId && !!item.claimedAt && now - item.claimedAt.getTime() < CLAIM_MINUTES * 60000;
      return { item, title: doc?.title ?? null, stale: !!doc && doc.version !== item.version, held };
    }));
    const c = await this.d.reviews.counts(caller.tenantId);
    const threshold = (await this.d.settings.of(caller.tenantId)).flagBelowPercent / 100;
    return { items, counts: { waiting: c.open + c.returned, in_progress: c.in_progress, done: c.approved }, threshold, nextCursor: rows.length > q.limit && last ? encodeQueueCursor({ at: last.createdAt, id: last.id }) : null };
  }

  /** Opens the review of documents that wait for review and have none; a document that cannot be opened is left for the next call. */
  private async openWaiting(caller: Caller): Promise<void> {
    const waiting = await this.d.catalogue.list(caller.tenantId, { limit: 25, status: 'Needs Review', sort: 'created_at' });
    let opened = 0;
    for (const doc of waiting.items) {
      if (opened >= OPEN_PER_CALL) break;
      if (doc.tenantId !== caller.tenantId || await this.d.reviews.find(caller.tenantId, doc.id)) continue;
      try { await this.d.opener.getReview(caller, { review_id: doc.id }); opened += 1; } catch { /* left for the next call */ }
    }
  }
}
