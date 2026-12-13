/**
 * @file    anchored-feedback.dto.ts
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
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-002
 * @subtask ST-FBK01-002-BE-04
 */

/**
 * AnchoredFeedbackDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-002; workflows W15; frd FR-106.1, FR-106.2, FR-106.3, FR-106.4, FR-106.5; contracts API-FBK-01
 * @story    US-FBK01-002
 * @contract API-FBK-01
 * @ac       AC-FBK-01, AC-FBK-02, AC-FBK-03, AC-FBK-04, AC-FBK-05, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-03, AC-SEC-FBK-04
 */
export class AnchoredFeedbackDto {
    // TODO: fields of the anchored feedback dto: one per field of the contract request and response
    // TODO: API-FBK-01 field Idempotency-Key (string (header)); required: No
    // TODO: API-FBK-01 field body (object); required: Yes
}
