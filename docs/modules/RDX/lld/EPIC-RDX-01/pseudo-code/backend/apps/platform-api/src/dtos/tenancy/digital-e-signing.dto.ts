/**
 * @file    digital-e-signing.dto.ts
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
 * @pseudo-source docs/modules/RDX/lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/digital-e-signing.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-RDX01-004
 * @subtask ST-RDX01-004-BE-04
 */

/**
 * DigitalESigningDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-RDX-01; stories US-RDX01-004; workflows W18; frd FR-132.1, FR-132.2, FR-132.3, FR-132.4, FR-132.5; contracts API-DOC-31
 * @story    US-RDX01-004
 * @contract API-DOC-31
 * @ac       AC-RDX-15, AC-RDX-16, AC-RDX-17, AC-RDX-18, AC-RDX-19, AC-SEC-RDX-01, AC-SEC-RDX-02, AC-SEC-RDX-03, AC-SEC-RDX-04
 */
export class DigitalESigningDto {
    // TODO: fields of the digital e signing dto: one per field of the contract request and response
    // TODO: API-DOC-31 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-31 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-31 field body (object); required: Yes
}
