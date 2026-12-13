/**
 * @file    pluggable-ocr-engines.dto.ts
 * @module  EPIC-OCR-01 OCR processing and the engines and storage settings
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @lld-file      docs/modules/OCR/lld/EPIC-OCR-01/LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md
 * @pseudo-source docs/modules/OCR/lld/EPIC-OCR-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/pluggable-ocr-engines.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OCR01-008
 * @subtask ST-OCR01-008-BE-04
 */

/**
 * PluggableOCREnginesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-OCR-01; stories US-OCR01-008; workflows none; frd FR-049.1, FR-049.2, FR-049.3, FR-049.4, FR-049.5; contracts API-ENG-01, API-ENG-02, API-ENG-03
 * @story    US-OCR01-008
 * @contract API-ENG-01, API-ENG-02, API-ENG-03
 * @ac       AC-OCR-28, AC-OCR-29, AC-SEC-PADM-22-01, AC-SEC-PADM-22-02, AC-SEC-PADM-22-03, AC-SEC-PADM-22-04, AC-SEC-PADM-22-05, AC-SEC-PADM-22-06
 */
export class PluggableOCREnginesDto {
    // TODO: fields of the pluggable ocr engines dto: one per field of the contract request and response
    // TODO: API-ENG-01 field limit (integer (query)); required: No
    // TODO: API-ENG-01 field cursor (string (query)); required: No
    // TODO: API-ENG-02 field engine_id (string (identifier)); required: Yes
    // TODO: API-ENG-02 field Idempotency-Key (string (header)); required: No
    // TODO: API-ENG-02 field body (object); required: No
    // TODO: API-ENG-03 field engine_id (string (identifier)); required: Yes
    // TODO: API-ENG-03 field Idempotency-Key (string (header)); required: No
    // TODO: API-ENG-03 field body (object); required: Yes
}
