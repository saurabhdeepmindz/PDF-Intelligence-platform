# LLD - EPIC-TEN-01 Tenant management, isolation and regions

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-TEN-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-TEN-01 Tenant management, isolation and regions |
| Module | M020 Multi-Tenancy & Tenant Management |
| Stories | 11 (3 Frontend, 7 Backend, 1 Integration) |
| Contracts owned | 18 |
| Screens | PADM-04, PADM-05, PADM-06 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 51 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/tenancy` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/tenants` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `OutboundClient` - Call an outside address with a timeout, an allow-list and no internal detail in errors | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/outbound-client.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/tenancy/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/tenancy`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-TEN01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-TEN01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-TEN01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-TEN01-004 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-005 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-006 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-007 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-008 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-009 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-010 | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | `tenants`, `workspaces`, `tenant_settings`, `tenant_keys` | Every row carries the tenant identifier; changes in one transaction |
| US-TEN01-011 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-TEN01-001 - Tenants screen (Frontend)

Contracts: owns none; uses API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05. Screens: PADM-04.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/tenants/components/TenantsPage/TenantsPage.tsx | `TenantsPage`: render(), handleTenantList(), handleNewTenant(), handleStatus(), handleRowActions(), handleTenantName(), handlePlan(), renderRefusal(), maskSecret(), showLockedState() | US-TEN01-001 | API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-001-FE-01 |
| frontend/src/features/tenants/hooks/useTenants.ts | `useTenants`: load(), submit(), reset() | US-TEN01-001 | API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-001-FE-02 |
| frontend/src/features/tenants/services/tenants.service.ts | `TenantsService`: one method per contract used (listTenants, getTenant, requestTenantDeletion, cancelTenantDeletion, reactivateTenant, suspendTenant) | US-TEN01-001 | API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-001-FE-03 |
| frontend/src/features/tenants/schemas/tenants.schema.ts | `TenantsSchema`: comfort checks of the fields (the server decides) | US-TEN01-001 | - | ST-TEN01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantsPage.render | Draw the states of the HF page (HF-PADM-04-tenants.html states: Tenant list, New tenant, Suspend a tenant, Delete a tenant, Name already exists, Tier or region not available); show only what the role may see | useTenants.load |
| TenantsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useTenants.submit | Check comfort rules, send once, disable the button until the answer, show the result | TenantsService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as TenantsPage
  participant H as useTenants
  participant A as TenantsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-TEN01-002 - Tenant Configuration screen (Frontend)

Contracts: owns none; uses API-TEN-01. Screens: PADM-05.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | `TenantConfigurationPage`: render(), handleLimits(), handleEnabledModules(), handlePlatformDefault(), handleRetentionAndBranding(), handleChangeHistory(), handleWhoMayChangeWhat(), renderRefusal(), maskSecret(), showLockedState() | US-TEN01-002 | API-TEN-01 | ST-TEN01-002-FE-01 |
| frontend/src/features/tenants/hooks/useTenantConfiguration.ts | `useTenantConfiguration`: load(), submit(), reset() | US-TEN01-002 | API-TEN-01 | ST-TEN01-002-FE-02 |
| frontend/src/features/tenants/services/tenantconfiguration.service.ts | `TenantConfigurationService`: one method per contract used (createTenant) | US-TEN01-002 | API-TEN-01 | ST-TEN01-002-FE-03 |
| frontend/src/features/tenants/schemas/tenantconfiguration.schema.ts | `TenantConfigurationSchema`: comfort checks of the fields (the server decides) | US-TEN01-002 | - | ST-TEN01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantConfigurationPage.render | Draw the states of the HF page (HF-PADM-05-tenant-configuration.html states: Settings, Change history, Unsaved changes, Values need a correction, Tenant being deleted (read only)); show only what the role may see | useTenantConfiguration.load |
| TenantConfigurationPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useTenantConfiguration.submit | Check comfort rules, send once, disable the button until the answer, show the result | TenantConfigurationService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as TenantConfigurationPage
  participant H as useTenantConfiguration
  participant A as TenantConfigurationService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-TEN01-003 - Isolation, Keys and Region screen (Frontend)

Contracts: owns none; uses API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11. Screens: PADM-06.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | `IsolationKeysAndRegionPage`: render(), handleIsolationTier(), handleKeys(), handleTestAndWithdraw(), handleDataRegion(), handleWithdrawKeyConsequence(), renderRefusal(), maskSecret(), showLockedState() | US-TEN01-003 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11 | ST-TEN01-003-FE-01 |
| frontend/src/features/tenants/hooks/useIsolationKeysAndRegion.ts | `useIsolationKeysAndRegion`: load(), submit(), reset() | US-TEN01-003 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11 | ST-TEN01-003-FE-02 |
| frontend/src/features/tenants/services/isolationkeysandregion.service.ts | `IsolationKeysAndRegionService`: one method per contract used (getCurrentTenant, updateCurrentTenant, createTenantExport, listWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace, getTenant, updateTenant, setTenantKeys, setIsolationTier, setTenantRegion) | US-TEN01-003 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11 | ST-TEN01-003-FE-03 |
| frontend/src/features/tenants/schemas/isolationkeysandregion.schema.ts | `IsolationKeysAndRegionSchema`: comfort checks of the fields (the server decides) | US-TEN01-003 | - | ST-TEN01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IsolationKeysAndRegionPage.render | Draw the states of the HF page (HF-PADM-06-isolation-keys-and-region.html states: Overview, Withdraw a key, Add a key, Key test failed, Plan a tier move, Change region); show only what the role may see | useIsolationKeysAndRegion.load |
| IsolationKeysAndRegionPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useIsolationKeysAndRegion.submit | Check comfort rules, send once, disable the button until the answer, show the result | IsolationKeysAndRegionService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as IsolationKeysAndRegionPage
  participant H as useIsolationKeysAndRegion
  participant A as IsolationKeysAndRegionService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-TEN01-004 - Tenant onboarding: server rules (Backend)

Contracts: owns API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts | `TenantOnboardingController`: createTenant(), listTenants(), getTenant(), requestTenantDeletion(), cancelTenantDeletion(), reactivateTenant(), suspendTenant() | US-TEN01-004 | API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-004-BE-01 |
| backend/libs/tenancy/src/services/tenant-onboarding.service.ts | `TenantOnboardingService`: createTenant(), listTenants(), getTenant(), requestTenantDeletion(), cancelTenantDeletion(), reactivateTenant(), suspendTenant() | US-TEN01-004 | API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-004-BE-02 |
| backend/libs/tenancy/src/repositories/tenant-onboarding/contract.ts, database.ts, index.ts | `TenantOnboardingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-004 | - | ST-TEN01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts | `TenantOnboardingDto`: one request and one response shape per contract | US-TEN01-004 | API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05 | ST-TEN01-004-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantOnboardingService.createTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write |
| TenantOnboardingService.listTenants | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.list |
| TenantOnboardingService.getTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.list |
| TenantOnboardingService.requestTenantDeletion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write |
| TenantOnboardingService.cancelTenantDeletion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write |
| TenantOnboardingService.reactivateTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write |
| TenantOnboardingService.suspendTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantOnboardingRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TenantOnboardingController
  participant G as AccessGuard
  participant S as TenantOnboardingService
  participant R as TenantOnboardingRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/tenants
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createTenant
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-TEN01-005 - Data isolation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/data-isolation.rules.ts | `DataIsolationRules`: one method per requirement of the story (see the steps table) | US-TEN01-005 | - | ST-TEN01-005-BE-01 |
| backend/libs/tenancy/src/policies/data-isolation.policy.ts | `DataIsolationPolicy`: the decision of each rule, no I/O | US-TEN01-005 | - | ST-TEN01-005-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DataIsolationRules.checkFR153_1 | Apply requirement FR-153.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DataIsolationRules.checkFR153_2 | Apply requirement FR-153.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DataIsolationRules.checkFR153_3 | Apply requirement FR-153.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DataIsolationRules.checkFR153_4 | Apply requirement FR-153.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DataIsolationRules
  participant P as DataIsolationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-TEN01-006 - Tenant-level configuration: server rules (Backend)

Contracts: owns API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/tenant-level-configuration.controller.ts | `TenantLevelConfigurationController`: getCurrentTenant(), updateCurrentTenant(), createTenantExport(), updateTenant() | US-TEN01-006 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-04 | ST-TEN01-006-BE-01 |
| backend/libs/tenancy/src/services/tenant-level-configuration.service.ts | `TenantLevelConfigurationService`: getCurrentTenant(), updateCurrentTenant(), createTenantExport(), updateTenant() | US-TEN01-006 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-04 | ST-TEN01-006-BE-02 |
| backend/libs/tenancy/src/repositories/tenant-level-configuration/contract.ts, database.ts, index.ts | `TenantLevelConfigurationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-006 | - | ST-TEN01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/tenant-level-configuration.dto.ts | `TenantLevelConfigurationDto`: one request and one response shape per contract | US-TEN01-006 | API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-04 | ST-TEN01-006-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenantLevelConfigurationService.getCurrentTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TenantLevelConfigurationRepository.list |
| TenantLevelConfigurationService.updateCurrentTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantLevelConfigurationRepository.save, AuditWriter.write |
| TenantLevelConfigurationService.createTenantExport | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantLevelConfigurationRepository.save, AuditWriter.write |
| TenantLevelConfigurationService.updateTenant | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TenantLevelConfigurationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TenantLevelConfigurationController
  participant G as AccessGuard
  participant S as TenantLevelConfigurationService
  participant R as TenantLevelConfigurationRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/tenants/current
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getCurrentTenant
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-TEN01-007 - Sub-tenants / workspaces: server rules (Backend)

Contracts: owns API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/sub-tenants-workspaces.controller.ts | `SubTenantsWorkspacesController`: listWorkspaces(), createWorkspace(), updateWorkspace(), deleteWorkspace() | US-TEN01-007 | API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17 | ST-TEN01-007-BE-01 |
| backend/libs/tenancy/src/services/sub-tenants-workspaces.service.ts | `SubTenantsWorkspacesService`: listWorkspaces(), createWorkspace(), updateWorkspace(), deleteWorkspace() | US-TEN01-007 | API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17 | ST-TEN01-007-BE-02 |
| backend/libs/tenancy/src/repositories/sub-tenants-workspaces/contract.ts, database.ts, index.ts | `SubTenantsWorkspacesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-007 | - | ST-TEN01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/sub-tenants-workspaces.dto.ts | `SubTenantsWorkspacesDto`: one request and one response shape per contract | US-TEN01-007 | API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17 | ST-TEN01-007-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SubTenantsWorkspacesService.listWorkspaces | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, SubTenantsWorkspacesRepository.list |
| SubTenantsWorkspacesService.createWorkspace | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SubTenantsWorkspacesRepository.save, AuditWriter.write |
| SubTenantsWorkspacesService.updateWorkspace | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SubTenantsWorkspacesRepository.save, AuditWriter.write |
| SubTenantsWorkspacesService.deleteWorkspace | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SubTenantsWorkspacesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as SubTenantsWorkspacesController
  participant G as AccessGuard
  participant S as SubTenantsWorkspacesService
  participant R as SubTenantsWorkspacesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/tenants/current/workspaces
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listWorkspaces
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-TEN01-008 - Isolation tiers: server rules (Backend)

Contracts: owns API-TEN-12; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/isolation-tiers.controller.ts | `IsolationTiersController`: setIsolationTier() | US-TEN01-008 | API-TEN-12 | ST-TEN01-008-BE-01 |
| backend/libs/tenancy/src/services/isolation-tiers.service.ts | `IsolationTiersService`: setIsolationTier() | US-TEN01-008 | API-TEN-12 | ST-TEN01-008-BE-02 |
| backend/libs/tenancy/src/repositories/isolation-tiers/contract.ts, database.ts, index.ts | `IsolationTiersRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-008 | - | ST-TEN01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/isolation-tiers.dto.ts | `IsolationTiersDto`: one request and one response shape per contract | US-TEN01-008 | API-TEN-12 | ST-TEN01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| IsolationTiersService.setIsolationTier | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, IsolationTiersRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as IsolationTiersController
  participant G as AccessGuard
  participant S as IsolationTiersService
  participant R as IsolationTiersRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/tenants/{tenant_id}/isolation-tier
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setIsolationTier
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-TEN01-009 - Bring-your-own keys & models: server rules (Backend)

Contracts: owns API-TEN-13; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/bring-your-own-keys-models.controller.ts | `BringYourOwnKeysModelsController`: setTenantKeys() | US-TEN01-009 | API-TEN-13 | ST-TEN01-009-BE-01 |
| backend/libs/tenancy/src/services/bring-your-own-keys-models.service.ts | `BringYourOwnKeysModelsService`: setTenantKeys() | US-TEN01-009 | API-TEN-13 | ST-TEN01-009-BE-02 |
| backend/libs/tenancy/src/repositories/bring-your-own-keys-models/contract.ts, database.ts, index.ts | `BringYourOwnKeysModelsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-009 | - | ST-TEN01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/bring-your-own-keys-models.dto.ts | `BringYourOwnKeysModelsDto`: one request and one response shape per contract | US-TEN01-009 | API-TEN-13 | ST-TEN01-009-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| BringYourOwnKeysModelsService.setTenantKeys | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, BringYourOwnKeysModelsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as BringYourOwnKeysModelsController
  participant G as AccessGuard
  participant S as BringYourOwnKeysModelsService
  participant R as BringYourOwnKeysModelsRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/tenants/{tenant_id}/encryption-keys
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setTenantKeys
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-TEN01-010 - Data residency: server rules (Backend)

Contracts: owns API-TEN-11; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/data-residency.controller.ts | `DataResidencyController`: setTenantRegion() | US-TEN01-010 | API-TEN-11 | ST-TEN01-010-BE-01 |
| backend/libs/tenancy/src/services/data-residency.service.ts | `DataResidencyService`: setTenantRegion() | US-TEN01-010 | API-TEN-11 | ST-TEN01-010-BE-02 |
| backend/libs/tenancy/src/repositories/data-residency/contract.ts, database.ts, index.ts | `DataResidencyRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-TEN01-010 | - | ST-TEN01-010-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/data-residency.dto.ts | `DataResidencyDto`: one request and one response shape per contract | US-TEN01-010 | API-TEN-11 | ST-TEN01-010-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DataResidencyService.setTenantRegion | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, DataResidencyRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DataResidencyController
  participant G as AccessGuard
  participant S as DataResidencyService
  participant R as DataResidencyRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/tenants/{tenant_id}/region
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setTenantRegion
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.11 US-TEN01-011 - Check access, input limits and audit of tenant management, isolation and regions end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ten/test_security.py | `TenancySecurityPack`: runs the security cases against every operation of the epic | US-TEN01-011 | all of the epic | ST-TEN01-011-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TenancySecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-TEN-01 | createTenant | POST /api/v1/tenants | US-TEN01-004 | US-TEN01-002 |
| API-TEN-02 | listTenants | GET /api/v1/tenants | US-TEN01-004 | US-TEN01-001 |
| API-TEN-09 | getCurrentTenant | GET /api/v1/tenants/current | US-TEN01-006 | US-TEN01-003 |
| API-TEN-10 | updateCurrentTenant | PATCH /api/v1/tenants/current | US-TEN01-006 | US-TEN01-003 |
| API-TEN-18 | createTenantExport | POST /api/v1/tenants/current/exports | US-TEN01-006 | US-TEN01-003 |
| API-TEN-14 | listWorkspaces | GET /api/v1/tenants/current/workspaces | US-TEN01-007 | US-TEN01-003 |
| API-TEN-15 | createWorkspace | POST /api/v1/tenants/current/workspaces | US-TEN01-007 | US-TEN01-003 |
| API-TEN-16 | updateWorkspace | PATCH /api/v1/tenants/current/workspaces/{workspace_id} | US-TEN01-007 | US-TEN01-003 |
| API-TEN-17 | deleteWorkspace | DELETE /api/v1/tenants/current/workspaces/{workspace_id} | US-TEN01-007 | US-TEN01-003 |
| API-TEN-03 | getTenant | GET /api/v1/tenants/{tenant_id} | US-TEN01-004 | US-TEN01-001, US-TEN01-003 |
| API-TEN-04 | updateTenant | PATCH /api/v1/tenants/{tenant_id} | US-TEN01-006 | US-TEN01-003 |
| API-TEN-07 | requestTenantDeletion | DELETE /api/v1/tenants/{tenant_id} | US-TEN01-004 | US-TEN01-001 |
| API-TEN-08 | cancelTenantDeletion | POST /api/v1/tenants/{tenant_id}/cancel-deletion | US-TEN01-004 | US-TEN01-001 |
| API-TEN-13 | setTenantKeys | PUT /api/v1/tenants/{tenant_id}/encryption-keys | US-TEN01-009 | US-TEN01-003 |
| API-TEN-12 | setIsolationTier | PUT /api/v1/tenants/{tenant_id}/isolation-tier | US-TEN01-008 | US-TEN01-003 |
| API-TEN-06 | reactivateTenant | POST /api/v1/tenants/{tenant_id}/reactivate | US-TEN01-004 | US-TEN01-001 |
| API-TEN-11 | setTenantRegion | PUT /api/v1/tenants/{tenant_id}/region | US-TEN01-010 | US-TEN01-003 |
| API-TEN-05 | suspendTenant | POST /api/v1/tenants/{tenant_id}/suspend | US-TEN01-004 | US-TEN01-001 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-TEN01-004 · API-TEN-01, API-TEN-02 | AccessGuard.canActivate | ST-TEN01-004-BE-01 | AC-SEC-PADM-04-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-TEN01-004 · API-TEN-01, API-TEN-02 | TenantScopeFilter.apply | ST-TEN01-004-BE-01 | AC-SEC-PADM-04-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-TEN01-006 · API-TEN-09, API-TEN-10 | AccessGuard.canActivate | ST-TEN01-006-BE-01 | AC-SEC-PADM-05-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-TEN01-006 · API-TEN-09, API-TEN-10 | TenantScopeFilter.apply | ST-TEN01-006-BE-01 | AC-SEC-PADM-05-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-TEN01-008 · API-TEN-12 | AccessGuard.canActivate | ST-TEN01-008-BE-01 | AC-SEC-PADM-06-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-TEN01-008 · API-TEN-12 | TenantScopeFilter.apply | ST-TEN01-008-BE-01 | AC-SEC-PADM-06-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-TEN01-007 · API-TEN-14, API-TEN-15 | AccessGuard.canActivate | ST-TEN01-007-BE-01 | AC-SEC-TEN-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-TEN01-003 | IsolationKeysAndRegionPage.maskSecret | ST-TEN01-003-FE-01 | AC-SEC-PADM-06-06 | New (screen-specific) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-TEN01-004 · API-TEN-01, API-TEN-02 | RequestValidator.validate | ST-TEN01-004-BE-02 | AC-SEC-PADM-04-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-TEN01-006 · API-TEN-09, API-TEN-10 | RequestValidator.validate | ST-TEN01-006-BE-02 | AC-SEC-PADM-05-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-TEN01-008 · API-TEN-12 | RequestValidator.validate | ST-TEN01-008-BE-02 | AC-SEC-PADM-06-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-TEN01-007 · API-TEN-14, API-TEN-15 | RequestValidator.validate | ST-TEN01-007-BE-02 | AC-SEC-TEN-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-TEN01-004 · API-TEN-01, API-TEN-02 | IdempotencyInterceptor.intercept | ST-TEN01-004-BE-02 | AC-SEC-PADM-04-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-TEN01-006 · API-TEN-09, API-TEN-10 | IdempotencyInterceptor.intercept | ST-TEN01-006-BE-02 | AC-SEC-PADM-05-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-TEN01-008 · API-TEN-12 | IdempotencyInterceptor.intercept | ST-TEN01-008-BE-02 | AC-SEC-PADM-06-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-TEN01-007 · API-TEN-14, API-TEN-15 | RateLimiter.check | ST-TEN01-007-BE-02 | AC-SEC-TEN-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-TEN01-004 · API-TEN-01, API-TEN-02 | FileInspector.inspect | ST-TEN01-004-BE-02 | AC-SEC-PADM-04-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-TEN01-006 · API-TEN-09, API-TEN-10 | FileInspector.inspect | ST-TEN01-006-BE-02 | AC-SEC-PADM-05-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-TEN01-004 · API-TEN-01, API-TEN-02 | AuditWriter.write | ST-TEN01-004-BE-02 | AC-SEC-PADM-04-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-TEN01-006 · API-TEN-09, API-TEN-10 | AuditWriter.write | ST-TEN01-006-BE-02 | AC-SEC-PADM-05-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-TEN01-008 · API-TEN-12 | AuditWriter.write | ST-TEN01-008-BE-02 | AC-SEC-PADM-06-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-TEN01-007 · API-TEN-14, API-TEN-15 | AuditWriter.write | ST-TEN01-007-BE-02 | AC-SEC-TEN-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-TEN01-004 · API-TEN-01, API-TEN-02 | OutboundClient.call | ST-TEN01-004-BE-02 | AC-SEC-PADM-04-07 | Reuse OutboundClient (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-TEN01-006 · API-TEN-09, API-TEN-10 | OutboundClient.call | ST-TEN01-006-BE-02 | AC-SEC-PADM-05-07 | Reuse OutboundClient (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-TEN01-008 · API-TEN-12 | OutboundClient.call | ST-TEN01-008-BE-02 | AC-SEC-PADM-06-07 | Reuse OutboundClient (LLD of EPIC-PLT-00) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Plans and quotas (plan chosen at creation) | INTERNAL-CONFIRMED | EPIC-USG-01 | listPlans (API-USG-01) | Fake or in-memory stand-in behind the same interface | Plans epic written |
| Customer sign-in service (first administrator invited by e-mail) | EXTERNAL-CONFIRMED | EPIC-IDN-01 | Identity adapter; CQ-01 open | Real service or the test-data scripts | Sign-in service named by KCHSL |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-ADM-01 | Tenant management (INTERNAL-CONFIRMED) | getCurrentTenant, updateCurrentTenant |
| EPIC-IDN-01 | Tenant management (INTERNAL-CONFIRMED) | getCurrentTenant (API-TEN-09) |
| EPIC-USG-01 | Tenant management (INTERNAL-CONFIRMED) | Plan on the tenant |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-TEN01-004 - Tenant onboarding: server rules | Owns the contracts the screens use |
| 2 | US-TEN01-005 - Data isolation: platform rules | Platform rules, no route of its own |
| 3 | US-TEN01-006 - Tenant-level configuration: server rules | Owns the contracts the screens use |
| 4 | US-TEN01-007 - Sub-tenants / workspaces: server rules | Owns the contracts the screens use |
| 5 | US-TEN01-008 - Isolation tiers: server rules | Owns the contracts the screens use |
| 6 | US-TEN01-009 - Bring-your-own keys & models: server rules | Owns the contracts the screens use |
| 7 | US-TEN01-010 - Data residency: server rules | Owns the contracts the screens use |
| 8 | US-TEN01-001 - Tenants screen | Uses the contracts built before |
| 9 | US-TEN01-002 - Tenant Configuration screen | Uses the contracts built before |
| 10 | US-TEN01-003 - Isolation, Keys and Region screen | Uses the contracts built before |
| 11 | US-TEN01-011 - Check access, input limits and audit of tenant management, isolation and regions end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 42 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 19 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 23 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 37 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 43 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 23 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W22, W23 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-04 New tenant | Which plans and starting configuration are offered? (CQ-02) | Customer (KCHSL) |
| PADM-04 Delete confirmation | What happens to a deleted tenant's data, and after how long? (Queries list (M020)) | Customer (KCHSL) |
| PADM-04 | The waiting period before deletion is not stated. | Product owner and KCHSL |
| PADM-04 | Not drawn: Tenant detail page with its settings (see Tenant Configuration) | Product owner |
| PADM-05 Who may change what | Which settings may a tenant administrator change? (CQ-04) | Customer (KCHSL) |
| PADM-05 | Which settings the tenant administrator may change is not yet agreed. | Product owner and KCHSL |
| PADM-05 | Not drawn: List of AI model sets | Product owner |
| PADM-06 Data region | Which regions are offered, and do backups stay in the region? (CQ-05) | Customer (KCHSL) |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
| 0.1 (built) | 14 Dec 2026 | Section 13 added after the build of US-TEN01-004 (Release R2, Sprint S03). The version stays 0.1 to match the Security Baseline LLD; the product owner may raise it |

## 13. Differences found while building (Release R2, Sprints S03 and S04; Release R3, Sprints S05 and S06; Release R4, Sprints S07 and S08; Release R5, Sprints S09 and S10; Release R6, Sprint S11; 14 Dec 2026)

Story US-TEN01-004 (tenant onboarding, server rules) was built test first. The six pseudo-code files were replaced by the built code (before-copies in `archive/`). The code differs from the slices of section 6 as follows.

| Where | Added or decided | Why |
|---|---|---|
| Database layer | New: `backend/prisma/schema.prisma` and the migration `tenants`, `backend/libs/db/src/` (the one door to the database client), `backend/docker-compose.test.yml` (throwaway test database on port 55432). No sub-task of this LLD named it | No database layer existed; the repository needs one |
| `tenants` table | Columns of the HLD data dictionary (A.M1) plus `previous_status`, `deletion_requested_at`, `deletion_due_at`. A minimal `plans` table (id, code, name) holds what `plan_id` points to until the plans story (module M024) adds its columns. Check constraints on `status`, `isolation_tier` and `previous_status` are in the migration SQL | The life cycle needs the state to return to and the date the waiting period ends; the data dictionary has neither |
| TenantOnboardingRepository | `contract.ts` holds the interface and the row types; `database.ts` holds `PrismaTenantOnboardingRepository`. The LLD gave both files the same class name, which cannot be exported twice. Methods: `inTransaction`, `find`, `list` (stable order, opaque cursor), `save` (create or change), `remove` (soft delete). Database refusals become named errors (TENANT_NAME_TAKEN, TENANT_SHORT_CODE_TAKEN, PLAN_NOT_FOUND, TENANT_NOT_FOUND, CURSOR_INVALID) | One class name per file; the service needs to tell which field was wrong |
| TenantOnboardingDto | Holds the field rules (`create`, `list`, `idOnly`, `reason`) and `toResponse`. The rules live in `libs/tenancy/src/tenant-field-rules.ts` so the service can use them without importing from the application layer | Dependencies run downward |
| TenantOnboardingService | Takes seven ports: repository, request validator, audit writer, idempotency, state guard, settings (available regions and tiers, waiting days), clock. The audit entry is written inside the transaction before it ends, so a change is never left without a record (the audit store is a separate store: if the commit itself fails after the audit write, one audit line may exist for a change that did not happen; this order was chosen as the safer of the two); a refusal also writes a "refused" entry (field names only, never values). Life-cycle steps follow HLD section 18.2 through StateGuard (`TENANT_TRANSITIONS`). Delete sets the waiting period ({blue}30 days, per setting; KCHSL to confirm, HLD C-27{/blue}); cancel is refused after the period. The idempotency key is optional as the contract says; with a key the second call returns the first answer | AC-SEC-PADM-04-04 and 05 |
| TenantOnboardingController | A plain class with one method per route taking an `ApiCall` and returning `{status, body}`; it is not yet attached to Nest routes. The guard is called with the right of the route; a caller who is not a platform administrator is checked a second time against the tenant of the address, so another tenant's identifier gives 403 OUT_OF_SCOPE and a security-log entry. Errors become the contract's error body with a request id; an unknown failure gives 500 without detail | AC-SEC-PADM-04-01 and 02 |
| HTTP and start-up (Sprint S04, 14 Dec 2026) | New: `backend/apps/platform-api/src/http/http-router.ts` (Node `http`; body limit 64 KB; security headers on every answer), `bootstrap/compose.ts`, `main.ts`, `backend/config/environment.ts`, `test-mode/` (sign-in stand-in and in-memory audit, idempotency and security-log stores). The Nest 10 HTTP adapters were tried and removed because they carry high and critical advisories (DEF-PLT-005); routes move into Nest controllers after the Nest 12 decision | The routes had to be reachable to run the contract tests |
| Test mode | The stand-in accepts two fixed tokens from settings and exists only when `APP_ENV=test`; any other environment refuses to start (`PLATFORM_API_NOT_WIRED`) until sign-in (IDN) and the audit table exist | Sign-in is not built; the stand-in must not become a way in |
| Data isolation (Sprint S05) | `DataIsolationPolicy` holds three pure decisions: `storageScope(baseDir, tenantId)` (one place per tenant for documents, outputs, logs, search index alias and cache prefix; an id that could reach another place is refused), `decideRequest(caller, requestedTenant)` (a platform administrator must name one tenant; anyone else is tied to their own and refused when naming another) and `foreignRecords`. `DataIsolationRules` has one method per requirement: `checkFR153_1` to `checkFR153_4`; a foreign record in a result refuses the whole result; the audit entry holds ids and counts, never content; a refusal stands even when the audit trail cannot be written. Used inside tenant read (`TenantOnboardingService.getTenant`, new port `IsolationPort`) | FR-153.1 to 153.4; the story has no route of its own |
| Tenant-level configuration (Sprint S06) | New table `tenant_settings` (migration `20261214120000_tenant_settings`): one row per tenant, made at the first change; it holds the values at the last save and `setting_sources` (which settings the tenant chose); a setting not chosen takes the platform default when read, so a changed default reaches every tenant that did not choose its own. The contract file names no body fields, so nine settings were fixed here: `enabled_modules`, `max_console_users`, `max_documents_per_month`, `document_retention_years`, `audit_retention_years`, `restore_window_days`, `product_name`, `main_colour`, `time_zone`; answers group them (modules, limits, retention, branding, time zone) with a `setting_sources` map; `reset: [names]` returns a setting to the default. Own-tenant calls (API-TEN-09, 10, 18) take the tenant from the session; a platform administrator has none (403). API-TEN-04 is the platform administrator's and may also rename the tenant. A tenant being deleted or removed cannot change settings. New rights `tenant:update` (A3), `tenant:settings` and `tenant:export` (A4). | The default values and ranges are suggestions (HLD C-09, C-26) for KCHSL to confirm; pipelines and AI models (named in FR-154.1) wait for their modules; plan limits as a ceiling wait for the plans story |
| TenantLevelConfigurationService and repository (Sprint S06) | The service takes the tenant repository (one transaction for the settings row, the optional rename and the audit entry), the settings repository, validator, audit, idempotency, isolation rules and an `ExportPort`. The pure merge (`tenant-settings.merge.ts`) works out the effective settings and the list of changes with old and new value (FR-154.4); a request that changes nothing writes no row and no audit entry. API-TEN-18 queues the job through `ExportPort` (an in-memory queue in test mode) and answers 202 with a job reference; the file itself is a later story | Keeps the service under the size limit and the audit entry in the same transaction as the change |
| Shared error answer (Sprint S06) | The map from a thrown rule error to status and standard error body moved from the onboarding controller to `apps/platform-api/src/http/api-failure.ts` so both tenant controllers answer a refusal the same way; behaviour unchanged | Avoid two copies of one table |
| Workspaces (Sprint S07) | New table `workspaces` (migration `20261214130000_workspaces`): `tenant_id`, `parent_id`, `name`, `kind` and the common columns; database checks on `kind` and on "an organisation has no parent, every other level has one"; a unique index on name among the children of one parent, letter case ignored (written in the migration SQL; the Prisma file cannot express it). Hierarchy: organisation, then department directly under it, then project directly under a department. Request fields `name`, `kind`, `parent_id`; rename only (level and parent are refused as unknown fields); delete refuses a workspace with workspaces below it (`WORKSPACE_NOT_EMPTY`, 422). Another tenant's workspace or parent looks missing (404, or 422 on `parent_id`). All four calls are the tenant administrator's (rights `workspace:read`, `workspace:create`, `workspace:update`, `workspace:delete`); a platform administrator has no own tenant (403). A tenant being deleted or removed takes no change. The repository takes the tenant id in every call. The router now names the path value per route (`workspace_id`). | The contract file names no body fields; the levels, names and rules are suggestions for the product owner. AC-TEN-09, 10 and 11 wait for the document, settings-inheritance and usage modules |
| Isolation tiers (Sprint S08) | No new table: the tier is the `isolation_tier` column of `tenants`. The `IsolationTiersRepository` of section 6.8 is not built, because it would only repeat the tenant repository; `IsolationTiersService` uses `TenantOnboardingRepository`. New `isolation-tier-rules.ts` (the three tiers with a plain description of what each changes, field rules). API-TEN-12 `PUT /tenants/{tenant_id}/isolation-tier`, body `isolation_tier`, platform administrator only (right `tenant:isolation`); an unavailable tier is refused with the field named; a tenant in `onboarding` changes at once; a tenant in any other open state is refused with `TIER_MOVE_NOT_ALLOWED` (422) because the planned, tested move that keeps all data does not exist yet; a tenant being deleted or removed is refused; the same tier again is a no-op; every change is audited with old and new tier. | The contract names no body field; refusing a change once a tenant has left onboarding is a safe stop, not a final rule. AC-TEN-13 (the move) and AC-TEN-14 (same behaviour in every tier) wait for the move job and the features |
| Bring-your-own keys and models (Sprint S09) | New table `tenant_keys` holds references only (`key_ref`, purpose data or provider, origin, rotation time, who and when) and gained a `provider` column so one key per AI provider can be held. New `key-rules.ts`, `TenantKeysRepository`, `KeyServicePort` (key material goes to the key service, never the database) and `BringYourOwnKeysModelsService`. API-TEN-13 `PUT /tenants/{tenant_id}/encryption-keys`, body `purpose`, `action` (set or withdraw), `provider`, `key`; platform administrator only (right `tenant:keys`); the key is checked for form only; a masked reference is all that is shown, audited or logged; setting again rotates (new key stored, old removed after commit, new key removed again if saving or auditing fails); withdrawal states what becomes unavailable and falls back to platform-held keys. | The contract names no body fields; key formats and wording are suggestions; the real key service, a live provider check and tenant self-service are not built. {blue}Whether customer keys are in the first release is for KCHSL (HLD says later).{/blue} |
| Data residency (Sprint S10) | No new table: the region is the `region` column of `tenants`. The `DataResidencyRepository` of section 6.10 is not built, because it would only repeat the tenant repository; `DataResidencyService` uses `TenantOnboardingRepository`. New `region-rules.ts` (field rules, the value `on-premise`, and the statement of where storage, processing and AI services sit). API-TEN-11 `PUT /tenants/{tenant_id}/region`, body `region`, platform administrator only (right `tenant:region`); a region this installation does not offer is refused with the field named; a tenant in `onboarding` is pinned at once; any other open state is refused with `REGION_MOVE_NOT_ALLOWED` (422); the same region is a no-op; every change is audited with old and new region; the answer carries `residency`. | The contract names no body field; refusing a change once a tenant has left onboarding is a safe stop. AC-TEN-17 (other modules obey the pin) waits for those modules |
| Security pack (Sprint S11) | `tests/security/ten/test_security.py` runs against the real API in test mode: all 18 operations of the epic as no caller, a wrong token, the other role and another tenant; unknown fields, bad identifiers, malformed JSON, wrong types, an oversized body (413); the standard error shape; one end-to-end journey. It reuses the API fixture of `tests/contract` through its own `conftest.py` and uses only synthetic tenants made through the API instead of the shared seed scripts (S15). | 429 with headers and audit read-back through the API cannot be tested yet (two skipped tests with owners). A tenant administrator reads only its own tenant; another tenant's record answers 403 `OUT_OF_SCOPE` |
| Not built here | The removal job that runs after the waiting period (a later story); rate limiting on the routes (429 comes with the wiring of RateLimiter; the contract tests carry one skipped case for it); persistent audit and idempotency stores (in memory in test mode); the notices of a suspension or deletion; the export file builder (event worker); the settings read by other modules at the start of new work (FR-154.3 is proved here by saving at once and touching no other record) | Later stories |
| S06 and S07 | This story has no file upload and no outside address, so the two tests prove that a file or address field is refused as an unknown field | The criteria are generic to every screen |

Role names in the code: `A3` platform administrator (all tenants), `A4` tenant administrator (own tenant, read only). Rights used: `tenant:create`, `tenant:read`, `tenant:suspend`, `tenant:reactivate`, `tenant:delete`. {blue}These names are suggestions until the rights table of the identity module exists.{/blue}
