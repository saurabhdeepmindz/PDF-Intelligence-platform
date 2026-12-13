/**
 * @file    flatten-sanitise.dto.ts
 * @module  EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @lld-file      docs/modules/OPS/lld/EPIC-OPS-01/LLD-EPIC-OPS-01-pdf-core-operations-v0.1.md
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/flatten-sanitise.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPS01-007
 * @subtask ST-OPS01-007-BE-04
 */

/**
 * FlattenSanitiseDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-007; workflows W6; frd FR-031.1, FR-031.2, FR-031.3, FR-031.4; contracts API-DOC-24
 * @story    US-OPS01-007
 * @contract API-DOC-24
 * @ac       AC-OPS-25, AC-OPS-26, AC-OPS-27, AC-OPS-28, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04
 */
export class FlattenSanitiseDto {
    // TODO: fields of the flatten sanitise dto: one per field of the contract request and response
    // TODO: API-DOC-24 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-24 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-24 field body (object); required: Yes
}
