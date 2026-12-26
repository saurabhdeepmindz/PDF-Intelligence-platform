/**
 * @file    threaded-replies.dto.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The shape of a reply in answers. In plain words: a reply with the same place as the feedback it answers, and whether it was edited.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-005
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-04, API-FBK-11
 * @subtask  ST-FBK01-005-BE-04
 */


import type { FeedbackItemRow, FeedbackReplyRow } from '@pdf/feedback';

export const ThreadedRepliesDto = {
  /** A reply with the context of its feedback (document, version, place), so a reply reads the same wherever it is shown. */
  reply(r: FeedbackReplyRow, item: Pick<FeedbackItemRow, 'documentId' | 'version' | 'anchorKind' | 'sectionId' | 'blockId'>): Record<string, unknown> {
    return {
      id: r.id, feedback_id: r.feedbackId, document_id: item.documentId, version: item.version, body: r.body, author_id: r.authorId, created_at: r.createdAt.toISOString(),
      edited: r.editedAt !== null, edited_at: r.editedAt ? r.editedAt.toISOString() : null, anchor: { kind: item.anchorKind, section_id: item.sectionId, block_id: item.blockId },
    };
  },
  toReply(x: { item: FeedbackItemRow; reply: FeedbackReplyRow }): Record<string, unknown> { return ThreadedRepliesDto.reply(x.reply, x.item); },
};
