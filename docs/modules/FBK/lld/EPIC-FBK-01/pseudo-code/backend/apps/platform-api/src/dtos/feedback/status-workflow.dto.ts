/**
 * @file    status-workflow.dto.ts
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
 * @pseudo-source docs/modules/FBK/lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/status-workflow.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-FBK01-006
 * @subtask ST-FBK01-006-BE-04
 */

/**
 * StatusWorkflowDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-FBK-01; stories US-FBK01-006; workflows W15; frd FR-110.1, FR-110.2, FR-110.3, FR-110.4; contracts API-FBK-05
 * @story    US-FBK01-006
 * @contract API-FBK-05
 * @ac       AC-FBK-19, AC-FBK-20, AC-FBK-21, AC-SEC-FBK-01, AC-SEC-FBK-02, AC-SEC-FBK-03, AC-SEC-FBK-04
 */
export class StatusWorkflowDto {
    // TODO: fields of the status workflow dto: one per field of the contract request and response
    // TODO: API-FBK-05 field feedback_id (string (identifier)); required: Yes
    // TODO: API-FBK-05 field Idempotency-Key (string (header)); required: No
    // TODO: API-FBK-05 field body (object); required: Yes
}
