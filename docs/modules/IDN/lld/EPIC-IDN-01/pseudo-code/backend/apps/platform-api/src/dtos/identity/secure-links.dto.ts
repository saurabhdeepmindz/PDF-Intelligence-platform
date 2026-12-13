/**
 * @file    secure-links.dto.ts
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
 * @pseudo-source docs/modules/IDN/lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/secure-links.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-IDN01-013
 * @subtask ST-IDN01-013-BE-04
 */

/**
 * SecureLinksDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-IDN-01; stories US-IDN01-013; workflows W24, W25; frd FR-165.1, FR-165.2, FR-165.3, FR-165.4, FR-165.5; contracts API-DOC-34, API-DOC-35
 * @story    US-IDN01-013
 * @contract API-DOC-34, API-DOC-35
 * @ac       AC-IDN-18, AC-IDN-19, AC-IDN-20, AC-SEC-IDN-01, AC-SEC-IDN-02, AC-SEC-IDN-03, AC-SEC-IDN-04
 */
export class SecureLinksDto {
    // TODO: fields of the secure links dto: one per field of the contract request and response
    // TODO: API-DOC-34 field document_id (string (identifier)); required: Yes
    // TODO: API-DOC-34 field Idempotency-Key (string (header)); required: No
    // TODO: API-DOC-34 field body (object); required: Yes
    // TODO: API-DOC-35 field link_token (string (identifier)); required: Yes
}
