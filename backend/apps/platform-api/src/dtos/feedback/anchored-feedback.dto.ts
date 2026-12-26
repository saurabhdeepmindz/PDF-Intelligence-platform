/**
 * @file    anchored-feedback.dto.ts
 * @module  EPIC-FBK-01 Feedback and collaboration
 *
 * @description
 * The shape of feedback in answers. In plain words: turns a piece of feedback of the store into the answer of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-26
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-FBK01-002
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-04
 * @contract API-FBK-01
 * @subtask  ST-FBK01-002-BE-04
 */


import type { FeedbackItemRow } from '@pdf/feedback';

export const AnchoredFeedbackDto = {
  toItem(r: FeedbackItemRow): Record<string, unknown> {
    return {
      id: r.id, document_id: r.documentId, version: r.version, type: r.typeKey, body: r.body, status: r.status, visibility: r.visibility, author_id: r.authorId, created_at: r.createdAt.toISOString(),
      anchor: { kind: r.anchorKind, section_id: r.sectionId, block_id: r.blockId, start: r.start, end: r.end, quote: r.quote, page: r.page },
    };
  },
};
