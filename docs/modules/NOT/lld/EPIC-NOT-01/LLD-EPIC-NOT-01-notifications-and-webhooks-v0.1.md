# LLD - EPIC-NOT-01 Notifications, events, e-mail and webhooks

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-NOT-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-NOT-01 Notifications, events, e-mail and webhooks |
| Module | M015 Notifications & Events |
| Stories | 9 (1 Frontend, 7 Backend, 1 Integration) |
| Contracts owned | 13 |
| Screens | TADM-26 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 42 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

## 2. Approach in plain words

- **Reuse first.** The shared security parts (access guard, validator, audit writer and the rest) are built once in the Security Baseline epic and only reused here.
- **Thin controllers.** A controller has the route, the guard, the request shape and one call to a service. Rules live in services and policies; only the repository touches PostgreSQL.
- **One owner per contract.** The Backend story that owns a contract builds it; Frontend stories use it by ID.
- **Small classes.** A service that would pass 250 lines, or 30 lines in one method, is split here, before it is written.
- **Assume, never block.** Work owned by another epic is reached through a named interface with a stand-in (section 8).
- Class and file names below are suggestions; the sub-task step may rename them in agreement with this document.

## 3. Reuse and change register

| Item | Platform or domain | Action | Note |
|---|---|---|---|
| Back-end library `backend/libs/messaging` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/settings` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/queues` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `OutboundClient` - Call an outside address with a timeout, an allow-list and no internal detail in errors | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/outbound-client.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/messaging/` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/messaging`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract. Python classes work through `platform_client`.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
  PY[Python step classes] -->|platform_client| CT
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-NOT01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-NOT01-002 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | none | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-003 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-004 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-005 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-006 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-007 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-008 | `webhook_endpoints`, `notifications`, `webhook_deliveries` | `webhook_endpoints`, `notifications`, `webhook_deliveries` | Every row carries the tenant identifier; changes in one transaction |
| US-NOT01-009 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-NOT01-001 - Notifications and Webhooks screen (Frontend)

Contracts: owns none; uses API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06. Screens: TADM-26.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | `NotificationsAndWebhooksPage`: render(), handleWebhooks(), handleDeliveries(), handleChannels(), handleSendOrHandOver(), handleWording(), renderRefusal(), maskSecret(), showLockedState() | US-NOT01-001 | API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-001-FE-01 |
| frontend/src/features/settings/hooks/useNotificationsAndWebhooks.ts | `useNotificationsAndWebhooks`: load(), submit(), reset() | US-NOT01-001 | API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-001-FE-02 |
| frontend/src/features/settings/services/notificationsandwebhooks.service.ts | `NotificationsAndWebhooksService`: one method per contract used (registerWebhook, listWebhooks, listEventTypes, getWebhook, updateWebhook, deleteWebhook, listWebhookDeliveries, resendWebhookDelivery, testWebhook) | US-NOT01-001 | API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-001-FE-03 |
| frontend/src/features/settings/schemas/notificationsandwebhooks.schema.ts | `NotificationsAndWebhooksSchema`: comfort checks of the fields (the server decides) | US-NOT01-001 | - | ST-NOT01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| NotificationsAndWebhooksPage.render | Draw the states of the HF page (HF-TADM-26-notifications-and-webhooks.html states: Webhooks, Channels, Wording, Add a webhook, Signing secret shown once, Test event result); show only what the role may see | useNotificationsAndWebhooks.load |
| NotificationsAndWebhooksPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useNotificationsAndWebhooks.submit | Check comfort rules, send once, disable the button until the answer, show the result | NotificationsAndWebhooksService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as NotificationsAndWebhooksPage
  participant H as useNotificationsAndWebhooks
  participant A as NotificationsAndWebhooksService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-NOT01-002 - Event catalogue: server rules (Backend)

Contracts: owns API-WHK-09; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/messaging/event-catalogue.controller.ts | `EventCatalogueController`: listEventTypes() | US-NOT01-002 | API-WHK-09 | ST-NOT01-002-BE-01 |
| backend/libs/messaging/src/services/event-catalogue.service.ts | `EventCatalogueService`: listEventTypes() | US-NOT01-002 | API-WHK-09 | ST-NOT01-002-BE-02 |
| backend/libs/messaging/src/repositories/event-catalogue/contract.ts, database.ts, index.ts | `EventCatalogueRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-NOT01-002 | - | ST-NOT01-002-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/event-catalogue.dto.ts | `EventCatalogueDto`: one request and one response shape per contract | US-NOT01-002 | API-WHK-09 | ST-NOT01-002-BE-04 |
| {blue}ai/libs/queues/event_catalogue_step.py{/blue} | {blue}`EventCatalogueStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-002 | - | ST-NOT01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EventCatalogueService.listEventTypes | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, EventCatalogueRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as EventCatalogueController
  participant G as AccessGuard
  participant S as EventCatalogueService
  participant R as EventCatalogueRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/webhooks/events
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listEventTypes
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-NOT01-003 - Webhooks: server rules (Backend)

Contracts: owns API-WHK-01, API-WHK-02, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/messaging/webhooks.controller.ts | `WebhooksController`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), deleteWebhook(), listWebhookDeliveries(), resendWebhookDelivery(), testWebhook() | US-NOT01-003 | API-WHK-01, API-WHK-02, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-003-BE-01 |
| backend/libs/messaging/src/services/webhooks.service.ts | `WebhooksService`: registerWebhook(), listWebhooks(), getWebhook(), updateWebhook(), deleteWebhook(), listWebhookDeliveries(), resendWebhookDelivery(), testWebhook() | US-NOT01-003 | API-WHK-01, API-WHK-02, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-003-BE-02 |
| backend/libs/messaging/src/repositories/webhooks/contract.ts, database.ts, index.ts | `WebhooksRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-NOT01-003 | - | ST-NOT01-003-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/webhooks.dto.ts | `WebhooksDto`: one request and one response shape per contract | US-NOT01-003 | API-WHK-01, API-WHK-02, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 | ST-NOT01-003-BE-04 |
| {blue}ai/libs/queues/webhooks_step.py{/blue} | {blue}`WebhooksStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-003 | - | ST-NOT01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| WebhooksService.registerWebhook | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.save, AuditWriter.write |
| WebhooksService.listWebhooks | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.list |
| WebhooksService.getWebhook | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.list |
| WebhooksService.updateWebhook | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.save, AuditWriter.write |
| WebhooksService.deleteWebhook | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.save, AuditWriter.write |
| WebhooksService.listWebhookDeliveries | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.list |
| WebhooksService.resendWebhookDelivery | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.save, AuditWriter.write |
| WebhooksService.testWebhook | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WebhooksRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as WebhooksController
  participant G as AccessGuard
  participant S as WebhooksService
  participant R as WebhooksRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/webhooks
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: registerWebhook
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-NOT01-004 - Built-in channels: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/messaging/src/services/built-in-channels.rules.ts | `BuiltInChannelsRules`: one method per requirement of the story (see the steps table) | US-NOT01-004 | - | ST-NOT01-004-BE-01 |
| backend/libs/messaging/src/policies/built-in-channels.policy.ts | `BuiltInChannelsPolicy`: the decision of each rule, no I/O | US-NOT01-004 | - | ST-NOT01-004-BE-02 |
| {blue}ai/libs/queues/built_in_channels_step.py{/blue} | {blue}`BuiltInChannelsStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-004 | - | ST-NOT01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| BuiltInChannelsRules.checkFR119_1 | Apply requirement FR-119.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BuiltInChannelsRules.checkFR119_2 | Apply requirement FR-119.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BuiltInChannelsRules.checkFR119_3 | Apply requirement FR-119.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BuiltInChannelsRules.checkFR119_4 | Apply requirement FR-119.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BuiltInChannelsRules.checkFR119_5 | Apply requirement FR-119.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as BuiltInChannelsRules
  participant P as BuiltInChannelsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-NOT01-005 - Host notification hand-off: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/messaging/src/services/host-notification-hand-off.rules.ts | `HostNotificationHandOffRules`: one method per requirement of the story (see the steps table) | US-NOT01-005 | - | ST-NOT01-005-BE-01 |
| backend/libs/messaging/src/policies/host-notification-hand-off.policy.ts | `HostNotificationHandOffPolicy`: the decision of each rule, no I/O | US-NOT01-005 | - | ST-NOT01-005-BE-02 |
| {blue}ai/libs/queues/host_notification_hand_off_step.py{/blue} | {blue}`HostNotificationHandOffStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-005 | - | ST-NOT01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HostNotificationHandOffRules.checkFR120_1 | Apply requirement FR-120.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HostNotificationHandOffRules.checkFR120_2 | Apply requirement FR-120.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HostNotificationHandOffRules.checkFR120_3 | Apply requirement FR-120.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HostNotificationHandOffRules.checkFR120_4 | Apply requirement FR-120.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HostNotificationHandOffRules
  participant P as HostNotificationHandOffPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-NOT01-006 - User preferences: server rules (Backend)

Contracts: owns API-WHK-10, API-WHK-11; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/messaging/user-preferences.controller.ts | `UserPreferencesController`: getNotificationPreferences(), updateNotificationPreferences() | US-NOT01-006 | API-WHK-10, API-WHK-11 | ST-NOT01-006-BE-01 |
| backend/libs/messaging/src/services/user-preferences.service.ts | `UserPreferencesService`: getNotificationPreferences(), updateNotificationPreferences() | US-NOT01-006 | API-WHK-10, API-WHK-11 | ST-NOT01-006-BE-02 |
| backend/libs/messaging/src/repositories/user-preferences/contract.ts, database.ts, index.ts | `UserPreferencesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-NOT01-006 | - | ST-NOT01-006-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/user-preferences.dto.ts | `UserPreferencesDto`: one request and one response shape per contract | US-NOT01-006 | API-WHK-10, API-WHK-11 | ST-NOT01-006-BE-04 |
| {blue}ai/libs/queues/user_preferences_step.py{/blue} | {blue}`UserPreferencesStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-006 | - | ST-NOT01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UserPreferencesService.getNotificationPreferences | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, UserPreferencesRepository.list |
| UserPreferencesService.updateNotificationPreferences | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, UserPreferencesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as UserPreferencesController
  participant G as AccessGuard
  participant S as UserPreferencesService
  participant R as UserPreferencesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/webhooks/notifications/preferences
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getNotificationPreferences
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-NOT01-007 - Templates: server rules (Backend)

Contracts: owns API-WHK-12, API-WHK-13; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/messaging/templates.controller.ts | `TemplatesController`: listNotificationTemplates(), updateNotificationTemplate() | US-NOT01-007 | API-WHK-12, API-WHK-13 | ST-NOT01-007-BE-01 |
| backend/libs/messaging/src/services/templates.service.ts | `TemplatesService`: listNotificationTemplates(), updateNotificationTemplate() | US-NOT01-007 | API-WHK-12, API-WHK-13 | ST-NOT01-007-BE-02 |
| backend/libs/messaging/src/repositories/templates/contract.ts, database.ts, index.ts | `TemplatesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-NOT01-007 | - | ST-NOT01-007-BE-03 |
| backend/apps/platform-api/src/dtos/messaging/templates.dto.ts | `TemplatesDto`: one request and one response shape per contract | US-NOT01-007 | API-WHK-12, API-WHK-13 | ST-NOT01-007-BE-04 |
| {blue}ai/libs/queues/templates_step.py{/blue} | {blue}`TemplatesStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-007 | - | ST-NOT01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TemplatesService.listNotificationTemplates | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TemplatesRepository.list |
| TemplatesService.updateNotificationTemplate | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TemplatesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TemplatesController
  participant G as AccessGuard
  participant S as TemplatesService
  participant R as TemplatesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/webhooks/notifications/templates
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listNotificationTemplates
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-NOT01-008 - Digests: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/messaging/src/services/digests.rules.ts | `DigestsRules`: one method per requirement of the story (see the steps table) | US-NOT01-008 | - | ST-NOT01-008-BE-01 |
| backend/libs/messaging/src/policies/digests.policy.ts | `DigestsPolicy`: the decision of each rule, no I/O | US-NOT01-008 | - | ST-NOT01-008-BE-02 |
| {blue}ai/libs/queues/digests_step.py{/blue} | {blue}`DigestsStep`: run() (works through platform_client; never touches the database){/blue} | US-NOT01-008 | - | ST-NOT01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DigestsRules.checkFR123_1 | Apply requirement FR-123.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DigestsRules.checkFR123_2 | Apply requirement FR-123.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DigestsRules.checkFR123_3 | Apply requirement FR-123.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DigestsRules.checkFR123_4 | Apply requirement FR-123.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DigestsRules
  participant P as DigestsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-NOT01-009 - Check access, input limits and audit of notifications, events, e-mail and webhooks end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/not/test_security.py | `MessagingSecurityPack`: runs the security cases against every operation of the epic | US-NOT01-009 | all of the epic | ST-NOT01-009-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MessagingSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

```mermaid
sequenceDiagram
  participant Q as QA engineer
  participant T as SecurityPack
  participant API as platform-api
  participant D as Test data
  Q->>T: run
  T->>D: seed
  T->>API: calls per caller type
  API-->>T: answers
  T->>D: reset
  T-->>Q: results
```

## 7. Contract ownership

| Contract | Operation | Method and path | Owner story | Used by |
|---|---|---|---|---|
| API-WHK-01 | registerWebhook | POST /api/v1/webhooks | US-NOT01-003 | US-NOT01-001 |
| API-WHK-02 | listWebhooks | GET /api/v1/webhooks | US-NOT01-003 | US-NOT01-001 |
| API-WHK-09 | listEventTypes | GET /api/v1/webhooks/events | US-NOT01-002 | US-NOT01-001 |
| API-WHK-10 | getNotificationPreferences | GET /api/v1/webhooks/notifications/preferences | US-NOT01-006 | consuming applications and SDK |
| API-WHK-11 | updateNotificationPreferences | PUT /api/v1/webhooks/notifications/preferences | US-NOT01-006 | consuming applications and SDK |
| API-WHK-12 | listNotificationTemplates | GET /api/v1/webhooks/notifications/templates | US-NOT01-007 | consuming applications and SDK |
| API-WHK-13 | updateNotificationTemplate | PUT /api/v1/webhooks/notifications/templates/{template_id} | US-NOT01-007 | consuming applications and SDK |
| API-WHK-03 | getWebhook | GET /api/v1/webhooks/{webhook_id} | US-NOT01-003 | US-NOT01-001 |
| API-WHK-04 | updateWebhook | PATCH /api/v1/webhooks/{webhook_id} | US-NOT01-003 | US-NOT01-001 |
| API-WHK-05 | deleteWebhook | DELETE /api/v1/webhooks/{webhook_id} | US-NOT01-003 | US-NOT01-001 |
| API-WHK-07 | listWebhookDeliveries | GET /api/v1/webhooks/{webhook_id}/deliveries | US-NOT01-003 | US-NOT01-001 |
| API-WHK-08 | resendWebhookDelivery | POST /api/v1/webhooks/{webhook_id}/deliveries/{delivery_id}/resend | US-NOT01-003 | US-NOT01-001 |
| API-WHK-06 | testWebhook | POST /api/v1/webhooks/{webhook_id}/test | US-NOT01-003 | US-NOT01-001 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-NOT01-002 · API-WHK-09 | AccessGuard.canActivate | ST-NOT01-002-BE-01 | AC-SEC-NOT-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-NOT01-003 · API-WHK-01, API-WHK-02 | AccessGuard.canActivate | ST-NOT01-003-BE-01 | AC-SEC-TADM-26-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-NOT01-003 · API-WHK-01, API-WHK-02 | TenantScopeFilter.apply | ST-NOT01-003-BE-01 | AC-SEC-TADM-26-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-NOT01-002 · API-WHK-09 | RequestValidator.validate | ST-NOT01-002-BE-02 | AC-SEC-NOT-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-NOT01-003 · API-WHK-01, API-WHK-02 | RequestValidator.validate | ST-NOT01-003-BE-02 | AC-SEC-TADM-26-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-NOT01-002 · API-WHK-09 | RateLimiter.check | ST-NOT01-002-BE-02 | AC-SEC-NOT-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-NOT01-003 · API-WHK-01, API-WHK-02 | IdempotencyInterceptor.intercept | ST-NOT01-003-BE-02 | AC-SEC-TADM-26-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-NOT01-002 · API-WHK-09 | AuditWriter.write | ST-NOT01-002-BE-02 | AC-SEC-NOT-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-NOT01-003 · API-WHK-01, API-WHK-02 | AuditWriter.write | ST-NOT01-003-BE-02 | AC-SEC-TADM-26-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-NOT01-003 · API-WHK-01, API-WHK-02 | OutboundClient.call | ST-NOT01-003-BE-02 | AC-SEC-TADM-26-06 | Reuse OutboundClient (LLD of EPIC-PLT-00) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Webhook signer, outside-call client | Built before this epic in the build order | Baseline merged in sprint 1 |
| Mail relay (Amazon SES or customer SMTP) | EXTERNAL-CONFIRMED | - | Port in libs/mail; channels open (CQ-23) | Real service or the test-data scripts | Customer confirms channels |
| Message broker | EXTERNAL-CONFIRMED | - | Event publisher and outbox in libs/messaging | Real service or the test-data scripts | Broker chosen in the deployment epic |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-FBK-01 | Notifications (INTERNAL-TBD-Future) | Event on new feedback |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-NOT01-002 - Event catalogue: server rules | Owns the contracts the screens use |
| 2 | US-NOT01-003 - Webhooks: server rules | Owns the contracts the screens use |
| 3 | US-NOT01-004 - Built-in channels: platform rules | Platform rules, no route of its own |
| 4 | US-NOT01-005 - Host notification hand-off: platform rules | Platform rules, no route of its own |
| 5 | US-NOT01-006 - User preferences: server rules | Owns the contracts the screens use |
| 6 | US-NOT01-007 - Templates: server rules | Owns the contracts the screens use |
| 7 | US-NOT01-008 - Digests: platform rules | Platform rules, no route of its own |
| 8 | US-NOT01-001 - Notifications and Webhooks screen | Uses the contracts built before |
| 9 | US-NOT01-009 - Check access, input limits and audit of notifications, events, e-mail and webhooks end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 32 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 26 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 6 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 22 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 24 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 9 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W16 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| TADM-26 Channels | Which channels at the start, and how many retries? (CQ-23) | Customer (KCHSL) |
| TADM-26 | The channels to start with are not agreed. | Product owner and KCHSL |
| TADM-26 | Not drawn: Retry spacing | Product owner |
| W16 | Assumed - confirm: the number of retries and the waiting time between them. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |