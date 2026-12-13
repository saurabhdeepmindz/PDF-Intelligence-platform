/**
 * @file    merge-split.dto.ts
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
 * @pseudo-source docs/modules/OPS/lld/EPIC-OPS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/merge-split.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-OPS01-001
 * @subtask ST-OPS01-001-BE-04
 */

/**
 * MergeSplitDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-OPS-01; stories US-OPS01-001; workflows W6; frd FR-025.1, FR-025.2, FR-025.3, FR-025.4; contracts API-DOC-18, API-DOC-19
 * @story    US-OPS01-001
 * @contract API-DOC-18, API-DOC-19
 * @ac       AC-OPS-01, AC-OPS-02, AC-OPS-03, AC-OPS-04, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04
 */
export class MergeSplitDto {
    // TODO: fields of the merge split dto: one per field of the contract request and response
    // TODO: API-DOC-18 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-18 field body (object); required: Yes
    // TODO: API-DOC-19 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-19 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-19 field body (object); required: Yes
}
