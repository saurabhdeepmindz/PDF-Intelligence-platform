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
import type { FeedbackItemRow, FeedbackItemsRepository } from './contract';

export class PrismaFeedbackItemsRepository implements FeedbackItemsRepository {
  constructor(private readonly db: PrismaClient) {}

  async insert(row: FeedbackItemRow): Promise<FeedbackItemRow> {
    return this.db.feedbackItem.create({ data: row });
  }

  async find(tenantId: string, id: string): Promise<FeedbackItemRow | undefined> {
    if (!UUID.test(id)) return undefined;
    return (await this.db.feedbackItem.findFirst({ where: { id, tenantId } })) ?? undefined;
  }
}
