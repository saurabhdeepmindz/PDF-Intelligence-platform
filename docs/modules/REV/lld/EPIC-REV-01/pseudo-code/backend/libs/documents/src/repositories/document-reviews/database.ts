/**
 * @file    database.ts
 * @module  EPIC-REV-01 Human review and editing
 *
 * @description
 * Keeps the reviews in PostgreSQL. In plain words: the only code that reads and writes the reviews table, always for one tenant.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-23
 *
 * @lld           LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @lld-file      docs/modules/REV/lld/EPIC-REV-01/LLD-EPIC-REV-01-review-and-editing-v0.1.md
 * @pseudo-source docs/modules/REV/lld/EPIC-REV-01/pseudo-code/backend/libs/documents/src/repositories/document-reviews/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-REV01-001
 * @ac       AC-REV-01
 * @contract API-REV-02
 * @subtask  ST-REV01-001-BE-03
 */


import type { Prisma, PrismaClient } from '@pdf/db';
import type { ReviewRow, ReviewsRepository, NewReview, ReviewChange, QueueFilter, QueueItemRow, ReviewStatus, ReviewApprovalRow, ReviewEventRow, ReviewCorrectionRow } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = Omit<ReviewRow, 'nodes' | 'summary' | 'status'> & { nodes: unknown; summary: unknown; status: string };
const rowOf = (r: Data): ReviewRow => ({ ...r, status: r.status as ReviewRow['status'], nodes: r.nodes as ReviewRow['nodes'], summary: r.summary as ReviewRow['summary'] });

const eventOf = (r: { id: string; tenantId: string; reviewId: string; seq: number; actorId: string; kind: string; nodeId: string | null; before: unknown; after: unknown; undoOf: number | null; at: Date }): ReviewEventRow => ({ ...r, kind: r.kind as ReviewEventRow['kind'], before: r.before as Record<string, unknown>, after: r.after as Record<string, unknown> });

export class PrismaReviewsRepository implements ReviewsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<ReviewRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentReview.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async queue(tenantId: string, f: QueueFilter): Promise<QueueItemRow[]> {
    const where: Prisma.DocumentReviewWhereInput = { tenantId };
    if (f.status) where.status = f.status;
    if (f.maxConfidence !== undefined) where.summary = { path: ['minConfidence'], lte: f.maxConfidence };
    if (f.after) where.OR = [{ createdAt: { gt: f.after.at } }, { createdAt: f.after.at, id: { gt: f.after.id } }];
    const rows = await this.db.documentReview.findMany({ where, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: f.limit, select: { id: true, tenantId: true, documentId: true, version: true, structureVersion: true, status: true, revision: true, summary: true, openedBy: true, claimedBy: true, claimedAt: true, assignedTo: true, approvalLevel: true, createdAt: true, updatedAt: true } });
    return rows.map((r) => ({ ...r, status: r.status as ReviewStatus, summary: r.summary as unknown as QueueItemRow['summary'] }));
  }

  async history(tenantId: string, reviewId: string, f: { limit: number; before?: number }): Promise<ReviewEventRow[]> {
    if (!UUID.test(reviewId)) return [];
    const rows = await this.db.reviewEvent.findMany({ where: { tenantId, reviewId, ...(f.before !== undefined ? { seq: { lt: f.before } } : {}) }, orderBy: { seq: 'desc' }, take: f.limit });
    return rows.map(eventOf);
  }

  async eventAt(tenantId: string, reviewId: string, seq: number): Promise<ReviewEventRow | undefined> {
    if (!UUID.test(reviewId)) return undefined;
    const r = await this.db.reviewEvent.findFirst({ where: { tenantId, reviewId, seq } });
    return r ? eventOf(r) : undefined;
  }

  async undone(tenantId: string, reviewId: string): Promise<number[]> {
    if (!UUID.test(reviewId)) return [];
    const rows = await this.db.reviewEvent.findMany({ where: { tenantId, reviewId, undoOf: { not: null } }, select: { undoOf: true } });
    return rows.map((r) => r.undoOf as number);
  }

  async corrections(tenantId: string, reviewId: string): Promise<ReviewCorrectionRow[]> {
    if (!UUID.test(reviewId)) return [];
    const rows = await this.db.reviewCorrection.findMany({ where: { tenantId, reviewId }, orderBy: [{ extractionId: 'asc' }] });
    return rows.map((r) => ({ ...r, kind: r.kind as ReviewCorrectionRow['kind'], original: r.original as Record<string, unknown>, current: r.current as Record<string, unknown> }));
  }

  async approvals(tenantId: string, reviewId: string): Promise<ReviewApprovalRow[]> {
    if (!UUID.test(reviewId)) return [];
    const rows = await this.db.reviewApproval.findMany({ where: { tenantId, reviewId }, orderBy: [{ at: 'asc' }, { id: 'asc' }] });
    return rows.map((r) => ({ ...r, decision: r.decision as ReviewApprovalRow['decision'] }));
  }

  async counts(tenantId: string): Promise<Record<ReviewStatus, number>> {
    const out: Record<ReviewStatus, number> = { open: 0, in_progress: 0, returned: 0, approved: 0 };
    for (const g of await this.db.documentReview.groupBy({ by: ['status'], where: { tenantId }, _count: { _all: true } })) if (g.status in out) out[g.status as ReviewStatus] = g._count._all;
    return out;
  }

  async open(row: NewReview): Promise<{ row: ReviewRow; created: boolean }> {
    const made = await this.db.documentReview.createMany({ data: [{ id: row.id, tenantId: row.tenantId, documentId: row.documentId, version: row.version, structureVersion: row.structureVersion, nodes: row.nodes as unknown as Prisma.InputJsonValue, summary: row.summary as unknown as Prisma.InputJsonValue, openedBy: row.openedBy }], skipDuplicates: true });
    const found = await this.find(row.tenantId, row.id);
    if (!found) throw new Error('REVIEW_NOT_STORED');
    return { row: found, created: made.count === 1 };
  }

  async change(c: ReviewChange): Promise<ReviewRow | undefined> {
    return this.db.$transaction(async (tx) => {
      const done = await tx.documentReview.updateMany({
        where: { id: c.reviewId, tenantId: c.tenantId, revision: c.expectedRevision },
        data: { nodes: c.nodes as unknown as Prisma.InputJsonValue, summary: c.summary as unknown as Prisma.InputJsonValue, status: c.status, claimedBy: c.claimedBy, claimedAt: c.claimedAt, ...(c.approvalLevel !== undefined ? { approvalLevel: c.approvalLevel } : {}), revision: { increment: 1 }, updatedAt: new Date() },
      });
      if (done.count === 0) return undefined;
      await tx.reviewEvent.create({ data: { tenantId: c.tenantId, reviewId: c.reviewId, seq: c.expectedRevision + 1, actorId: c.event.actorId, kind: c.event.kind, nodeId: c.event.nodeId, before: c.event.before as Prisma.InputJsonValue, after: c.event.after as Prisma.InputJsonValue, undoOf: c.event.undoOf ?? null } });
      if (c.approval) await tx.reviewApproval.create({ data: { tenantId: c.tenantId, reviewId: c.reviewId, level: c.approval.level, decision: c.approval.decision, actorId: c.approval.actorId, reason: c.approval.reason, revision: c.expectedRevision + 1 } });
      if (c.correction) {
        const k = c.correction;
        await tx.reviewCorrection.upsert({
          where: { reviewId_extractionId: { reviewId: c.reviewId, extractionId: k.extractionId } },
          create: { tenantId: c.tenantId, reviewId: c.reviewId, extractionId: k.extractionId, kind: k.kind, original: k.original as Prisma.InputJsonValue, current: k.current as Prisma.InputJsonValue, verifiedBy: k.verifiedBy },
          update: { current: k.current as Prisma.InputJsonValue, verifiedBy: k.verifiedBy, verifiedAt: new Date() },
        });
      }
      const r = await tx.documentReview.findFirst({ where: { id: c.reviewId, tenantId: c.tenantId } });
      return r ? rowOf(r) : undefined;
    });
  }
}
