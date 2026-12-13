/**
 * @file    pii-sensitive-data-detection.dto.ts
 * @module  EPIC-RDX-01 Redaction, signatures and compliance
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @lld-file      docs/modules/RDX/lld/EPIC-RDX-01/LLD-EPIC-RDX-01-redaction-signatures-and-compliance-v0.1.md
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/pii-sensitive-data-detection.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-RDX01-001
 * @subtask ST-RDX01-001-BE-04
 */

/**
 * PIISensitiveDataDetectionDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-001; workflows W18; frd FR-129.1, FR-129.2, FR-129.3, FR-129.4, FR-129.5; contracts API-DOC-29
 * @story    US-RDX01-001
 * @contract API-DOC-29
 * @ac       AC-RDX-01, AC-RDX-02, AC-RDX-03, AC-RDX-04, AC-RDX-05, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-03, AC-SEC-RDX-04
 */
export class PIISensitiveDataDetectionDto {
    // TODO: fields of the pii sensitive data detection dto: one per field of the contract request and response
    // TODO: API-DOC-29 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-29 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-29 field body (object); required: Yes
}
