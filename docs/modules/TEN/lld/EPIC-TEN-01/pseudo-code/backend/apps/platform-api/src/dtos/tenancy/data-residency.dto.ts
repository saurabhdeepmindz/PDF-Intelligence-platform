/**
 * @file    data-residency.dto.ts
 * @module  EPIC-TEN-01 Tenant management, isolation and regions
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @lld-file      docs/modules/TEN/lld/EPIC-TEN-01/LLD-EPIC-TEN-01-tenant-management-v0.1.md
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/data-residency.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-TEN01-010
 * @subtask ST-TEN01-010-BE-04
 */

/**
 * DataResidencyDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-010; workflows W22, W23; frd FR-158.1, FR-158.2, FR-158.3, FR-158.4; contracts API-TEN-11
 * @story    US-TEN01-010
 * @contract API-TEN-11
 * @ac       AC-TEN-17, AC-TEN-18, AC-TEN-19, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-03, AC-SEC-TEN-04
 */
export class DataResidencyDto {
    // TODO: fields of the data residency dto: one per field of the contract request and response
    // TODO: API-TEN-11 field tenant_id (string (identifier)); required: Yes
    // TODO: API-TEN-11 field Idempotency-Key (string (header)); required: No
    // TODO: API-TEN-11 field body (object); required: Yes
}
