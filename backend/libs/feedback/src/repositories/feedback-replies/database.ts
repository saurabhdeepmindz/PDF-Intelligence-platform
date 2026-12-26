/**
 * @file    database.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The only code that touches PostgreSQL for replies. In plain words: this reads and saves replies and nothing else does.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-replies/database.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-03
 */


import type { PrismaClient } from '@pdf/db';
import { UUID } from '../../problem';
import type { FeedbackRepliesRepository, FeedbackReplyRow } from './contract';

export class PrismaFeedbackRepliesRepository implements FeedbackRepliesRepository {
  constructor(private readonly db: PrismaClient) {}

  async insert(row: FeedbackReplyRow): Promise<FeedbackReplyRow> {
    return this.db.feedbackReply.create({ data: row });
  }

  async find(tenantId: string, feedbackId: string, id: string): Promise<FeedbackReplyRow | undefined> {
    if (!UUID.test(id) || !UUID.test(feedbackId)) return undefined;
    return (await this.db.feedbackReply.findFirst({ where: { tenantId, feedbackId, id } })) ?? undefined;
  }

  async list(tenantId: string, feedbackId: string): Promise<FeedbackReplyRow[]> {
    if (!UUID.test(feedbackId)) return [];
    return this.db.feedbackReply.findMany({ where: { tenantId, feedbackId }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
  }

  async edit(tenantId: string, id: string, body: string, editedAt: Date): Promise<FeedbackReplyRow | undefined> {
    const done = await this.db.feedbackReply.updateMany({ where: { tenantId, id }, data: { body, editedAt } });
    return done.count === 0 ? undefined : (await this.db.feedbackReply.findFirst({ where: { tenantId, id } })) ?? undefined;
  }
}
