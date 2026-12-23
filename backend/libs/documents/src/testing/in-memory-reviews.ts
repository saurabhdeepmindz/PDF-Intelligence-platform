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
import type { ReviewCorrectionRow, ReviewApprovalRow, QueueFilter, QueueItemRow, ReviewStatus, NewReview, ReviewChange, ReviewEventRow, ReviewRow, ReviewsRepository } from '../repositories/document-reviews';

export class InMemoryReviews implements ReviewsRepository {
  readonly store = new Map<string, ReviewRow>();
  readonly events: ReviewEventRow[] = [];
  readonly decisions: ReviewApprovalRow[] = [];
  readonly fixes = new Map<string, ReviewCorrectionRow>();

  async find(tenantId: string, documentId: string): Promise<ReviewRow | undefined> {
    const r = this.store.get(documentId);
    return r && r.tenantId === tenantId ? r : undefined;
  }

  async queue(tenantId: string, f: QueueFilter): Promise<QueueItemRow[]> {
    const rows = [...this.store.values()].filter((r) => r.tenantId === tenantId && (!f.status || r.status === f.status)
      && (f.maxConfidence === undefined || (r.summary.minConfidence !== null && r.summary.minConfidence <= f.maxConfidence)))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : 1));
    const after = f.after;
    const rest = after ? rows.filter((r) => r.createdAt.getTime() > after.at.getTime() || (r.createdAt.getTime() === after.at.getTime() && r.id > after.id)) : rows;
    return rest.slice(0, f.limit).map(({ nodes: _nodes, ...item }) => item);
  }

  async counts(tenantId: string): Promise<Record<ReviewStatus, number>> {
    const out: Record<ReviewStatus, number> = { open: 0, in_progress: 0, returned: 0, approved: 0 };
    for (const r of this.store.values()) if (r.tenantId === tenantId) out[r.status] += 1;
    return out;
  }

  async open(n: NewReview): Promise<{ row: ReviewRow; created: boolean }> {
    const had = this.store.get(n.id);
    if (had) return { row: had, created: false };
    const row: ReviewRow = { ...n, status: 'open', revision: 1, claimedBy: null, claimedAt: null, assignedTo: null, approvalLevel: 0, createdAt: new Date(), updatedAt: new Date() };
    this.store.set(n.id, row);
    return { row, created: true };
  }

  async change(c: ReviewChange): Promise<ReviewRow | undefined> {
    const r = this.store.get(c.reviewId);
    if (!r || r.tenantId !== c.tenantId || r.revision !== c.expectedRevision) return undefined;
    const next: ReviewRow = { ...r, nodes: c.nodes, summary: c.summary, status: c.status, claimedBy: c.claimedBy, claimedAt: c.claimedAt, approvalLevel: c.approvalLevel ?? r.approvalLevel, revision: r.revision + 1, updatedAt: new Date() };
    this.store.set(c.reviewId, next);
    this.events.push({ id: randomUUID(), tenantId: c.tenantId, reviewId: c.reviewId, seq: next.revision, actorId: c.event.actorId, kind: c.event.kind, nodeId: c.event.nodeId, before: c.event.before, after: c.event.after, undoOf: c.event.undoOf ?? null, at: new Date() });
    if (c.approval) this.decisions.push({ id: randomUUID(), tenantId: c.tenantId, reviewId: c.reviewId, level: c.approval.level, decision: c.approval.decision, actorId: c.approval.actorId, reason: c.approval.reason, revision: next.revision, at: new Date() });
    if (c.correction) {
      const k = c.correction; const key = `${c.reviewId}/${k.extractionId}`; const had = this.fixes.get(key);
      this.fixes.set(key, { id: had?.id ?? randomUUID(), tenantId: c.tenantId, reviewId: c.reviewId, extractionId: k.extractionId, kind: k.kind, original: had?.original ?? k.original, current: k.current, verifiedBy: k.verifiedBy, verifiedAt: new Date() });
    }
    return next;
  }

  async corrections(tenantId: string, reviewId: string): Promise<ReviewCorrectionRow[]> {
    return [...this.fixes.values()].filter((f) => f.tenantId === tenantId && f.reviewId === reviewId).sort((a, b) => (a.extractionId < b.extractionId ? -1 : 1));
  }

  async history(tenantId: string, reviewId: string, f: { limit: number; before?: number }): Promise<ReviewEventRow[]> {
    return this.events.filter((e) => e.tenantId === tenantId && e.reviewId === reviewId && (f.before === undefined || e.seq < f.before)).sort((a, b) => b.seq - a.seq).slice(0, f.limit);
  }

  async eventAt(tenantId: string, reviewId: string, seq: number): Promise<ReviewEventRow | undefined> {
    return this.events.find((e) => e.tenantId === tenantId && e.reviewId === reviewId && e.seq === seq);
  }

  async undone(tenantId: string, reviewId: string): Promise<number[]> {
    return this.events.filter((e) => e.tenantId === tenantId && e.reviewId === reviewId && e.undoOf !== null).map((e) => e.undoOf as number);
  }

  async approvals(tenantId: string, reviewId: string): Promise<ReviewApprovalRow[]> {
    return this.decisions.filter((d) => d.tenantId === tenantId && d.reviewId === reviewId);
  }
}
