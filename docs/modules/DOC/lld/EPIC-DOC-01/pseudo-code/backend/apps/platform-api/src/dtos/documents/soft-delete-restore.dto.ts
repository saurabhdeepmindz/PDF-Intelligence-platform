/**
 * @file    soft-delete-restore.dto.ts
 * @module  EPIC-DOC-01 Document repository, versions, retention and recycle bin
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @lld-file      docs/modules/DOC/lld/EPIC-DOC-01/LLD-EPIC-DOC-01-documents-versions-and-retention-v0.1.md
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/soft-delete-restore.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DOC01-009
 * @subtask ST-DOC01-009-BE-04
 */

/**
 * SoftDeleteRestoreDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-009; workflows W4, W5; frd FR-023.1, FR-023.2, FR-023.3, FR-023.4; contracts API-DOC-10
 * @story    US-DOC01-009
 * @contract API-DOC-10
 * @ac       AC-DOC-25, AC-DOC-26, AC-DOC-27, AC-SEC-TADM-24-01, AC-SEC-TADM-24-02, AC-SEC-TADM-24-03, AC-SEC-TADM-24-04
 */
export class SoftDeleteRestoreDto {
    // TODO: fields of the soft delete restore dto: one per field of the contract request and response
    // TODO: API-DOC-10 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-10 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-10 field body (object); required: Yes
}
