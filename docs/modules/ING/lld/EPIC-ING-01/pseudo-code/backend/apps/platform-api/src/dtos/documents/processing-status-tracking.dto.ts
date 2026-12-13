/**
 * @file    processing-status-tracking.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/processing-status-tracking.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-009
 * @subtask ST-ING01-009-BE-04
 */

/**
 * ProcessingStatusTrackingDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-009; workflows W1, W2, W35; frd FR-009.1, FR-009.2, FR-009.3, FR-009.4, FR-009.5; contracts API-DOC-11
 * @story    US-ING01-009
 * @contract API-DOC-11
 * @ac       AC-ING-38, AC-ING-39, AC-ING-40, AC-ING-41, AC-ING-42, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class ProcessingStatusTrackingDto {
    // TODO: fields of the processing status tracking dto: one per field of the contract request and response
    // TODO: API-DOC-11 field document_id (string (identifier)); required: Yes
}
