/**
 * @file    version-to-version-text-diff.dto.ts
 * @module  EPIC-CMP-01 Document comparison and change detection
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @lld-file      docs/modules/CMP/lld/EPIC-CMP-01/LLD-EPIC-CMP-01-document-comparison-v0.1.md
 * @pseudo-source docs/modules/CMP/lld/EPIC-CMP-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/version-to-version-text-diff.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-CMP01-001
 * @subtask ST-CMP01-001-BE-04
 */

/**
 * VersionToVersionTextDiffDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-CMP-01; stories US-CMP01-001; workflows W12; frd FR-085.1, FR-085.2, FR-085.3, FR-085.4, FR-085.5; contracts API-DOC-32, API-DOC-33
 * @story    US-CMP01-001
 * @contract API-DOC-32, API-DOC-33
 * @ac       AC-CMP-01, AC-CMP-02, AC-CMP-03, AC-CMP-04, AC-CMP-05, AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-03, AC-SEC-CMP-04
 */
export class VersionToVersionTextDiffDto {
    // TODO: fields of the version to version text diff dto: one per field of the contract request and response
    // TODO: API-DOC-32 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-32 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-32 field body (object); required: Yes
    // TODO: API-DOC-33 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-33 field comparison_id (string (identifier)); required: Yes
}
