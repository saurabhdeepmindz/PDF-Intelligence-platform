/**
 * @file    user-preferences.dto.ts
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
 * @pseudo-source docs/modules/NOT/lld/EPIC-NOT-01/pseudo-code/backend/apps/platform-api/src/dtos/messaging/user-preferences.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-NOT01-006
 * @subtask ST-NOT01-006-BE-04
 */

/**
 * UserPreferencesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-NOT-01; stories US-NOT01-006; workflows W16; frd FR-121.1, FR-121.2, FR-121.3, FR-121.4; contracts API-WHK-10, API-WHK-11
 * @story    US-NOT01-006
 * @contract API-WHK-10, API-WHK-11
 * @ac       AC-NOT-15, AC-NOT-16, AC-NOT-17, AC-NOT-18, AC-SEC-NOT-01, AC-SEC-NOT-02, AC-SEC-NOT-03, AC-SEC-NOT-04
 */
export class UserPreferencesDto {
    // TODO: fields of the user preferences dto: one per field of the contract request and response
    // TODO: API-WHK-10 field (none) (-); required: -
    // TODO: API-WHK-11 field Idempotency-Key (string (header)); required: No
    // TODO: API-WHK-11 field body (object); required: Yes
}
