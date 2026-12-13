/**
 * @file    text-extraction.dto.ts
 * @module  EPIC-EXT-01 Text and layout extraction from native PDFs
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @lld-file      docs/modules/EXT/lld/EPIC-EXT-01/LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/text-extraction.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-EXT01-001
 * @subtask ST-EXT01-001-BE-04
 */

/**
 * TextExtractionDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-001; workflows W7; frd FR-034.1, FR-034.2, FR-034.3, FR-034.4, FR-034.5; contracts API-CNT-01
 * @story    US-EXT01-001
 * @contract API-CNT-01
 * @ac       AC-EXT-01, AC-EXT-02, AC-EXT-03, AC-EXT-04, AC-EXT-05, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 */
export class TextExtractionDto {
    // TODO: fields of the text extraction dto: one per field of the contract request and response
    // TODO: API-CNT-01 field document_id (string (identifier)); required: Yes
}
