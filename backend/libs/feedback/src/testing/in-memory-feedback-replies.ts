/**
 * @file    in-memory-feedback-replies.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The reply store in memory. In plain words: the same behaviour as the database store, for tests.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/testing/in-memory-feedback-replies.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-03
 */


import type { FeedbackRepliesRepository, FeedbackReplyRow } from '../repositories/feedback-replies';

export class InMemoryFeedbackReplies implements FeedbackRepliesRepository {
  readonly rows: FeedbackReplyRow[] = [];

  async insert(row: FeedbackReplyRow): Promise<FeedbackReplyRow> { this.rows.push({ ...row }); return { ...row }; }
  async find(tenantId: string, feedbackId: string, id: string): Promise<FeedbackReplyRow | undefined> { const r = this.rows.find((x) => x.tenantId === tenantId && x.feedbackId === feedbackId && x.id === id); return r && { ...r }; }
  async list(tenantId: string, feedbackId: string): Promise<FeedbackReplyRow[]> {
    return this.rows.filter((r) => r.tenantId === tenantId && r.feedbackId === feedbackId).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || (a.id < b.id ? -1 : 1)).map((r) => ({ ...r }));
  }
  async edit(tenantId: string, id: string, body: string, editedAt: Date): Promise<FeedbackReplyRow | undefined> {
    const r = this.rows.find((x) => x.tenantId === tenantId && x.id === id);
    if (!r) return undefined;
    r.body = body; r.editedAt = editedAt;
    return { ...r };
  }
}
