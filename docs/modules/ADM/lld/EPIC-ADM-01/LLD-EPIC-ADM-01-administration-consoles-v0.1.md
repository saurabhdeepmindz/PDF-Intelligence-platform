# LLD - EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-ADM-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings |
| Module | M023 Administration Console |
| Stories | 10 (4 Frontend, 5 Backend, 1 Integration) |
| Contracts owned | 1 |
| Screens | PADM-02, PADM-17, TADM-03, TADM-23 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 31 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/admin-console-api` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/monitoring` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/admin-console-api/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/admin-console-api`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-ADM01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-ADM01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-ADM01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-ADM01-004 | none directly | none directly | Data comes through the contracts the screen uses |
| US-ADM01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-ADM01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-ADM01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-ADM01-008 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-ADM01-009 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-ADM01-010 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-ADM01-001 - Platform Dashboard screen (Frontend)

Contracts: owns none; uses none. Screens: PADM-02.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | `PlatformDashboardPage`: render(), handleActiveTenants(), handleJobs(), handleDocumentsProcessed(), handleServiceHealthAndAlerts(), renderRefusal(), maskSecret(), showLockedState() | US-ADM01-001 | none (UI only) | ST-ADM01-001-FE-01 |
| frontend/src/features/monitoring/hooks/usePlatformDashboard.ts | `usePlatformDashboard`: load(), submit(), reset() | US-ADM01-001 | none | ST-ADM01-001-FE-02 |
| frontend/src/features/monitoring/services/platformdashboard.service.ts | `PlatformDashboardService`: one method per contract used (none) | US-ADM01-001 | none | ST-ADM01-001-FE-03 |
| frontend/src/features/monitoring/schemas/platformdashboard.schema.ts | `PlatformDashboardSchema`: comfort checks of the fields (the server decides) | US-ADM01-001 | - | ST-ADM01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlatformDashboardPage.render | Draw the states of the HF page (HF-PADM-02-platform-dashboard.html states: Normal, With an open alert, No tenants yet, Loading, Access denied); show only what the role may see | usePlatformDashboard.load |
| PlatformDashboardPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| usePlatformDashboard.submit | Check comfort rules, send once, disable the button until the answer, show the result | PlatformDashboardService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as PlatformDashboardPage
  participant H as usePlatformDashboard
  participant A as PlatformDashboardService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-ADM01-002 - Health and Status screen (Frontend)

Contracts: owns none; uses none. Screens: PADM-17.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/monitoring/components/HealthAndStatusPage/HealthAndStatusPage.tsx | `HealthAndStatusPage`: render(), handleServices(), handleQueueDepth(), handleAlert(), handleHistory(), renderRefusal(), maskSecret(), showLockedState() | US-ADM01-002 | none (UI only) | ST-ADM01-002-FE-01 |
| frontend/src/features/monitoring/hooks/useHealthAndStatus.ts | `useHealthAndStatus`: load(), submit(), reset() | US-ADM01-002 | none | ST-ADM01-002-FE-02 |
| frontend/src/features/monitoring/services/healthandstatus.service.ts | `HealthAndStatusService`: one method per contract used (none) | US-ADM01-002 | none | ST-ADM01-002-FE-03 |
| frontend/src/features/monitoring/schemas/healthandstatus.schema.ts | `HealthAndStatusSchema`: comfort checks of the fields (the server decides) | US-ADM01-002 | - | ST-ADM01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HealthAndStatusPage.render | Draw the states of the HF page (HF-PADM-17-health-and-status.html states: Normal, Alert, Alert limits, Service down, Loading); show only what the role may see | useHealthAndStatus.load |
| HealthAndStatusPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useHealthAndStatus.submit | Check comfort rules, send once, disable the button until the answer, show the result | HealthAndStatusService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as HealthAndStatusPage
  participant H as useHealthAndStatus
  participant A as HealthAndStatusService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-ADM01-003 - Tenant Home screen (Frontend)

Contracts: owns none; uses none. Screens: TADM-03.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/monitoring/components/TenantHomePage/TenantHomePage.tsx | `TenantHomePage`: render(), handleQueueFigures(), handleJobsNeedingAttention(), handleUsageThisMonth(), handleOpenFeedback(), renderRefusal(), maskSecret(), showLockedState() | US-ADM01-003 | none (UI only) | ST-ADM01-003-FE-01 |
| frontend/src/features/monitoring/hooks/useTenantHome.ts | `useTenantHome`: load(), submit(), reset() | US-ADM01-003 | none | ST-ADM01-003-FE-02 |
| frontend/src/features/monitoring/services/tenanthome.service.ts | `TenantHomeService`: one method per contract used (none) | US-ADM01-003 | none | ST-ADM01-003-FE-03 |
| frontend/src/features/monitoring/schemas/tenanthome.schema.ts | `TenantHomeSchema`: comfort checks of the fields (the server decides) | US-ADM01-003 | - | ST-ADM01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantHomePage.render | Draw the states of the HF page (HF-TADM-03-tenant-home.html states: Normal, New tenant, nothing yet, Loading, Access denied, Tenant suspended); show only what the role may see | useTenantHome.load |
| TenantHomePage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useTenantHome.submit | Check comfort rules, send once, disable the button until the answer, show the result | TenantHomeService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as TenantHomePage
  participant H as useTenantHome
  participant A as TenantHomeService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-ADM01-004 - Tenant Settings and Branding screen (Frontend)

Contracts: owns none; uses none. Screens: TADM-23.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | `TenantSettingsAndBrandingPage`: render(), handleBranding(), handleLimits(), handleFeedbackTypes(), handleFeedbackStatuses(), handlePreview(), renderRefusal(), maskSecret(), showLockedState() | US-ADM01-004 | none (UI only) | ST-ADM01-004-FE-01 |
| frontend/src/features/monitoring/hooks/useTenantSettingsAndBranding.ts | `useTenantSettingsAndBranding`: load(), submit(), reset() | US-ADM01-004 | none | ST-ADM01-004-FE-02 |
| frontend/src/features/monitoring/services/tenantsettingsandbranding.service.ts | `TenantSettingsAndBrandingService`: one method per contract used (none) | US-ADM01-004 | none | ST-ADM01-004-FE-03 |
| frontend/src/features/monitoring/schemas/tenantsettingsandbranding.schema.ts | `TenantSettingsAndBrandingSchema`: comfort checks of the fields (the server decides) | US-ADM01-004 | - | ST-ADM01-004-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantSettingsAndBrandingPage.render | Draw the states of the HF page (HF-TADM-23-tenant-settings-and-branding.html states: Branding, Limits, Feedback types, Feedback statuses, Unsaved changes warning, Logo file too large); show only what the role may see | useTenantSettingsAndBranding.load |
| TenantSettingsAndBrandingPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useTenantSettingsAndBranding.submit | Check comfort rules, send once, disable the button until the answer, show the result | TenantSettingsAndBrandingService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as TenantSettingsAndBrandingPage
  participant H as useTenantSettingsAndBranding
  participant A as TenantSettingsAndBrandingService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.5 US-ADM01-005 - Platform administration: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/admin-console-api/src/services/platform-administration.rules.ts | `PlatformAdministrationRules`: one method per requirement of the story (see the steps table) | US-ADM01-005 | - | ST-ADM01-005-BE-01 |
| backend/libs/admin-console-api/src/policies/platform-administration.policy.ts | `PlatformAdministrationPolicy`: the decision of each rule, no I/O | US-ADM01-005 | - | ST-ADM01-005-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlatformAdministrationRules.checkFR176_1 | Apply requirement FR-176.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlatformAdministrationRules.checkFR176_2 | Apply requirement FR-176.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlatformAdministrationRules.checkFR176_3 | Apply requirement FR-176.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlatformAdministrationRules.checkFR176_4 | Apply requirement FR-176.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PlatformAdministrationRules
  participant P as PlatformAdministrationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-ADM01-006 - Tenant administration: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/admin-console-api/src/services/tenant-administration.rules.ts | `TenantAdministrationRules`: one method per requirement of the story (see the steps table) | US-ADM01-006 | - | ST-ADM01-006-BE-01 |
| backend/libs/admin-console-api/src/policies/tenant-administration.policy.ts | `TenantAdministrationPolicy`: the decision of each rule, no I/O | US-ADM01-006 | - | ST-ADM01-006-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantAdministrationRules.checkFR177_1 | Apply requirement FR-177.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TenantAdministrationRules.checkFR177_2 | Apply requirement FR-177.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TenantAdministrationRules.checkFR177_3 | Apply requirement FR-177.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TenantAdministrationRules.checkFR177_4 | Apply requirement FR-177.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as TenantAdministrationRules
  participant P as TenantAdministrationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-ADM01-007 - Document operations dashboard: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/admin-console-api/src/services/document-operations-dashboard.rules.ts | `DocumentOperationsDashboardRules`: one method per requirement of the story (see the steps table) | US-ADM01-007 | - | ST-ADM01-007-BE-01 |
| backend/libs/admin-console-api/src/policies/document-operations-dashboard.policy.ts | `DocumentOperationsDashboardPolicy`: the decision of each rule, no I/O | US-ADM01-007 | - | ST-ADM01-007-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentOperationsDashboardRules.checkFR178_1 | Apply requirement FR-178.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentOperationsDashboardRules.checkFR178_2 | Apply requirement FR-178.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentOperationsDashboardRules.checkFR178_3 | Apply requirement FR-178.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentOperationsDashboardRules.checkFR178_4 | Apply requirement FR-178.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DocumentOperationsDashboardRules
  participant P as DocumentOperationsDashboardPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-ADM01-008 - Configuration management: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/admin-console-api/src/services/configuration-management.rules.ts | `ConfigurationManagementRules`: one method per requirement of the story (see the steps table) | US-ADM01-008 | - | ST-ADM01-008-BE-01 |
| backend/libs/admin-console-api/src/policies/configuration-management.policy.ts | `ConfigurationManagementPolicy`: the decision of each rule, no I/O | US-ADM01-008 | - | ST-ADM01-008-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConfigurationManagementRules.checkFR179_1 | Apply requirement FR-179.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurationManagementRules.checkFR179_2 | Apply requirement FR-179.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurationManagementRules.checkFR179_3 | Apply requirement FR-179.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurationManagementRules.checkFR179_4 | Apply requirement FR-179.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ConfigurationManagementRules
  participant P as ConfigurationManagementPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-ADM01-009 - Health & status view: server rules (Backend)

Contracts: owns API-AUD-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/admin-console-api/health-status-view.controller.ts | `HealthStatusViewController`: getPlatformHealth() | US-ADM01-009 | API-AUD-06 | ST-ADM01-009-BE-01 |
| backend/libs/admin-console-api/src/services/health-status-view.service.ts | `HealthStatusViewService`: getPlatformHealth() | US-ADM01-009 | API-AUD-06 | ST-ADM01-009-BE-02 |
| backend/libs/admin-console-api/src/repositories/health-status-view/contract.ts, database.ts, index.ts | `HealthStatusViewRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-ADM01-009 | - | ST-ADM01-009-BE-03 |
| backend/apps/platform-api/src/dtos/admin-console-api/health-status-view.dto.ts | `HealthStatusViewDto`: one request and one response shape per contract | US-ADM01-009 | API-AUD-06 | ST-ADM01-009-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HealthStatusViewService.getPlatformHealth | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, HealthStatusViewRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as HealthStatusViewController
  participant G as AccessGuard
  participant S as HealthStatusViewService
  participant R as HealthStatusViewRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/audit/health
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getPlatformHealth
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-ADM01-010 - Check access, input limits and audit of administration consoles: dashboards, health and tenant settings end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/adm/test_security.py | `AdminConsoleApiSecurityPack`: runs the security cases against every operation of the epic | US-ADM01-010 | all of the epic | ST-ADM01-010-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AdminConsoleApiSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-AUD-06 | getPlatformHealth | GET /api/v1/audit/health | US-ADM01-009 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-ADM01-010 | AccessGuard.canActivate | ST-ADM01-010-IN-01 | AC-SEC-ADM-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-ADM01-005 | AccessGuard.canActivate | ST-ADM01-005-BE-01 | AC-SEC-PADM-02-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-ADM01-005 | TenantScopeFilter.apply | ST-ADM01-005-BE-01 | AC-SEC-PADM-02-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-ADM01-009 · API-AUD-06 | AccessGuard.canActivate | ST-ADM01-009-BE-01 | AC-SEC-PADM-17-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-ADM01-009 · API-AUD-06 | TenantScopeFilter.apply | ST-ADM01-009-BE-01 | AC-SEC-PADM-17-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-ADM01-007 | AccessGuard.canActivate | ST-ADM01-007-BE-01 | AC-SEC-TADM-03-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-ADM01-007 | TenantScopeFilter.apply | ST-ADM01-007-BE-01 | AC-SEC-TADM-03-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same o... | US-ADM01-006 | AccessGuard.canActivate | ST-ADM01-006-BE-01 | AC-SEC-TADM-23-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-ADM01-006 | TenantScopeFilter.apply | ST-ADM01-006-BE-01 | AC-SEC-TADM-23-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-ADM01-010 | RequestValidator.validate | ST-ADM01-010-IN-01 | AC-SEC-ADM-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-ADM01-006 | RequestValidator.validate | ST-ADM01-006-BE-01 | AC-SEC-TADM-23-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-ADM01-010 | RateLimiter.check | ST-ADM01-010-IN-01 | AC-SEC-ADM-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-ADM01-005 | IdempotencyInterceptor.intercept | ST-ADM01-005-BE-01 | AC-SEC-PADM-02-04 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-ADM01-009 · API-AUD-06 | IdempotencyInterceptor.intercept | ST-ADM01-009-BE-02 | AC-SEC-PADM-17-04 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-ADM01-006 | IdempotencyInterceptor.intercept | ST-ADM01-006-BE-01 | AC-SEC-TADM-23-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-ADM01-009 · API-AUD-06 | FileInspector.inspect | ST-ADM01-009-BE-02 | AC-SEC-PADM-17-05 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-ADM01-010 | AuditWriter.write | ST-ADM01-010-IN-01 | AC-SEC-ADM-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-ADM01-005 | AuditWriter.write | ST-ADM01-005-BE-01 | AC-SEC-PADM-02-03 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-ADM01-009 · API-AUD-06 | AuditWriter.write | ST-ADM01-009-BE-02 | AC-SEC-PADM-17-03 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-ADM01-006 | AuditWriter.write | ST-ADM01-006-BE-01 | AC-SEC-TADM-23-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, security headers | Built before this epic in the build order | Baseline merged in sprint 1 |
| Tenant management | INTERNAL-CONFIRMED | EPIC-TEN-01 | getCurrentTenant, updateCurrentTenant | Built before this epic in the build order | Tenants epic merged |
| Jobs, usage and audit figures on the dashboards | INTERNAL-TBD-Future | EPIC-PIP-01, EPIC-USG-01, EPIC-AUD-01 | Summary reads | Fake or in-memory stand-in behind the same interface | Those epics merged |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-OPX-01 | Platform services that are installed (INTERNAL-CONFIRMED) | Health and status reads |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-ADM01-005 - Platform administration: platform rules | Platform rules, no route of its own |
| 2 | US-ADM01-006 - Tenant administration: platform rules | Platform rules, no route of its own |
| 3 | US-ADM01-007 - Document operations dashboard: platform rules | Platform rules, no route of its own |
| 4 | US-ADM01-008 - Configuration management: platform rules | Platform rules, no route of its own |
| 5 | US-ADM01-009 - Health & status view: server rules | Owns the contracts the screens use |
| 6 | US-ADM01-001 - Platform Dashboard screen | Uses the contracts built before |
| 7 | US-ADM01-002 - Health and Status screen | Uses the contracts built before |
| 8 | US-ADM01-003 - Tenant Home screen | Uses the contracts built before |
| 9 | US-ADM01-004 - Tenant Settings and Branding screen | Uses the contracts built before |
| 10 | US-ADM01-010 - Check access, input limits and audit of administration consoles: dashboards, health and tenant settings end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 39 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 12 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 27 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 1 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 28 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 23 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W28 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-02 Service health and alerts | Where should alerts also be sent (screen, e-mail, monitoring tool)? (Queries list) | Customer (KCHSL) |
| PADM-02 | The agreed alert thresholds are not stated (FR-180.2). | Product owner and KCHSL |
| PADM-02 | Not drawn: Refresh interval and the exact thresholds | Product owner |
| PADM-17 | Nothing open. | Product owner and KCHSL |
| PADM-17 | Not drawn: Who receives an alert | Product owner |
| TADM-03 | The usage figures to show depend on the plans offered. | Product owner and KCHSL |
| TADM-03 | Not drawn: Refresh interval | Product owner |
| TADM-23 Branding | Which parts of the look may a tenant change? (CQ-20) | Customer (KCHSL) |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |

## 13. Differences found while building

### 13.1 Release R21, Sprint S40; 14 Dec 2026

Story US-ADM01-009 (health and status view, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Health records | Migration: `health_snapshots` (counts, oldest wait, alerts) with checks; one platform row and one row per tenant with work | AC-ADM-12, AC-SEC-PADM-17-03 |
| `health-rules.ts` | Alert lines, status roll-up, failure rate, rate per minute, 7 days of history | AC-ADM-12 |
| HealthStatusViewService | `getPlatformHealth` (platform side sees all, tenant only its own, refusals audited without values), `recordSnapshot` (points, alerts, purge) | AC-ADM-12, AC-SEC-PADM-17-01 to 05 |
| Route | `GET /api/v1/audit/health` (200); right health:read | API-AUD-06 |
| Not built here | Scheduler, alert channel, queue and worker probes, screens | Worker, notification and screen stories |
