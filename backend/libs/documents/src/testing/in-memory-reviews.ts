/**
 * @file    in-memory-reviews.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * A store of reviews held in memory for the unit tests. In plain words: same rules as the database store (one review per document, a change only at the revision read, one event per change), no database needed.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-24
 *
 * @story    US-REV01-002
 * @ac       AC-REV-05
 * @contract none
 * @subtask  ST-REV01-002-BE-03
 */


import { randomUUID } from 'node:crypto';
import type { NewReview, ReviewChange, ReviewEventRow, ReviewRow, ReviewsRepository } from '../repositories/document-reviews';

export class InMemoryReviews implements ReviewsRepository {
  readonly store = new Map<string, ReviewRow>();
  readonly events: ReviewEventRow[] = [];

  async find(tenantId: string, documentId: string): Promise<ReviewRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? r : undefined;
  }

  async open(n: NewReview): Promise<{ row: ReviewRow; created: boolean }> {
    const had = this.store.get(n.id);
    if (had) return { row: had, created: false };
    const row: ReviewRow = { ...n, status: 'open', revision: 1, claimedBy: null, claimedAt: null, assignedTo: null, createdAt: new Date(), updatedAt: new Date() };
    this.store.set(n.id, row);
    return { row, created: true };
  }

  async change(c: ReviewChange): Promise<ReviewRow | undefined> {
    const r = this.store.get(c.reviewId);
    if (!r || r.tenantId !== c.tenantId || r.revision !== c.expectedRevision) return undefined;
    const next: ReviewRow = { ...r, nodes: c.nodes, summary: c.summary, status: c.status, claimedBy: c.claimedBy, claimedAt: c.claimedAt, revision: r.revision + 1, updatedAt: new Date() };
    this.store.set(c.reviewId, next);
    this.events.push({ id: randomUUID(), tenantId: c.tenantId, reviewId: c.reviewId, seq: next.revision, actorId: c.event.actorId, kind: c.event.kind, nodeId: c.event.nodeId, before: c.event.before, after: c.event.after, undoOf: c.event.undoOf ?? null, at: new Date() });
    return next;
  }
}
