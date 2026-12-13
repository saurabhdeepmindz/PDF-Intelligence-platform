/**
 * @file    bookmarks-outline.dto.ts
 * @module  EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/bookmarks-outline.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPS01-006
 * @subtask ST-OPS01-006-BE-04
 */

/**
 * BookmarksOutlineDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-006; workflows W6; frd FR-030.1, FR-030.2, FR-030.3, FR-030.4; contracts API-DOC-25
 * @story    US-OPS01-006
 * @contract API-DOC-25
 * @ac       AC-OPS-21, AC-OPS-22, AC-OPS-23, AC-OPS-24, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04
 */
export class BookmarksOutlineDto {
    // TODO: fields of the bookmarks outline dto: one per field of the contract request and response
    // TODO: API-DOC-25 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-25 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-25 field body (object); required: Yes
}
