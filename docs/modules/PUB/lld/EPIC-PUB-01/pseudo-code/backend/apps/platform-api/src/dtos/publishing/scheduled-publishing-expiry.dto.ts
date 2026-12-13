/**
 * @file    scheduled-publishing-expiry.dto.ts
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
 * @pseudo-source docs/modules/PUB/lld/EPIC-PUB-01/pseudo-code/backend/apps/platform-api/src/dtos/publishing/scheduled-publishing-expiry.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-PUB01-008
 * @subtask ST-PUB01-008-BE-04
 */

/**
 * ScheduledPublishingExpiryDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-PUB-01; stories US-PUB01-008; workflows W14; frd FR-105.1, FR-105.2, FR-105.3, FR-105.4, FR-105.5; contracts API-REV-13
 * @story    US-PUB01-008
 * @contract API-REV-13
 * @ac       AC-PUB-31, AC-PUB-32, AC-PUB-33, AC-PUB-34, AC-PUB-35, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04
 */
export class ScheduledPublishingExpiryDto {
    // TODO: fields of the scheduled publishing expiry dto: one per field of the contract request and response
    // TODO: API-REV-13 field review_id (string (identifier)); required: Yes
    // TODO: API-REV-13 field Idempotency-Key (string (header)); required: No
    // TODO: API-REV-13 field body (object); required: Yes
}
