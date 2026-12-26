/**
 * @file    database.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The only code that touches PostgreSQL for feedback types. In plain words: this reads and saves the types of a tenant and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-types/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-003
 * @ac       AC-FBK-06, AC-FBK-07, AC-FBK-08, AC-FBK-09, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-08, API-FBK-09, API-FBK-10
 * @subtask  ST-FBK01-003-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { UUID } from '../../problem';
import type { FeedbackTypeRow, FeedbackTypesRepository } from './contract';

type Data = { id: string; tenantId: string; key: string; label: string; labels: unknown; retired: boolean; sort: number; createdBy: string | null; createdAt: Date; updatedAt: Date };
const rowOf = (r: Data): FeedbackTypeRow => ({ ...r, labels: (r.labels ?? {}) as Record<string, string> });
const dataOf = (r: FeedbackTypeRow) => ({ id: r.id, tenantId: r.tenantId, key: r.key, label: r.label, labels: r.labels, retired: r.retired, sort: r.sort, createdBy: r.createdBy, createdAt: r.createdAt, updatedAt: r.updatedAt });

export class PrismaFeedbackTypesRepository implements FeedbackTypesRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(tenantId: string): Promise<FeedbackTypeRow[]> {
    return (await this.db.feedbackType.findMany({ where: { tenantId }, orderBy: [{ sort: 'asc' }, { key: 'asc' }] })).map(rowOf);
  }

  async find(tenantId: string, id: string): Promise<FeedbackTypeRow | undefined> {
    if (!UUID.test(id)) return undefined;
    const r = await this.db.feedbackType.findFirst({ where: { id, tenantId } });
    return r ? rowOf(r) : undefined;
  }

  async findByKey(tenantId: string, key: string): Promise<FeedbackTypeRow | undefined> {
    const r = await this.db.feedbackType.findFirst({ where: { tenantId, key } });
    return r ? rowOf(r) : undefined;
  }

  async seed(rows: FeedbackTypeRow[]): Promise<void> {
    await this.db.feedbackType.createMany({ data: rows.map(dataOf), skipDuplicates: true });
  }

  async insert(row: FeedbackTypeRow): Promise<boolean> {
    const made = await this.db.feedbackType.createMany({ data: [dataOf(row)], skipDuplicates: true });
    return made.count === 1;
  }

  async update(row: FeedbackTypeRow): Promise<FeedbackTypeRow> {
    const r = await this.db.feedbackType.update({ where: { id: row.id }, data: { label: row.label, labels: row.labels, retired: row.retired, updatedAt: row.updatedAt } });
    return rowOf(r);
  }
}
