/**
 * @file    database.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The only code that touches PostgreSQL for statuses and their history. In plain words: this reads and saves them and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-statuses/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-006
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-05, API-FBK-12, API-FBK-13
 * @subtask  ST-FBK01-006-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { UUID } from '../../problem';
import type { FeedbackStatusRow, FeedbackStatusesRepository, StatusHistoryRow } from './contract';

export class PrismaFeedbackStatusesRepository implements FeedbackStatusesRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(tenantId: string): Promise<FeedbackStatusRow[]> {
    return this.db.feedbackStatus.findMany({ where: { tenantId }, orderBy: { position: 'asc' } });
  }

  async replaceAll(tenantId: string, rows: FeedbackStatusRow[]): Promise<void> {
    await this.db.$transaction([this.db.feedbackStatus.deleteMany({ where: { tenantId } }), this.db.feedbackStatus.createMany({ data: rows })]);
  }

  async addHistory(row: StatusHistoryRow): Promise<StatusHistoryRow> {
    return this.db.feedbackStatusChange.create({ data: row });
  }

  async history(tenantId: string, feedbackId: string): Promise<StatusHistoryRow[]> {
    if (!UUID.test(feedbackId)) return [];
    return this.db.feedbackStatusChange.findMany({ where: { tenantId, feedbackId }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
  }
}
