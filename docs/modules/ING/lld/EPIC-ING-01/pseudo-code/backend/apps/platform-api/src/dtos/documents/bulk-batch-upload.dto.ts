/**
 * @file    bulk-batch-upload.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/bulk-batch-upload.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-002
 * @subtask ST-ING01-002-BE-04
 */

/**
 * BulkBatchUploadDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-002; workflows W1, W2, W35; frd FR-002.1, FR-002.2, FR-002.3, FR-002.4, FR-002.5; contracts API-BAT-01, API-BAT-02, API-BAT-03
 * @story    US-ING01-002
 * @contract API-BAT-01, API-BAT-02, API-BAT-03
 * @ac       AC-ING-06, AC-ING-07, AC-ING-08, AC-ING-09, AC-ING-10, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class BulkBatchUploadDto {
    // TODO: fields of the bulk batch upload dto: one per field of the contract request and response
    // TODO: API-BAT-01 field Idempotency-Key (string (header)); required: No
    // TODO: API-BAT-01 field body (object); required: Yes
    // TODO: API-BAT-02 field limit (integer (query)); required: No
    // TODO: API-BAT-02 field cursor (string (query)); required: No
    // TODO: API-BAT-03 field batch_id (string (identifier)); required: Yes
}
