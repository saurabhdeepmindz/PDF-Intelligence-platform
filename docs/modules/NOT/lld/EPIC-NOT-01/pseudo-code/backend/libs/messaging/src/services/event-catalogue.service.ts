/**
 * @file    event-catalogue.service.ts
 * @module  EPIC-NOT-01 Notifications, events, e-mail and webhooks
 *
 * @description
 * Holds the business rules of the story. In plain words: this is where the rule of the story is carried out.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @lld           LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @lld-file      docs/modules/NOT/lld/EPIC-NOT-01/LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md
 * @pseudo-source docs/modules/NOT/lld/EPIC-NOT-01/pseudo-code/backend/libs/messaging/src/services/event-catalogue.service.ts
 * @lld-synced    v0.1
 * @status        pseudo
 *
 * @story   US-NOT01-002
 * @subtask ST-NOT01-002-BE-02
 */

/**
 * EventCatalogueService
 * Holds the business rules of the story.
 * In plain words: this is where the rule of the story is carried out.
 *
 * @rtm      epic EPIC-NOT-01; stories US-NOT01-002; workflows W16; frd FR-117.1, FR-117.2, FR-117.3, FR-117.4; contracts API-WHK-09
 * @story    US-NOT01-002
 * @contract API-WHK-09
 * @ac       AC-NOT-01, AC-NOT-02, AC-NOT-03, AC-NOT-04, AC-SEC-NOT-01, AC-SEC-NOT-02, AC-SEC-NOT-03, AC-SEC-NOT-04
 */
export class EventCatalogueService {
  /**
   * List event types.
   * In plain words: this is where the rule of the story is carried out; this step is "list event types".
   *
   * @story    US-NOT01-002
   * @subtask  ST-NOT01-002-BE-02
   * @contract API-WHK-09
   * @ac       AC-NOT-01, AC-NOT-02, AC-NOT-03, AC-NOT-04
   * @dependencies AccessGuard.canActivate, RequestValidator.validate, EventCatalogueRepository.list
   * @param   input - the request or the user's entry
   * @returns the result or the standard error
   */
  listEventTypes(input: unknown): unknown {
    // TODO: Guard checks role and tenant
    // TODO: validator checks every field
    // TODO: apply the rules of the story
    // TODO: read only this tenant's rows and page the result
    throw new Error('NOT_IMPLEMENTED');
  }

}
