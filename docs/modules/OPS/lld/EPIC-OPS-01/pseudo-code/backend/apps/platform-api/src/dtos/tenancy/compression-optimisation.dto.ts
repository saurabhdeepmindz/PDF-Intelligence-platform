/**
 * @file    compression-optimisation.dto.ts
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
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/compression-optimisation.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPS01-003
 * @subtask ST-OPS01-003-BE-04
 */

/**
 * CompressionOptimisationDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-003; workflows W6; frd FR-027.1, FR-027.2, FR-027.3, FR-027.4; contracts API-DOC-21
 * @story    US-OPS01-003
 * @contract API-DOC-21
 * @ac       AC-OPS-09, AC-OPS-10, AC-OPS-11, AC-OPS-12, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04
 */
export class CompressionOptimisationDto {
    // TODO: fields of the compression optimisation dto: one per field of the contract request and response
    // TODO: API-DOC-21 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-21 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-21 field body (object); required: Yes
}
