/**
 * @file    single-file-upload.dto.ts
 * @module  EPIC-ING-01 Document ingestion, batches and connectors
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @lld-file      docs/modules/ING/lld/EPIC-ING-01/LLD-EPIC-ING-01-document-ingestion-and-intake-v0.1.md
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/single-file-upload.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-001
 * @subtask ST-ING01-001-BE-04
 */

/**
 * SingleFileUploadDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-001; workflows W1, W2, W35; frd FR-001.1, FR-001.2, FR-001.3, FR-001.4, FR-001.5; contracts API-DOC-01
 * @story    US-ING01-001
 * @contract API-DOC-01
 * @ac       AC-ING-01, AC-ING-02, AC-ING-03, AC-ING-04, AC-ING-05, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class SingleFileUploadDto {
    // TODO: fields of the single file upload dto: one per field of the contract request and response
    // TODO: API-DOC-01 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-01 field body (object); required: Yes
}
