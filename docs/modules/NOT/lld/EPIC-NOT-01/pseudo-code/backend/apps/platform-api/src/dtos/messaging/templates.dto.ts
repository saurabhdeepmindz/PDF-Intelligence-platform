/**
 * @file    templates.dto.ts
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
 * @pseudo-source docs/modules/NOT/lld/EPIC-NOT-01/pseudo-code/backend/apps/platform-api/src/dtos/messaging/templates.dto.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-NOT01-007
 * @subtask ST-NOT01-007-BE-04
 */

/**
 * TemplatesDto
 * Describes the shape of the data the contract carries.
 * In plain words: this says which fields a request or an answer may carry.
 *
 * @rtm      epic EPIC-NOT-01; stories US-NOT01-007; workflows W16; frd FR-122.1, FR-122.2, FR-122.3, FR-122.4, FR-122.5; contracts API-WHK-12, API-WHK-13
 * @story    US-NOT01-007
 * @contract API-WHK-12, API-WHK-13
 * @ac       AC-NOT-19, AC-NOT-20, AC-NOT-21, AC-NOT-22, AC-SEC-NOT-01, AC-SEC-NOT-02, AC-SEC-NOT-03, AC-SEC-NOT-04
 */
export class TemplatesDto {
    // TODO: fields of the templates dto: one per field of the contract request and response
    // TODO: API-WHK-12 field limit (integer (query)); required: No
    // TODO: API-WHK-12 field cursor (string (query)); required: No
    // TODO: API-WHK-13 field template_id (string (identifier)); required: Yes
    // TODO: API-WHK-13 field Idempotency-Key (string (header)); required: No
    // TODO: API-WHK-13 field body (object); required: Yes
}
