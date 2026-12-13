/**
 * @file    retention-legal-hold.dto.ts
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
 * @pseudo-source docs/modules/DOC/lld/EPIC-DOC-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/retention-legal-hold.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DOC01-008
 * @subtask ST-DOC01-008-BE-04
 */

/**
 * RetentionLegalHoldDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-DOC-01; stories US-DOC01-008; workflows W4, W5; frd FR-022.1, FR-022.2, FR-022.3, FR-022.4, FR-022.5; contracts API-DOC-15, API-DOC-16
 * @story    US-DOC01-008
 * @contract API-DOC-15, API-DOC-16
 * @ac       AC-DOC-24, AC-SEC-TADM-27-01, AC-SEC-TADM-27-02, AC-SEC-TADM-27-03, AC-SEC-TADM-27-04, AC-SEC-TADM-27-05
 */
export class RetentionLegalHoldDto {
    // TODO: fields of the retention legal hold dto: one per field of the contract request and response
    // TODO: API-DOC-15 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-15 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-15 field body (object); required: Yes
    // TODO: API-DOC-16 field document_id (string (identifier)); required: Yes
}
