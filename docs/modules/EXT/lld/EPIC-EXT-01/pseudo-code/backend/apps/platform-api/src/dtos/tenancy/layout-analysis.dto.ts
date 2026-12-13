/**
 * @file    layout-analysis.dto.ts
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
 * @pseudo-source docs/modules/EXT/lld/EPIC-EXT-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/layout-analysis.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-EXT01-002
 * @subtask ST-EXT01-002-BE-04
 */

/**
 * LayoutAnalysisDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-EXT-01; stories US-EXT01-002; workflows W7; frd FR-035.1, FR-035.2, FR-035.3, FR-035.4; contracts API-CNT-02
 * @story    US-EXT01-002
 * @contract API-CNT-02
 * @ac       AC-EXT-06, AC-EXT-07, AC-EXT-08, AC-EXT-09, AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04
 */
export class LayoutAnalysisDto {
    // TODO: fields of the layout analysis dto: one per field of the contract request and response
    // TODO: API-CNT-02 field document_id (string (identifier)); required: Yes
}
