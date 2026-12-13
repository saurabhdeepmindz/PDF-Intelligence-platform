/**
 * @file    api-versioning-backward-compatibility.dto.ts
 * @module  EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @lld-file      docs/modules/DEV/lld/EPIC-DEV-01/LLD-EPIC-DEV-01-developer-experience-v0.1.md
 * @pseudo-source docs/modules/DEV/lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/api-versioning-backward-compatibility.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-DEV01-009
 * @subtask ST-DEV01-009-BE-04
 */

/**
 * APIVersioningBackwardCompatibilityDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-DEV-01; stories US-DEV01-009; workflows W21, W33; frd FR-149.1, FR-149.2, FR-149.3, FR-149.4, FR-149.5; contracts API-DEV-01
 * @story    US-DEV01-009
 * @contract API-DEV-01
 * @ac       AC-DEV-25, AC-DEV-26, AC-SEC-PADM-21-01, AC-SEC-PADM-21-02, AC-SEC-PADM-21-03, AC-SEC-PADM-21-04, AC-SEC-PADM-21-05
 */
export class APIVersioningBackwardCompatibilityDto {
    // TODO: fields of the api versioning backward compatibility dto: one per field of the contract request and response
    // TODO: API-DEV-01 field limit (integer (query)); required: No
    // TODO: API-DEV-01 field cursor (string (query)); required: No
}
