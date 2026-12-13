/**
 * @file    sub-tenants-workspaces.dto.ts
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
 * @pseudo-source docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/sub-tenants-workspaces.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-TEN01-007
 * @subtask ST-TEN01-007-BE-04
 */

/**
 * SubTenantsWorkspacesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-TEN-01; stories US-TEN01-007; workflows W22, W23; frd FR-155.1, FR-155.2, FR-155.3, FR-155.4; contracts API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @story    US-TEN01-007
 * @contract API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17
 * @ac       AC-TEN-08, AC-TEN-09, AC-TEN-10, AC-TEN-11, AC-SEC-TEN-01, AC-SEC-TEN-02, AC-SEC-TEN-03, AC-SEC-TEN-04
 */
export class SubTenantsWorkspacesDto {
    // TODO: fields of the sub tenants workspaces dto: one per field of the contract request and response
    // TODO: API-TEN-14 field limit (integer (query)); required: No
    // TODO: API-TEN-14 field cursor (string (query)); required: No
    // TODO: API-TEN-15 field Idempotency-Key (string (header)); required: No
    // TODO: API-TEN-15 field body (object); required: Yes
    // TODO: API-TEN-16 field workspace_id (string (identifier)); required: Yes
    // TODO: API-TEN-16 field Idempotency-Key (string (header)); required: No
    // TODO: API-TEN-16 field body (object); required: No
    // TODO: API-TEN-17 field workspace_id (string (identifier)); required: Yes
}
