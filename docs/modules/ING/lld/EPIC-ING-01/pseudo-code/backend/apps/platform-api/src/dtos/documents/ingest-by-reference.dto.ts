/**
 * @file    ingest-by-reference.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/ingest-by-reference.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-004
 * @subtask ST-ING01-004-BE-04
 */

/**
 * IngestByReferenceDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-004; workflows W1, W2, W35; frd FR-004.1, FR-004.2, FR-004.3, FR-004.4; contracts API-DOC-05
 * @story    US-ING01-004
 * @contract API-DOC-05
 * @ac       AC-ING-16, AC-ING-17, AC-ING-18, AC-ING-19, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class IngestByReferenceDto {
    // TODO: fields of the ingest by reference dto: one per field of the contract request and response
    // TODO: API-DOC-05 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-05 field body (object); required: Yes
}
