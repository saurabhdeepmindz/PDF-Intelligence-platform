/**
 * @file    threaded-replies.dto.ts
 * @module  EPIC-FBK-01 Feedback, annotations and collaboration
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @lld-file      docs/modules/FBK/lld/EPIC-FBK-01/LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-005
 * @subtask ST-FBK01-005-BE-04
 */

/**
 * ThreadedRepliesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-005; workflows W15; frd FR-109.1, FR-109.2, FR-109.3, FR-109.4, FR-109.5; contracts API-FBK-04
 * @story    US-FBK01-005
 * @contract API-FBK-04
 * @ac       AC-FBK-14, AC-FBK-15, AC-FBK-16, AC-FBK-17, AC-FBK-18, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-03, AC-SEC-FBK-04
 */
export class ThreadedRepliesDto {
    // TODO: fields of the threaded replies dto: one per field of the contract request and response
    // TODO: API-FBK-04 field feedback_id (string (identifier)); required: Yes
    // TODO: API-FBK-04 field Idempotency-Key (string (header)); required: No
    // TODO: API-FBK-04 field body (object); required: Yes
}
