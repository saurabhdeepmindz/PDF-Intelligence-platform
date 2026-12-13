/**
 * @file    fine-grained-permissions.dto.ts
 * @module  EPIC-IDN-01 Sign-in, users, roles, keys and security settings
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @lld-file      docs/modules/IDN/lld/EPIC-IDN-01/LLD-EPIC-IDN-01-identity-access-and-security-v0.1.md
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/fine-grained-permissions.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-IDN01-010
 * @subtask ST-IDN01-010-BE-04
 */

/**
 * FineGrainedPermissionsDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-010; workflows W24, W25; frd FR-162.1, FR-162.2, FR-162.3, FR-162.4; contracts API-ACC-08
 * @story    US-IDN01-010
 * @contract API-ACC-08
 * @ac       AC-IDN-09, AC-IDN-10, AC-IDN-11, AC-IDN-12, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-03, AC-SEC-IDN-04
 */
export class FineGrainedPermissionsDto {
    // TODO: fields of the fine grained permissions dto: one per field of the contract request and response
    // TODO: API-ACC-08 field limit (integer (query)); required: No
    // TODO: API-ACC-08 field cursor (string (query)); required: No
}
