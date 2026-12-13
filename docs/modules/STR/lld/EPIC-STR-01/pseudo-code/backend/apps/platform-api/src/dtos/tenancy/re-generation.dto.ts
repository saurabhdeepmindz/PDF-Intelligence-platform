/**
 * @file    re-generation.dto.ts
 * @module  EPIC-STR-01 AI document structuring
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @lld-file      docs/modules/STR/lld/EPIC-STR-01/LLD-EPIC-STR-01-ai-document-structuring-v0.1.md
 * @pseudo-source docs/modules/STR/lld/EPIC-STR-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/re-generation.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-STR01-009
 * @subtask ST-STR01-009-BE-04
 */

/**
 * ReGenerationDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-STR-01; stories US-STR01-009; workflows W9; frd FR-066.1, FR-066.2, FR-066.3, FR-066.4, FR-066.5; contracts API-CNT-07
 * @story    US-STR01-009
 * @contract API-CNT-07
 * @ac       AC-STR-37, AC-STR-38, AC-STR-39, AC-STR-40, AC-STR-41, AC-SEC-STR-01, AC-SEC-STR-02, AC-SEC-STR-03, AC-SEC-STR-04
 */
export class ReGenerationDto {
    // TODO: fields of the re generation dto: one per field of the contract request and response
    // TODO: API-CNT-07 field document_id (string (identifier)); required: Yes
    // TODO: API-CNT-07 field Idempotency-Key (string (header)); required: No
    // TODO: API-CNT-07 field body (object); required: Yes
}
