/**
 * @file    admin-feedback-console.dto.ts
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
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/admin-feedback-console.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-008
 * @subtask ST-FBK01-008-BE-04
 */

/**
 * AdminFeedbackConsoleDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-008; workflows W15; frd FR-112.1, FR-112.2, FR-112.3, FR-112.4; contracts API-FBK-02, API-FBK-03
 * @story    US-FBK01-008
 * @contract API-FBK-02, API-FBK-03
 * @ac       AC-FBK-27, AC-SEC-TADM-25-01, AC-SEC-TADM-25-02, AC-SEC-TADM-25-03, AC-SEC-TADM-25-04, AC-SEC-TADM-25-05, AC-SEC-TADM-25-06
 */
export class AdminFeedbackConsoleDto {
    // TODO: fields of the admin feedback console dto: one per field of the contract request and response
    // TODO: API-FBK-02 field limit (integer (query)); required: No
    // TODO: API-FBK-02 field cursor (string (query)); required: No
    // TODO: API-FBK-03 field feedback_id (string (identifier)); required: Yes
}
