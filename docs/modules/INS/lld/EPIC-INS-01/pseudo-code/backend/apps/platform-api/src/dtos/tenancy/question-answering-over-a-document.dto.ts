/**
 * @file    question-answering-over-a-document.dto.ts
 * @module  EPIC-INS-01 AI understanding, answers and insights
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @lld-file      docs/modules/INS/lld/EPIC-INS-01/LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/question-answering-over-a-document.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-INS01-005
 * @subtask ST-INS01-005-BE-04
 */

/**
 * QuestionAnsweringOverADocumentDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-005; workflows W10; frd FR-073.1, FR-073.2, FR-073.3, FR-073.4, FR-073.5; contracts API-CNT-12
 * @story    US-INS01-005
 * @contract API-CNT-12
 * @ac       AC-INS-19, AC-INS-20, AC-INS-21, AC-INS-22, AC-INS-23, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-03, AC-SEC-INS-04
 */
export class QuestionAnsweringOverADocumentDto {
    // TODO: fields of the question answering over a document dto: one per field of the contract request and response
    // TODO: API-CNT-12 field document_id (string (identifier)); required: Yes
    // TODO: API-CNT-12 field Idempotency-Key (string (header)); required: No
    // TODO: API-CNT-12 field body (object); required: Yes
}
