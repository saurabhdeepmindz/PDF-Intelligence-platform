/**
 * @file    contract.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The contract of the reply store. In plain words: what the rest of the code may ask of the stored replies.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-replies/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-03
 */


export interface FeedbackReplyRow {
  id: string; tenantId: string; feedbackId: string; authorId: string; body: string; createdAt: Date; editedAt: Date | null;
}

export interface FeedbackRepliesRepository {
  insert(row: FeedbackReplyRow): Promise<FeedbackReplyRow>;
  find(tenantId: string, feedbackId: string, id: string): Promise<FeedbackReplyRow | undefined>;
  /** Oldest first: the order of the conversation. */
  list(tenantId: string, feedbackId: string): Promise<FeedbackReplyRow[]>;
  /** Changes the text and marks the reply as edited. */
  edit(tenantId: string, id: string, body: string, editedAt: Date): Promise<FeedbackReplyRow | undefined>;
}
