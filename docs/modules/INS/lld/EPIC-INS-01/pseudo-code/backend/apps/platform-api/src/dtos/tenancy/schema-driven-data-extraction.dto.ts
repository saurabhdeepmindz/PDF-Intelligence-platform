/**
 * @file    schema-driven-data-extraction.dto.ts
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
 * @pseudo-source docs/modules/INS/lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/schema-driven-data-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-INS01-004
 * @subtask ST-INS01-004-BE-04
 */

/**
 * SchemaDrivenDataExtractionDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-INS-01; stories US-INS01-004; workflows W10; frd FR-072.1, FR-072.2, FR-072.3, FR-072.4, FR-072.5; contracts API-CNT-11
 * @story    US-INS01-004
 * @contract API-CNT-11
 * @ac       AC-INS-14, AC-INS-15, AC-INS-16, AC-INS-17, AC-INS-18, AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-03, AC-SEC-INS-04
 */
export class SchemaDrivenDataExtractionDto {
    // TODO: fields of the schema driven data extraction dto: one per field of the contract request and response
    // TODO: API-CNT-11 field document_id (string (identifier)); required: Yes
    // TODO: API-CNT-11 field Idempotency-Key (string (header)); required: No
    // TODO: API-CNT-11 field body (object); required: Yes
}
