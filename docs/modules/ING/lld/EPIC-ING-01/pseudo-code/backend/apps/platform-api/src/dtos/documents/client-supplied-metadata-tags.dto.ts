/**
 * @file    client-supplied-metadata-tags.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/client-supplied-metadata-tags.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-006
 * @subtask ST-ING01-006-BE-04
 */

/**
 * ClientSuppliedMetadataTagsDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-006; workflows W1, W2, W35; frd FR-006.1, FR-006.2, FR-006.3, FR-006.4, FR-006.5; contracts API-DOC-08
 * @story    US-ING01-006
 * @contract API-DOC-08
 * @ac       AC-ING-24, AC-ING-25, AC-ING-26, AC-ING-27, AC-ING-28, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class ClientSuppliedMetadataTagsDto {
    // TODO: fields of the client supplied metadata tags dto: one per field of the contract request and response
    // TODO: API-DOC-08 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-08 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-08 field body (object); required: No
}
