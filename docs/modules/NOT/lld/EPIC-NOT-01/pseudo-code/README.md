# Pseudo-code of EPIC-NOT-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-NOT-01-notifications-and-webhooks-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | NotificationsAndWebhooksPage | US-NOT01-001 | ST-NOT01-001-FE-01 |
| frontend/src/features/settings/hooks/useNotificationsAndWebhooks.ts | useNotificationsAndWebhooks | US-NOT01-001 | ST-NOT01-001-FE-02 |
| frontend/src/features/settings/services/notificationsandwebhooks.service.ts | NotificationsAndWebhooksService | US-NOT01-001 | ST-NOT01-001-FE-03 |
| frontend/src/features/settings/schemas/notificationsandwebhooks.schema.ts | NotificationsAndWebhooksSchema | US-NOT01-001 | ST-NOT01-001-FE-04 |
| backend/apps/platform-api/src/controllers/messaging/event-catalogue.controller.ts | EventCatalogueController | US-NOT01-002 | ST-NOT01-002-BE-01 |
| backend/libs/messaging/src/services/event-catalogue.service.ts | EventCatalogueService | US-NOT01-002 | ST-NOT01-002-BE-02 |
| backend/libs/messaging/src/repositories/event-catalogue/contract.ts | EventCatalogueRepository | US-NOT01-002 | ST-NOT01-002-BE-03 |
| backend/libs/messaging/src/repositories/event-catalogue/database.ts | EventCatalogueRepository | US-NOT01-002 | ST-NOT01-002-BE-03 |
| backend/libs/messaging/src/repositories/event-catalogue/index.ts | barrel | US-NOT01-002 | ST-NOT01-002-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/event-catalogue.dto.ts | EventCatalogueDto | US-NOT01-002 | ST-NOT01-002-BE-04 |
| ai/libs/queues/event_catalogue_step.py | EventCatalogueStep | US-NOT01-002 | ST-NOT01-002-BE-05 |
| backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts | WebhooksController | US-NOT01-003 | ST-NOT01-003-BE-01 |
| backend/libs/messaging/src/services/webhooks.service.ts | WebhooksService | US-NOT01-003 | ST-NOT01-003-BE-02 |
| backend/libs/messaging/src/repositories/webhooks/contract.ts | WebhooksRepository | US-NOT01-003 | ST-NOT01-003-BE-03 |
| backend/libs/messaging/src/repositories/webhooks/database.ts | WebhooksRepository | US-NOT01-003 | ST-NOT01-003-BE-03 |
| backend/libs/messaging/src/repositories/webhooks/index.ts | barrel | US-NOT01-003 | ST-NOT01-003-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/webhooks.dto.ts | WebhooksDto | US-NOT01-003 | ST-NOT01-003-BE-04 |
| ai/libs/queues/webhooks_step.py | WebhooksStep | US-NOT01-003 | ST-NOT01-003-BE-05 |
| backend/libs/messaging/src/services/built-in-channels.rules.ts | BuiltInChannelsRules | US-NOT01-004 | ST-NOT01-004-BE-01 |
| backend/libs/messaging/src/policies/built-in-channels.policy.ts | BuiltInChannelsPolicy | US-NOT01-004 | ST-NOT01-004-BE-02 |
| ai/libs/queues/built_in_channels_step.py | BuiltInChannelsStep | US-NOT01-004 | ST-NOT01-004-BE-03 |
| backend/libs/messaging/src/services/host-notification-hand-off.rules.ts | HostNotificationHandOffRules | US-NOT01-005 | ST-NOT01-005-BE-01 |
| backend/libs/messaging/src/policies/host-notification-hand-off.policy.ts | HostNotificationHandOffPolicy | US-NOT01-005 | ST-NOT01-005-BE-02 |
| ai/libs/queues/host_notification_hand_off_step.py | HostNotificationHandOffStep | US-NOT01-005 | ST-NOT01-005-BE-03 |
| backend/apps/platform-api/src/controllers/messaging/user-preferences.controller.ts | UserPreferencesController | US-NOT01-006 | ST-NOT01-006-BE-01 |
| backend/libs/messaging/src/services/user-preferences.service.ts | UserPreferencesService | US-NOT01-006 | ST-NOT01-006-BE-02 |
| backend/libs/messaging/src/repositories/user-preferences/contract.ts | UserPreferencesRepository | US-NOT01-006 | ST-NOT01-006-BE-03 |
| backend/libs/messaging/src/repositories/user-preferences/database.ts | UserPreferencesRepository | US-NOT01-006 | ST-NOT01-006-BE-03 |
| backend/libs/messaging/src/repositories/user-preferences/index.ts | barrel | US-NOT01-006 | ST-NOT01-006-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/user-preferences.dto.ts | UserPreferencesDto | US-NOT01-006 | ST-NOT01-006-BE-04 |
| ai/libs/queues/user_preferences_step.py | UserPreferencesStep | US-NOT01-006 | ST-NOT01-006-BE-05 |
| backend/apps/platform-api/src/controllers/messaging/templates.controller.ts | TemplatesController | US-NOT01-007 | ST-NOT01-007-BE-01 |
| backend/libs/messaging/src/services/templates.service.ts | TemplatesService | US-NOT01-007 | ST-NOT01-007-BE-02 |
| backend/libs/messaging/src/repositories/templates/contract.ts | TemplatesRepository | US-NOT01-007 | ST-NOT01-007-BE-03 |
| backend/libs/messaging/src/repositories/templates/database.ts | TemplatesRepository | US-NOT01-007 | ST-NOT01-007-BE-03 |
| backend/libs/messaging/src/repositories/templates/index.ts | barrel | US-NOT01-007 | ST-NOT01-007-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/templates.dto.ts | TemplatesDto | US-NOT01-007 | ST-NOT01-007-BE-04 |
| ai/libs/queues/templates_step.py | TemplatesStep | US-NOT01-007 | ST-NOT01-007-BE-05 |
| backend/libs/messaging/src/services/digests.rules.ts | DigestsRules | US-NOT01-008 | ST-NOT01-008-BE-01 |
| backend/libs/messaging/src/policies/digests.policy.ts | DigestsPolicy | US-NOT01-008 | ST-NOT01-008-BE-02 |
| ai/libs/queues/digests_step.py | DigestsStep | US-NOT01-008 | ST-NOT01-008-BE-03 |
| tests/security/not/test_security.py | MessagingSecurityPack | US-NOT01-009 | ST-NOT01-009-IN-01 |
