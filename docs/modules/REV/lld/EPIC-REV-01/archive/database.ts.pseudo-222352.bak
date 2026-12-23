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
import type { ReviewRow, ReviewsRepository, NewReview, ReviewChange } from './contract';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Data = Omit<ReviewRow, 'nodes' | 'summary' | 'status'> & { nodes: unknown; summary: unknown; status: string };
const rowOf = (r: Data): ReviewRow => ({ ...r, status: r.status as ReviewRow['status'], nodes: r.nodes as ReviewRow['nodes'], summary: r.summary as ReviewRow['summary'] });

export class PrismaReviewsRepository implements ReviewsRepository {
  constructor(private readonly db: PrismaClient) {}

  async find(tenantId: string, documentId: string): Promise<ReviewRow | undefined> {
    if (!UUID.test(documentId)) return undefined;
    const r = await this.db.documentReview.findFirst({ where: { id: documentId, tenantId } });
    return r ? rowOf(r) : undefined;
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
        data: { nodes: c.nodes as unknown as Prisma.InputJsonValue, summary: c.summary as unknown as Prisma.InputJsonValue, status: c.status, claimedBy: c.claimedBy, claimedAt: c.claimedAt, revision: { increment: 1 }, updatedAt: new Date() },
      });
      if (done.count === 0) return undefined;
      await tx.reviewEvent.create({ data: { tenantId: c.tenantId, reviewId: c.reviewId, seq: c.expectedRevision + 1, actorId: c.event.actorId, kind: c.event.kind, nodeId: c.event.nodeId, before: c.event.before as Prisma.InputJsonValue, after: c.event.after as Prisma.InputJsonValue, undoOf: c.event.undoOf ?? null } });
      const r = await tx.documentReview.findFirst({ where: { id: c.reviewId, tenantId: c.tenantId } });
      return r ? rowOf(r) : undefined;
    });
  }
}
