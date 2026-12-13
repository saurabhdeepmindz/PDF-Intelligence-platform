/**
 * @file    large-file-resumable-upload.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/large-file-resumable-upload.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-003
 * @subtask ST-ING01-003-BE-04
 */

/**
 * LargeFileResumableUploadDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-003; workflows W1, W2, W35; frd FR-003.1, FR-003.2, FR-003.3, FR-003.4, FR-003.5; contracts API-DOC-02, API-DOC-03, API-DOC-04
 * @story    US-ING01-003
 * @contract API-DOC-02, API-DOC-03, API-DOC-04
 * @ac       AC-ING-11, AC-ING-12, AC-ING-13, AC-ING-14, AC-ING-15, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class LargeFileResumableUploadDto {
    // TODO: fields of the large file resumable upload dto: one per field of the contract request and response
    // TODO: API-DOC-02 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-02 field body (object); required: Yes
    // TODO: API-DOC-04 field upload_id (string (identifier)); required: Yes
    // TODO: API-DOC-04 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-04 field body (object); required: Yes
    // TODO: API-DOC-03 field upload_id (string (identifier)); required: Yes
    // TODO: API-DOC-03 field part_number (string (identifier)); required: Yes
    // TODO: API-DOC-03 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-03 field body (object); required: Yes
}
