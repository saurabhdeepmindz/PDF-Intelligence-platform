/**
 * @file    database.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The only code that touches PostgreSQL for feedback. In plain words: this reads and saves feedback and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-items/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { UUID } from '../../problem';
import type { FeedbackItemRow, FeedbackItemsRepository, ItemFilter, SectionCount } from './contract';

const where = (tenantId: string, f: ItemFilter) => ({
  tenantId, ...(f.documentId ? { documentId: f.documentId } : {}), ...(f.sectionId ? { sectionId: f.sectionId } : {}), ...(f.status ? { status: f.status } : {}), ...(f.type ? { typeKey: f.type } : {}),
  ...(f.authorId ? { authorId: f.authorId } : {}), ...(f.onlyAuthor ? { authorId: f.onlyAuthor } : {}), ...(f.from || f.to ? { createdAt: { ...(f.from ? { gte: f.from } : {}), ...(f.to ? { lte: f.to } : {}) } } : {}),
});

export class PrismaFeedbackItemsRepository implements FeedbackItemsRepository {
  constructor(private readonly db: PrismaClient) {}

  async insert(row: FeedbackItemRow): Promise<FeedbackItemRow> {
    return this.db.feedbackItem.create({ data: row });
  }

  async find(tenantId: string, id: string): Promise<FeedbackItemRow | undefined> {
    if (!UUID.test(id)) return undefined;
    return (await this.db.feedbackItem.findFirst({ where: { id, tenantId } })) ?? undefined;
  }

  async list(tenantId: string, filter: ItemFilter, limit: number, after?: { at: Date; id: string }): Promise<FeedbackItemRow[]> {
    const base = where(tenantId, filter);
    const page = after ? { AND: [base, { OR: [{ createdAt: { lt: after.at } }, { createdAt: after.at, id: { lt: after.id } }] }] } : base;
    return this.db.feedbackItem.findMany({ where: page, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit });
  }

  async statusesInUse(tenantId: string): Promise<string[]> {
    return (await this.db.feedbackItem.findMany({ where: { tenantId }, distinct: ['status'], select: { status: true } })).map((r) => r.status);
  }

  async setStatus(tenantId: string, id: string, status: string): Promise<FeedbackItemRow | undefined> {
    const done = await this.db.feedbackItem.updateMany({ where: { tenantId, id }, data: { status } });
    return done.count === 0 ? undefined : (await this.db.feedbackItem.findFirst({ where: { tenantId, id } })) ?? undefined;
  }

  async countBySection(tenantId: string, filter: ItemFilter): Promise<SectionCount[]> {
    const groups = await this.db.feedbackItem.groupBy({ by: ['documentId', 'sectionId'], where: where(tenantId, filter), _count: { _all: true }, orderBy: [{ documentId: 'asc' }, { sectionId: 'asc' }] });
    return groups.map((g) => ({ documentId: g.documentId, sectionId: g.sectionId, count: g._count._all }));
  }
}
