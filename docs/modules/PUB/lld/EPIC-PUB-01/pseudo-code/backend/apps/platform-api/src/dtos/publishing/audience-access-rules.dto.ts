/**
 * @file    audience-access-rules.dto.ts
 * @module  EPIC-PUB-01 Publishing and document viewer (APIs)
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @lld-file      docs/modules/PUB/lld/EPIC-PUB-01/LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/audience-access-rules.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-PUB01-002
 * @subtask ST-PUB01-002-BE-04
 */

/**
 * AudienceAccessRulesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-002; workflows W14; frd FR-099.1, FR-099.2, FR-099.3, FR-099.4; contracts API-REV-11, API-REV-12
 * @story    US-PUB01-002
 * @contract API-REV-11, API-REV-12
 * @ac       AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04
 */
export class AudienceAccessRulesDto {
    // TODO: fields of the audience access rules dto: one per field of the contract request and response
    // TODO: API-REV-11 field review_id (string (identifier)); required: Yes
    // TODO: API-REV-12 field review_id (string (identifier)); required: Yes
    // TODO: API-REV-12 field Idempotency-Key (string (header)); required: No
    // TODO: API-REV-12 field body (object); required: Yes
}
