/**
 * @file    event-catalogue.dto.ts
 * @module  EPIC-NOT-01 Notifications, events, e-mail and webhooks
 *
 * @description
 * Describes the shape of the data the contract carries. In plain words: this says which fields a request or an answer may carry.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @lld-file      docs/modules/NOT/lld/EPIC-NOT-01/LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @pseudo-source docs/modules/NOT/lld/EPIC-NOT-01/pseudo-code/backend/apps/platform-api/src/dtos/messaging/event-catalogue.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-NOT01-002
 * @subtask ST-NOT01-002-BE-04
 */

/**
 * EventCatalogueDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-NOT-01; stories US-NOT01-002; workflows W16; frd FR-117.1, FR-117.2, FR-117.3, FR-117.4; contracts API-WHK-09
 * @story    US-NOT01-002
 * @contract API-WHK-09
 * @ac       AC-NOT-01, AC-NOT-02, AC-NOT-03, AC-NOT-04, AC-SEC-NOT-01, AC-SEC-NOT-02, AC-SEC-NOT-03, AC-SEC-NOT-04
 */
export class EventCatalogueDto {
    // TODO: fields of the event catalogue dto: one per field of the contract request and response
    // TODO: API-WHK-09 field limit (integer (query)); required: No
    // TODO: API-WHK-09 field cursor (string (query)); required: No
}
