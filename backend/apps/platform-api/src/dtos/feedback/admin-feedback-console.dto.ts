/**
 * @file    admin-feedback-console.dto.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The shape of the feedback list in answers. In plain words: turns a page of feedback into the answer of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/admin-feedback-console.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-008
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 * @contract API-FBK-02, API-FBK-03
 * @subtask  ST-FBK01-008-BE-04
 */


import type { FeedbackPage, FeedbackThread } from '@pdf/feedback';
import { AnchoredFeedbackDto } from './anchored-feedback.dto';
import { StatusWorkflowDto } from './status-workflow.dto';
import { ThreadedRepliesDto } from './threaded-replies.dto';

export const AdminFeedbackConsoleDto = {
  toPage(p: FeedbackPage): Record<string, unknown> {
    return { data: p.items.map((r) => AnchoredFeedbackDto.toItem(r)), meta: { next_cursor: p.nextCursor, by_section: p.bySection.map((s) => ({ document_id: s.documentId, section_id: s.sectionId, count: s.count })) } };
  },
  toOne(t: FeedbackThread): Record<string, unknown> {
    return { ...AnchoredFeedbackDto.toItem(t.item), replies: t.replies.map((r) => ThreadedRepliesDto.reply(r, t.item)), status_history: t.history.map((h) => StatusWorkflowDto.change(h)) };
  },
};
