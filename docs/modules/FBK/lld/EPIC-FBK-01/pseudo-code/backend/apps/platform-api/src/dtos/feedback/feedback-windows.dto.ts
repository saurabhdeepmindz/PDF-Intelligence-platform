/**
 * @file    feedback-windows.dto.ts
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
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/feedback-windows.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-009
 * @subtask ST-FBK01-009-BE-04
 */

/**
 * FeedbackWindowsDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-009; workflows W15; frd FR-113.1, FR-113.2, FR-113.3, FR-113.4; contracts API-FBK-07
 * @story    US-FBK01-009
 * @contract API-FBK-07
 * @ac       AC-FBK-28, AC-FBK-29, AC-FBK-30, AC-FBK-31, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-03, AC-SEC-FBK-04
 */
export class FeedbackWindowsDto {
    // TODO: fields of the feedback windows dto: one per field of the contract request and response
    // TODO: API-FBK-07 field Idempotency-Key (string (header)); required: No
    // TODO: API-FBK-07 field body (object); required: Yes
}
