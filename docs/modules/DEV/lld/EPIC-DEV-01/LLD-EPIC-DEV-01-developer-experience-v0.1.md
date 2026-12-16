# LLD - EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-DEV-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients |
| Module | M019 SDKs, APIs & Developer Experience |
| Stories | 12 (2 Frontend, 9 Backend, 1 Integration) |
| Contracts owned | 11 |
| Screens | PADM-20, PADM-21 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 43 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/developer` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/developer` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/developer/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/developer`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-DEV01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-DEV01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-DEV01-003 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-004 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-008 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-009 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-010 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-011 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-DEV01-012 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-DEV01-001 - Developer Portal screen (Frontend)

Contracts: owns none; uses API-DEV-02, API-DEV-05, API-DEV-06, API-DEV-07, API-DEV-01. Screens: PADM-20.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/developer/components/DeveloperPortalPage/DeveloperPortalPage.tsx | `DeveloperPortalPage`: render(), handleGuidesAndReference(), handleAppliesTo(), handleSandbox(), handleWhoMaySee(), renderRefusal(), maskSecret(), showLockedState() | US-DEV01-001 | API-DEV-02, API-DEV-05, API-DEV-06, API-DEV-07, API-DEV-01 | ST-DEV01-001-FE-01 |
| frontend/src/features/developer/hooks/useDeveloperPortal.ts | `useDeveloperPortal`: load(), submit(), reset() | US-DEV01-001 | API-DEV-02, API-DEV-05, API-DEV-06, API-DEV-07, API-DEV-01 | ST-DEV01-001-FE-02 |
| frontend/src/features/developer/services/developerportal.service.ts | `DeveloperPortalService`: one method per contract used (getRateLimits, listOauthClients, createOauthClient, deleteOauthClient, listApiVersions) | US-DEV01-001 | API-DEV-02, API-DEV-05, API-DEV-06, API-DEV-07, API-DEV-01 | ST-DEV01-001-FE-03 |
| frontend/src/features/developer/schemas/developerportal.schema.ts | `DeveloperPortalSchema`: comfort checks of the fields (the server decides) | US-DEV01-001 | - | ST-DEV01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DeveloperPortalPage.render | Draw the states of the HF page (HF-PADM-20-developer-portal.html states: Guides, Sandbox, Empty guides list, Reset a practice tenant); show only what the role may see | useDeveloperPortal.load |
| DeveloperPortalPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useDeveloperPortal.submit | Check comfort rules, send once, disable the button until the answer, show the result | DeveloperPortalService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as DeveloperPortalPage
  participant H as useDeveloperPortal
  participant A as DeveloperPortalService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-DEV01-002 - API Versions and Limits screen (Frontend)

Contracts: owns none; uses API-DEV-03, API-DEV-04. Screens: PADM-21.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | `APIVersionsAndLimitsPage`: render(), handleVersions(), handleEnds(), handleRateLimits(), handleDeprecationPolicy(), handleHeadersAndRepeats(), renderRefusal(), maskSecret(), showLockedState() | US-DEV01-002 | API-DEV-03, API-DEV-04 | ST-DEV01-002-FE-01 |
| frontend/src/features/developer/hooks/useAPIVersionsAndLimits.ts | `useAPIVersionsAndLimits`: load(), submit(), reset() | US-DEV01-002 | API-DEV-03, API-DEV-04 | ST-DEV01-002-FE-02 |
| frontend/src/features/developer/services/apiversionsandlimits.service.ts | `APIVersionsAndLimitsService`: one method per contract used (listPortalContent, updatePortalContent) | US-DEV01-002 | API-DEV-03, API-DEV-04 | ST-DEV01-002-FE-03 |
| frontend/src/features/developer/schemas/apiversionsandlimits.schema.ts | `APIVersionsAndLimitsSchema`: comfort checks of the fields (the server decides) | US-DEV01-002 | - | ST-DEV01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| APIVersionsAndLimitsPage.render | Draw the states of the HF page (HF-PADM-21-api-versions-and-limits.html states: Versions, Rate limits, Version ending soon); show only what the role may see | useAPIVersionsAndLimits.load |
| APIVersionsAndLimitsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAPIVersionsAndLimits.submit | Check comfort rules, send once, disable the button until the answer, show the result | APIVersionsAndLimitsService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as APIVersionsAndLimitsPage
  participant H as useAPIVersionsAndLimits
  participant A as APIVersionsAndLimitsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-DEV01-003 - Language SDKs: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/developer/src/services/language-sdks.rules.ts | `LanguageSDKsRules`: one method per requirement of the story (see the steps table) | US-DEV01-003 | - | ST-DEV01-003-BE-01 |
| backend/libs/developer/src/policies/language-sdks.policy.ts | `LanguageSDKsPolicy`: the decision of each rule, no I/O | US-DEV01-003 | - | ST-DEV01-003-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LanguageSDKsRules.checkFR143_1 | Apply requirement FR-143.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LanguageSDKsRules.checkFR143_2 | Apply requirement FR-143.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LanguageSDKsRules.checkFR143_3 | Apply requirement FR-143.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LanguageSDKsRules.checkFR143_4 | Apply requirement FR-143.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LanguageSDKsRules.checkFR143_5 | Apply requirement FR-143.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as LanguageSDKsRules
  participant P as LanguageSDKsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-DEV01-004 - REST API: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/developer/src/services/rest-api.rules.ts | `RESTAPIRules`: one method per requirement of the story (see the steps table) | US-DEV01-004 | - | ST-DEV01-004-BE-01 |
| backend/libs/developer/src/policies/rest-api.policy.ts | `RESTAPIPolicy`: the decision of each rule, no I/O | US-DEV01-004 | - | ST-DEV01-004-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RESTAPIRules.checkFR144_1 | Apply requirement FR-144.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RESTAPIRules.checkFR144_2 | Apply requirement FR-144.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RESTAPIRules.checkFR144_3 | Apply requirement FR-144.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RESTAPIRules.checkFR144_4 | Apply requirement FR-144.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| RESTAPIRules.checkFR144_5 | Apply requirement FR-144.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as RESTAPIRules
  participant P as RESTAPIPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-DEV01-005 - Embeddable UI components: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/developer/src/services/embeddable-ui-components.rules.ts | `EmbeddableUIComponentsRules`: one method per requirement of the story (see the steps table) | US-DEV01-005 | - | ST-DEV01-005-BE-01 |
| backend/libs/developer/src/policies/embeddable-ui-components.policy.ts | `EmbeddableUIComponentsPolicy`: the decision of each rule, no I/O | US-DEV01-005 | - | ST-DEV01-005-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EmbeddableUIComponentsRules.checkFR145_1 | Apply requirement FR-145.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddableUIComponentsRules.checkFR145_2 | Apply requirement FR-145.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddableUIComponentsRules.checkFR145_3 | Apply requirement FR-145.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddableUIComponentsRules.checkFR145_4 | Apply requirement FR-145.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as EmbeddableUIComponentsRules
  participant P as EmbeddableUIComponentsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-DEV01-006 - Embedded / in-process mode: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/developer/src/services/embedded-in-process-mode.rules.ts | `EmbeddedInProcessModeRules`: one method per requirement of the story (see the steps table) | US-DEV01-006 | - | ST-DEV01-006-BE-01 |
| backend/libs/developer/src/policies/embedded-in-process-mode.policy.ts | `EmbeddedInProcessModePolicy`: the decision of each rule, no I/O | US-DEV01-006 | - | ST-DEV01-006-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EmbeddedInProcessModeRules.checkFR146_1 | Apply requirement FR-146.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddedInProcessModeRules.checkFR146_2 | Apply requirement FR-146.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddedInProcessModeRules.checkFR146_3 | Apply requirement FR-146.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EmbeddedInProcessModeRules.checkFR146_4 | Apply requirement FR-146.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as EmbeddedInProcessModeRules
  participant P as EmbeddedInProcessModePolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-DEV01-007 - API keys & OAuth clients: server rules (Backend)

Contracts: owns API-ACC-09, API-ACC-10, API-ACC-12, API-ACC-11, API-DEV-05, API-DEV-06, API-DEV-07; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/developer/api-keys-oauth-clients.controller.ts | `APIKeysOAuthClientsController`: listApplicationKeys(), createApplicationKey(), revokeApplicationKey(), rotateApplicationKey(), listOauthClients(), createOauthClient(), deleteOauthClient() | US-DEV01-007 | API-ACC-09, API-ACC-10, API-ACC-12, API-ACC-11, API-DEV-05, API-DEV-06, API-DEV-07 | ST-DEV01-007-BE-01 |
| backend/libs/developer/src/services/api-keys-oauth-clients.service.ts | `APIKeysOAuthClientsService`: listApplicationKeys(), createApplicationKey(), revokeApplicationKey(), rotateApplicationKey(), listOauthClients(), createOauthClient(), deleteOauthClient() | US-DEV01-007 | API-ACC-09, API-ACC-10, API-ACC-12, API-ACC-11, API-DEV-05, API-DEV-06, API-DEV-07 | ST-DEV01-007-BE-02 |
| backend/libs/developer/src/repositories/api-keys-oauth-clients/contract.ts, database.ts, index.ts | `APIKeysOAuthClientsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DEV01-007 | - | ST-DEV01-007-BE-03 |
| backend/apps/platform-api/src/dtos/developer/api-keys-oauth-clients.dto.ts | `APIKeysOAuthClientsDto`: one request and one response shape per contract | US-DEV01-007 | API-ACC-09, API-ACC-10, API-ACC-12, API-ACC-11, API-DEV-05, API-DEV-06, API-DEV-07 | ST-DEV01-007-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| APIKeysOAuthClientsService.listApplicationKeys | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.list |
| APIKeysOAuthClientsService.createApplicationKey | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.save, AuditWriter.write |
| APIKeysOAuthClientsService.revokeApplicationKey | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.save, AuditWriter.write |
| APIKeysOAuthClientsService.rotateApplicationKey | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.save, AuditWriter.write |
| APIKeysOAuthClientsService.listOauthClients | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.list |
| APIKeysOAuthClientsService.createOauthClient | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.save, AuditWriter.write |
| APIKeysOAuthClientsService.deleteOauthClient | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, APIKeysOAuthClientsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as APIKeysOAuthClientsController
  participant G as AccessGuard
  participant S as APIKeysOAuthClientsService
  participant R as APIKeysOAuthClientsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/access/keys
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listApplicationKeys
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-DEV01-008 - Developer portal & docs: server rules (Backend)

Contracts: owns API-DEV-03, API-DEV-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts | `DeveloperPortalDocsController`: listPortalContent(), updatePortalContent() | US-DEV01-008 | API-DEV-03, API-DEV-04 | ST-DEV01-008-BE-01 |
| backend/libs/developer/src/services/developer-portal-docs.service.ts | `DeveloperPortalDocsService`: listPortalContent(), updatePortalContent() | US-DEV01-008 | API-DEV-03, API-DEV-04 | ST-DEV01-008-BE-02 |
| backend/libs/developer/src/repositories/developer-portal-docs/contract.ts, database.ts, index.ts | `DeveloperPortalDocsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DEV01-008 | - | ST-DEV01-008-BE-03 |
| backend/apps/platform-api/src/dtos/developer/developer-portal-docs.dto.ts | `DeveloperPortalDocsDto`: one request and one response shape per contract | US-DEV01-008 | API-DEV-03, API-DEV-04 | ST-DEV01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DeveloperPortalDocsService.listPortalContent | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, DeveloperPortalDocsRepository.list |
| DeveloperPortalDocsService.updatePortalContent | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, DeveloperPortalDocsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DeveloperPortalDocsController
  participant G as AccessGuard
  participant S as DeveloperPortalDocsService
  participant R as DeveloperPortalDocsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/developer/portal/content
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listPortalContent
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-DEV01-009 - API versioning & backward compatibility: server rules (Backend)

Contracts: owns API-DEV-01; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/developer/api-versioning-backward-compatibility.controller.ts | `APIVersioningBackwardCompatibilityController`: listApiVersions() | US-DEV01-009 | API-DEV-01 | ST-DEV01-009-BE-01 |
| backend/libs/developer/src/services/api-versioning-backward-compatibility.service.ts | `APIVersioningBackwardCompatibilityService`: listApiVersions() | US-DEV01-009 | API-DEV-01 | ST-DEV01-009-BE-02 |
| backend/libs/developer/src/repositories/api-versioning-backward-compatibility/contract.ts, database.ts, index.ts | `APIVersioningBackwardCompatibilityRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DEV01-009 | - | ST-DEV01-009-BE-03 |
| backend/apps/platform-api/src/dtos/developer/api-versioning-backward-compatibility.dto.ts | `APIVersioningBackwardCompatibilityDto`: one request and one response shape per contract | US-DEV01-009 | API-DEV-01 | ST-DEV01-009-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| APIVersioningBackwardCompatibilityService.listApiVersions | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, APIVersioningBackwardCompatibilityRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as APIVersioningBackwardCompatibilityController
  participant G as AccessGuard
  participant S as APIVersioningBackwardCompatibilityService
  participant R as APIVersioningBackwardCompatibilityRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/developer/versions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listApiVersions
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-DEV01-010 - CLI tool: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/developer/src/services/cli-tool.rules.ts | `CLIToolRules`: one method per requirement of the story (see the steps table) | US-DEV01-010 | - | ST-DEV01-010-BE-01 |
| backend/libs/developer/src/policies/cli-tool.policy.ts | `CLIToolPolicy`: the decision of each rule, no I/O | US-DEV01-010 | - | ST-DEV01-010-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CLIToolRules.checkFR150_1 | Apply requirement FR-150.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CLIToolRules.checkFR150_2 | Apply requirement FR-150.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CLIToolRules.checkFR150_3 | Apply requirement FR-150.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CLIToolRules.checkFR150_4 | Apply requirement FR-150.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as CLIToolRules
  participant P as CLIToolPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.11 US-DEV01-011 - Idempotency & rate-limit headers: server rules (Backend)

Contracts: owns API-DEV-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/developer/idempotency-rate-limit-headers.controller.ts | `IdempotencyRateLimitHeadersController`: getRateLimits() | US-DEV01-011 | API-DEV-02 | ST-DEV01-011-BE-01 |
| backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | `IdempotencyRateLimitHeadersService`: getRateLimits() | US-DEV01-011 | API-DEV-02 | ST-DEV01-011-BE-02 |
| backend/libs/developer/src/repositories/idempotency-rate-limit-headers/contract.ts, database.ts, index.ts | `IdempotencyRateLimitHeadersRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-DEV01-011 | - | ST-DEV01-011-BE-03 |
| backend/apps/platform-api/src/dtos/developer/idempotency-rate-limit-headers.dto.ts | `IdempotencyRateLimitHeadersDto`: one request and one response shape per contract | US-DEV01-011 | API-DEV-02 | ST-DEV01-011-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IdempotencyRateLimitHeadersService.getRateLimits | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, IdempotencyRateLimitHeadersRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as IdempotencyRateLimitHeadersController
  participant G as AccessGuard
  participant S as IdempotencyRateLimitHeadersService
  participant R as IdempotencyRateLimitHeadersRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/developer/limits
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getRateLimits
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.12 US-DEV01-012 - Check access, input limits and audit of developer portal, api versions, limits and oauth clients end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/dev/test_security.py | `DeveloperSecurityPack`: runs the security cases against every operation of the epic | US-DEV01-012 | all of the epic | ST-DEV01-012-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DeveloperSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-ACC-09 | listApplicationKeys | GET /api/v1/access/keys | US-DEV01-007 | consuming applications and SDK |
| API-ACC-10 | createApplicationKey | POST /api/v1/access/keys | US-DEV01-007 | consuming applications and SDK |
| API-ACC-12 | revokeApplicationKey | DELETE /api/v1/access/keys/{key_id} | US-DEV01-007 | consuming applications and SDK |
| API-ACC-11 | rotateApplicationKey | POST /api/v1/access/keys/{key_id}/rotate | US-DEV01-007 | consuming applications and SDK |
| API-DEV-02 | getRateLimits | GET /api/v1/developer/limits | US-DEV01-011 | US-DEV01-001 |
| API-DEV-05 | listOauthClients | GET /api/v1/developer/oauth-clients | US-DEV01-007 | US-DEV01-001 |
| API-DEV-06 | createOauthClient | POST /api/v1/developer/oauth-clients | US-DEV01-007 | US-DEV01-001 |
| API-DEV-07 | deleteOauthClient | DELETE /api/v1/developer/oauth-clients/{client_id} | US-DEV01-007 | US-DEV01-001 |
| API-DEV-03 | listPortalContent | GET /api/v1/developer/portal/content | US-DEV01-008 | US-DEV01-002 |
| API-DEV-04 | updatePortalContent | PUT /api/v1/developer/portal/content/{page_id} | US-DEV01-008 | US-DEV01-002 |
| API-DEV-01 | listApiVersions | GET /api/v1/developer/versions | US-DEV01-009 | US-DEV01-001 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-DEV01-007 · API-ACC-09, API-ACC-10 | AccessGuard.canActivate | ST-DEV01-007-BE-01 | AC-SEC-DEV-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-DEV01-008 · API-DEV-03, API-DEV-04 | AccessGuard.canActivate | ST-DEV01-008-BE-01 | AC-SEC-PADM-20-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-DEV01-008 · API-DEV-03, API-DEV-04 | TenantScopeFilter.apply | ST-DEV01-008-BE-01 | AC-SEC-PADM-20-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-DEV01-009 · API-DEV-01 | AccessGuard.canActivate | ST-DEV01-009-BE-01 | AC-SEC-PADM-21-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-DEV01-009 · API-DEV-01 | TenantScopeFilter.apply | ST-DEV01-009-BE-01 | AC-SEC-PADM-21-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-DEV01-007 · API-ACC-09, API-ACC-10 | RequestValidator.validate | ST-DEV01-007-BE-02 | AC-SEC-DEV-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-DEV01-008 · API-DEV-03, API-DEV-04 | RequestValidator.validate | ST-DEV01-008-BE-02 | AC-SEC-PADM-20-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-DEV01-009 · API-DEV-01 | RequestValidator.validate | ST-DEV01-009-BE-02 | AC-SEC-PADM-21-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-DEV01-007 · API-ACC-09, API-ACC-10 | RateLimiter.check | ST-DEV01-007-BE-02 | AC-SEC-DEV-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-DEV01-008 · API-DEV-03, API-DEV-04 | IdempotencyInterceptor.intercept | ST-DEV01-008-BE-02 | AC-SEC-PADM-20-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-DEV01-009 · API-DEV-01 | IdempotencyInterceptor.intercept | ST-DEV01-009-BE-02 | AC-SEC-PADM-21-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-DEV01-007 · API-ACC-09, API-ACC-10 | AuditWriter.write | ST-DEV01-007-BE-02 | AC-SEC-DEV-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-DEV01-008 · API-DEV-03, API-DEV-04 | AuditWriter.write | ST-DEV01-008-BE-02 | AC-SEC-PADM-20-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-DEV01-009 · API-DEV-01 | AuditWriter.write | ST-DEV01-009-BE-02 | AC-SEC-PADM-21-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, rate limiter | Built before this epic in the build order | Baseline merged in sprint 1 |
| Identity (application keys and OAuth clients) | INTERNAL-CONFIRMED | EPIC-IDN-01 | createApplicationKey (API-ACC-10) | Built before this epic in the build order | Identity epic merged |
| API contract and SDKs | INTERNAL-TBD-Future | SDK epics (later stream) | packages/api-contract | Fake or in-memory stand-in behind the same interface | SDK stream starts |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-DEV01-003 - Language SDKs: platform rules | Platform rules, no route of its own |
| 2 | US-DEV01-004 - REST API: platform rules | Platform rules, no route of its own |
| 3 | US-DEV01-005 - Embeddable UI components: platform rules | Platform rules, no route of its own |
| 4 | US-DEV01-006 - Embedded / in-process mode: platform rules | Platform rules, no route of its own |
| 5 | US-DEV01-007 - API keys & OAuth clients: server rules | Owns the contracts the screens use |
| 6 | US-DEV01-008 - Developer portal & docs: server rules | Owns the contracts the screens use |
| 7 | US-DEV01-009 - API versioning & backward compatibility: server rules | Owns the contracts the screens use |
| 8 | US-DEV01-010 - CLI tool: platform rules | Platform rules, no route of its own |
| 9 | US-DEV01-011 - Idempotency & rate-limit headers: server rules | Owns the contracts the screens use |
| 10 | US-DEV01-001 - Developer Portal screen | Uses the contracts built before |
| 11 | US-DEV01-002 - API Versions and Limits screen | Uses the contracts built before |
| 12 | US-DEV01-012 - Check access, input limits and audit of developer portal, api versions, limits and oauth clients end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 49 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 33 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 16 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 18 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 26 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 7 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W21, W33 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-20 Who may see | Is the developer portal public? (CQ-17) | Customer (KCHSL) |
| PADM-20 | Portal access is not agreed. | Product owner and KCHSL |
| PADM-20 | Not drawn: Sandbox limits | Product owner |
| PADM-21 Deprecation policy | How long is an old version supported, and what are the limits? (CQ-18) | Customer (KCHSL) |
| PADM-21 | The support period is not agreed. | Product owner and KCHSL |
| PADM-21 | Not drawn: Warning to developers | Product owner |
| W21 | Assumed - confirm: the developer has no console role and works only through the portal and the credential given. | Customer (KCHSL) |
| W21 | Assumed - confirm: SDKs are used here once available; the first step is the REST API. | Customer (KCHSL) |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R27, Sprint S51; 14 Dec 2026

Story US-DEV01-007 (application keys and OAuth clients) was built as the first code of module DEV.

| Where | Added or decided | Why |
|---|---|---|
| ApiKeysOauthClientsService | List, make, rotate, end keys; list, make, delete OAuth clients; secret once | AC-DEV-19 to AC-DEV-23 |
| Table oauth_clients | Clients per tenant; secret hash only | AC-SEC-DEV-01 |
| Routes | Seven routes under /access/keys and /developer/oauth-clients | API-ACC-09 to 12, API-DEV-05 to 07 |
| Not built here | Screens, OAuth token flow | Screen stories |

### 13.2 Release R27, Sprint S52; 14 Dec 2026

Stories US-DEV01-009 and US-DEV01-011 were built as two small services without tables.

| Where | Added or decided | Why |
|---|---|---|
| ApiVersioningBackwardCompatibilityService | List versions with notice and change log | AC-DEV-25, AC-DEV-26 |
| IdempotencyRateLimitHeadersService | Show request limit of the plan, window, headers, repeat window | AC-DEV-31 to AC-DEV-33 |
| Routes | GET /developer/versions, GET /developer/limits; right developer:read | API-DEV-01, API-DEV-02 |
| Not built here | Applying the limit, repeat store, screens | Later |

### 13.3 Release R28, Sprint S53; 14 Dec 2026

Story US-DEV01-008 (developer portal pages) was built on a new table.

| Where | Added or decided | Why |
|---|---|---|
| DeveloperPortalDocsService | List pages; change a page (platform administrator), version check, repeat-safe, audit | AC-DEV-24, AC-SEC-PADM-20-04, AC-SEC-PADM-20-05 |
| Table portal_pages | Pages shared by every tenant; five first pages by migration | AC-DEV-24 |
| Routes | GET and PUT /developer/portal/content; rights portal:read, portal:write | API-DEV-03, API-DEV-04 |
| Not built here | Screens, sandbox, generated reference | Later |

### 13.4 Release R28, Sprint S54; 14 Dec 2026

Story US-DEV01-012 (the epic security pack) was built as tests only. The skeleton in the pseudo-code mirror is kept as the design; the built pack is in `tests/security/dev/`.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/dev/test_dev_security.py` | One parametrised sweep over 11 operations for each caller type plus isolation, input, secret-once, repeat-safe, size, recording and error-shape cases and one journey | AC-SEC-DEV-01 to 04, AC-SEC-PADM-20-01 to 05, AC-SEC-PADM-21-01 to 05 |
| Skipped cases | 429, with a named owner | Pending since the TEN pack |
| Not built here | Screens, SDKs, command line (platform stories) | Later |
