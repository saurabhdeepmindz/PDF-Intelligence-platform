/**
 * @file    processing-profile-selection.dto.ts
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
 * @pseudo-source docs/modules/ING/lld/EPIC-ING-01/pseudo-code/backend/apps/platform-api/src/dtos/documents/processing-profile-selection.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-ING01-007
 * @subtask ST-ING01-007-BE-04
 */

/**
 * ProcessingProfileSelectionDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-ING-01; stories US-ING01-007; workflows W1, W2, W35; frd FR-007.1, FR-007.2, FR-007.3, FR-007.4; contracts API-PIP-06
 * @story    US-ING01-007
 * @contract API-PIP-06
 * @ac       AC-ING-29, AC-ING-30, AC-ING-31, AC-ING-32, AC-SEC-ING-01, AC-SEC-ING-02, AC-SEC-ING-03, AC-SEC-ING-04
 */
export class ProcessingProfileSelectionDto {
    // TODO: fields of the processing profile selection dto: one per field of the contract request and response
    // TODO: API-PIP-06 field limit (integer (query)); required: No
    // TODO: API-PIP-06 field cursor (string (query)); required: No
}
