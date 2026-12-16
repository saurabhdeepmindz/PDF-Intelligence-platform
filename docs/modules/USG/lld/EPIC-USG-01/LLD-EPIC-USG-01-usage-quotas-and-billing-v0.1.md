# LLD - EPIC-USG-01 Usage metering, plans, quotas and billing export

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-USG-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-USG-01 Usage metering, plans, quotas and billing export |
| Module | M024 Usage Metering, Quotas & Billing |
| Stories | 9 (3 Frontend, 5 Backend, 1 Integration) |
| Contracts owned | 10 |
| Screens | PADM-15, PADM-16, TADM-16 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 39 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/plans-usage` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/usage` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/plans-usage/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/plans-usage`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-USG01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-USG01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-USG01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-USG01-004 | `plans`, `usage_records`, `usage_statements`, `licences` | none | Every row carries the tenant identifier; changes in one transaction |
| US-USG01-005 | `plans`, `usage_records`, `usage_statements`, `licences` | `plans`, `usage_records`, `usage_statements`, `licences` | Every row carries the tenant identifier; changes in one transaction |
| US-USG01-006 | `plans`, `usage_records`, `usage_statements`, `licences` | `plans`, `usage_records`, `usage_statements`, `licences` | Every row carries the tenant identifier; changes in one transaction |
| US-USG01-007 | `plans`, `usage_records`, `usage_statements`, `licences` | `plans`, `usage_records`, `usage_statements`, `licences` | Every row carries the tenant identifier; changes in one transaction |
| US-USG01-008 | `plans`, `usage_records`, `usage_statements`, `licences` | `plans`, `usage_records`, `usage_statements`, `licences` | Every row carries the tenant identifier; changes in one transaction |
| US-USG01-009 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-USG01-001 - Plans and Quotas screen (Frontend)

Contracts: owns none; uses API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05. Screens: PADM-15.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | `PlansAndQuotasPage`: render(), handlePlans(), handleModulesOn(), handleTenantLimits(), handleWarnAt(), handlePlanChange(), renderRefusal(), maskSecret(), showLockedState() | US-USG01-001 | API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05 | ST-USG01-001-FE-01 |
| frontend/src/features/usage/hooks/usePlansAndQuotas.ts | `usePlansAndQuotas`: load(), submit(), reset() | US-USG01-001 | API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05 | ST-USG01-001-FE-02 |
| frontend/src/features/usage/services/plansandquotas.service.ts | `PlansAndQuotasService`: one method per contract used (listLicences, activateLicence, listPlans, createPlan, updatePlan, getTenantQuota, setTenantQuota) | US-USG01-001 | API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05 | ST-USG01-001-FE-03 |
| frontend/src/features/usage/schemas/plansandquotas.schema.ts | `PlansAndQuotasSchema`: comfort checks of the fields (the server decides) | US-USG01-001 | - | ST-USG01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlansAndQuotasPage.render | Draw the states of the HF page (HF-PADM-15-plans-and-quotas.html states: Plans, Limits of a tenant, When a plan change applies, Limit below current use, Limit reached, Plan in use cannot be deleted); show only what the role may see | usePlansAndQuotas.load |
| PlansAndQuotasPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| usePlansAndQuotas.submit | Check comfort rules, send once, disable the button until the answer, show the result | PlansAndQuotasService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as PlansAndQuotasPage
  participant H as usePlansAndQuotas
  participant A as PlansAndQuotasService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-USG01-002 - Usage and Billing Export screen (Frontend)

Contracts: owns none; uses API-USG-07, API-USG-08, API-USG-06. Screens: PADM-16.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/usage/components/UsageAndBillingExportPage/UsageAndBillingExportPage.tsx | `UsageAndBillingExportPage`: render(), handleUsageCounts(), handleRecordsBehindAFigure(), handleMonthlyStatements(), handleExportForBilling(), handleLicences(), renderRefusal(), maskSecret(), showLockedState() | US-USG01-002 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-002-FE-01 |
| frontend/src/features/usage/hooks/useUsageAndBillingExport.ts | `useUsageAndBillingExport`: load(), submit(), reset() | US-USG01-002 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-002-FE-02 |
| frontend/src/features/usage/services/usageandbillingexport.service.ts | `UsageAndBillingExportService`: one method per contract used (listUsageStatements, createUsageExport, getUsageSummary) | US-USG01-002 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-002-FE-03 |
| frontend/src/features/usage/schemas/usageandbillingexport.schema.ts | `UsageAndBillingExportSchema`: comfort checks of the fields (the server decides) | US-USG01-002 | - | ST-USG01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsageAndBillingExportPage.render | Draw the states of the HF page (HF-PADM-16-usage-and-billing-export.html states: Usage, Running figure (not final), Records behind a figure, Monthly statements, Issue a statement, Adjustment to an issued statement); show only what the role may see | useUsageAndBillingExport.load |
| UsageAndBillingExportPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useUsageAndBillingExport.submit | Check comfort rules, send once, disable the button until the answer, show the result | UsageAndBillingExportService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as UsageAndBillingExportPage
  participant H as useUsageAndBillingExport
  participant A as UsageAndBillingExportService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-USG01-003 - Usage and Billing Export screen (Frontend)

Contracts: owns none; uses API-USG-07, API-USG-08, API-USG-06. Screens: TADM-16.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/usage/components/UsageAndBillingExportPage/UsageAndBillingExportPage.tsx | `UsageAndBillingExportPage`: render(), handleUsageCounts(), handleRecordsBehindAFigure(), handleMonthlyStatements(), handleExportForBilling(), handleLicences(), renderRefusal(), maskSecret(), showLockedState() | US-USG01-003 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-003-FE-01 |
| frontend/src/features/usage/hooks/useUsageAndBillingExport.ts | `useUsageAndBillingExport`: load(), submit(), reset() | US-USG01-003 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-003-FE-02 |
| frontend/src/features/usage/services/usageandbillingexport.service.ts | `UsageAndBillingExportService`: one method per contract used (listUsageStatements, createUsageExport, getUsageSummary) | US-USG01-003 | API-USG-07, API-USG-08, API-USG-06 | ST-USG01-003-FE-03 |
| frontend/src/features/usage/schemas/usageandbillingexport.schema.ts | `UsageAndBillingExportSchema`: comfort checks of the fields (the server decides) | US-USG01-003 | - | ST-USG01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsageAndBillingExportPage.render | Draw the states of the HF page (HF-TADM-16-usage-and-billing-export.html states: Usage, Running figure (not final), Records behind a figure, Monthly statements, Export my usage, Export recorded); show only what the role may see | useUsageAndBillingExport.load |
| UsageAndBillingExportPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useUsageAndBillingExport.submit | Check comfort rules, send once, disable the button until the answer, show the result | UsageAndBillingExportService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as UsageAndBillingExportPage
  participant H as useUsageAndBillingExport
  participant A as UsageAndBillingExportService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-USG01-004 - Usage metering: server rules (Backend)

Contracts: owns API-USG-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/usage-metering.controller.ts | `UsageMeteringController`: getUsageSummary() | US-USG01-004 | API-USG-06 | ST-USG01-004-BE-01 |
| backend/libs/plans-usage/src/services/usage-metering.service.ts | `UsageMeteringService`: getUsageSummary() | US-USG01-004 | API-USG-06 | ST-USG01-004-BE-02 |
| backend/libs/plans-usage/src/repositories/usage-metering/contract.ts, database.ts, index.ts | `UsageMeteringRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-USG01-004 | - | ST-USG01-004-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/usage-metering.dto.ts | `UsageMeteringDto`: one request and one response shape per contract | US-USG01-004 | API-USG-06 | ST-USG01-004-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsageMeteringService.getUsageSummary | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, UsageMeteringRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as UsageMeteringController
  participant G as AccessGuard
  participant S as UsageMeteringService
  participant R as UsageMeteringRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/usage/summary
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getUsageSummary
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-USG01-005 - Quotas & limits: server rules (Backend)

Contracts: owns API-USG-04, API-USG-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/quotas-limits.controller.ts | `QuotasLimitsController`: getTenantQuota(), setTenantQuota() | US-USG01-005 | API-USG-04, API-USG-05 | ST-USG01-005-BE-01 |
| backend/libs/plans-usage/src/services/quotas-limits.service.ts | `QuotasLimitsService`: getTenantQuota(), setTenantQuota() | US-USG01-005 | API-USG-04, API-USG-05 | ST-USG01-005-BE-02 |
| backend/libs/plans-usage/src/repositories/quotas-limits/contract.ts, database.ts, index.ts | `QuotasLimitsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-USG01-005 | - | ST-USG01-005-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/quotas-limits.dto.ts | `QuotasLimitsDto`: one request and one response shape per contract | US-USG01-005 | API-USG-04, API-USG-05 | ST-USG01-005-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| QuotasLimitsService.getTenantQuota | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, QuotasLimitsRepository.list |
| QuotasLimitsService.setTenantQuota | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, QuotasLimitsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as QuotasLimitsController
  participant G as AccessGuard
  participant S as QuotasLimitsService
  participant R as QuotasLimitsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/usage/tenants/{tenant_id}/quota
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getTenantQuota
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-USG01-006 - Plans & entitlements: server rules (Backend)

Contracts: owns API-USG-01, API-USG-02, API-USG-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/plans-entitlements.controller.ts | `PlansEntitlementsController`: listPlans(), createPlan(), updatePlan() | US-USG01-006 | API-USG-01, API-USG-02, API-USG-03 | ST-USG01-006-BE-01 |
| backend/libs/plans-usage/src/services/plans-entitlements.service.ts | `PlansEntitlementsService`: listPlans(), createPlan(), updatePlan() | US-USG01-006 | API-USG-01, API-USG-02, API-USG-03 | ST-USG01-006-BE-02 |
| backend/libs/plans-usage/src/repositories/plans-entitlements/contract.ts, database.ts, index.ts | `PlansEntitlementsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-USG01-006 | - | ST-USG01-006-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/plans-entitlements.dto.ts | `PlansEntitlementsDto`: one request and one response shape per contract | US-USG01-006 | API-USG-01, API-USG-02, API-USG-03 | ST-USG01-006-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlansEntitlementsService.listPlans | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PlansEntitlementsRepository.list |
| PlansEntitlementsService.createPlan | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PlansEntitlementsRepository.save, AuditWriter.write |
| PlansEntitlementsService.updatePlan | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PlansEntitlementsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PlansEntitlementsController
  participant G as AccessGuard
  participant S as PlansEntitlementsService
  participant R as PlansEntitlementsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/usage/plans
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listPlans
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-USG01-007 - Usage reports & export: server rules (Backend)

Contracts: owns API-USG-07, API-USG-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/usage-reports-export.controller.ts | `UsageReportsExportController`: listUsageStatements(), createUsageExport() | US-USG01-007 | API-USG-07, API-USG-08 | ST-USG01-007-BE-01 |
| backend/libs/plans-usage/src/services/usage-reports-export.service.ts | `UsageReportsExportService`: listUsageStatements(), createUsageExport() | US-USG01-007 | API-USG-07, API-USG-08 | ST-USG01-007-BE-02 |
| backend/libs/plans-usage/src/repositories/usage-reports-export/contract.ts, database.ts, index.ts | `UsageReportsExportRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-USG01-007 | - | ST-USG01-007-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/usage-reports-export.dto.ts | `UsageReportsExportDto`: one request and one response shape per contract | US-USG01-007 | API-USG-07, API-USG-08 | ST-USG01-007-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsageReportsExportService.listUsageStatements | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, UsageReportsExportRepository.list |
| UsageReportsExportService.createUsageExport | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, UsageReportsExportRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as UsageReportsExportController
  participant G as AccessGuard
  participant S as UsageReportsExportService
  participant R as UsageReportsExportRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/usage/statements
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listUsageStatements
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-USG01-008 - Licence management (on-premise): server rules (Backend)

Contracts: owns API-USG-09, API-USG-10; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/licence-management-on-premise.controller.ts | `LicenceManagementOnPremiseController`: listLicences(), activateLicence() | US-USG01-008 | API-USG-09, API-USG-10 | ST-USG01-008-BE-01 |
| backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | `LicenceManagementOnPremiseService`: listLicences(), activateLicence() | US-USG01-008 | API-USG-09, API-USG-10 | ST-USG01-008-BE-02 |
| backend/libs/plans-usage/src/repositories/licence-management-on-premise/contract.ts, database.ts, index.ts | `LicenceManagementOnPremiseRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-USG01-008 | - | ST-USG01-008-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts | `LicenceManagementOnPremiseDto`: one request and one response shape per contract | US-USG01-008 | API-USG-09, API-USG-10 | ST-USG01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LicenceManagementOnPremiseService.listLicences | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, LicenceManagementOnPremiseRepository.list |
| LicenceManagementOnPremiseService.activateLicence | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, LicenceManagementOnPremiseRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as LicenceManagementOnPremiseController
  participant G as AccessGuard
  participant S as LicenceManagementOnPremiseService
  participant R as LicenceManagementOnPremiseRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/usage/licences
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listLicences
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-USG01-009 - Check access, input limits and audit of usage metering, plans, quotas and billing export end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/usg/test_security.py | `PlansUsageSecurityPack`: runs the security cases against every operation of the epic | US-USG01-009 | all of the epic | ST-USG01-009-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlansUsageSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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

### 6.10 US-USG01-010 - Usage statement corrections: server rules (Backend)

Contracts: owns API-USG-11; uses none. Screens: none. The route and the use case are added to the files of US-USG01-007 (same statement records); this story adds only the correction.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/plans-usage/usage-reports-export.controller.ts | `UsageReportsExportController`: addAdjustment() | US-USG01-010 | API-USG-11 | ST-USG01-010-BE-01 |
| backend/libs/plans-usage/src/services/usage-reports-export.service.ts | `UsageReportsExportService`: addAdjustment() | US-USG01-010 | API-USG-11 | ST-USG01-010-BE-02 |
| backend/libs/plans-usage/src/repositories/usage-reports-export/contract.ts, database.ts, index.ts | `UsageReportsExportRepository`: find(), addAdjustment() (the only code that touches PostgreSQL, rule B5) | US-USG01-010 | - | ST-USG01-010-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/usage-reports-export.dto.ts | `UsageReportsExportDto`: the adjustment response shape | US-USG01-010 | API-USG-11 | ST-USG01-010-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| UsageReportsExportService.addAdjustment | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, UsageReportsExportRepository.addAdjustment, AuditWriter.write |

## 7. Contract ownership

| Contract | Operation | Method and path | Owner story | Used by |
|---|---|---|---|---|
| API-USG-09 | listLicences | GET /api/v1/usage/licences | US-USG01-008 | US-USG01-001 |
| API-USG-10 | activateLicence | PUT /api/v1/usage/licences/{licence_id} | US-USG01-008 | US-USG01-001 |
| API-USG-01 | listPlans | GET /api/v1/usage/plans | US-USG01-006 | US-USG01-001 |
| API-USG-02 | createPlan | POST /api/v1/usage/plans | US-USG01-006 | US-USG01-001 |
| API-USG-03 | updatePlan | PATCH /api/v1/usage/plans/{plan_id} | US-USG01-006 | US-USG01-001 |
| API-USG-07 | listUsageStatements | GET /api/v1/usage/statements | US-USG01-007 | US-USG01-002, US-USG01-003 |
| API-USG-08 | createUsageExport | POST /api/v1/usage/statements/exports | US-USG01-007 | US-USG01-002, US-USG01-003 |
| API-USG-11 | createUsageAdjustment | POST /api/v1/usage/statements/{statement_id}/adjustments | US-USG01-010 | none (internal until a screen uses it) |
| API-USG-06 | getUsageSummary | GET /api/v1/usage/summary | US-USG01-004 | US-USG01-002, US-USG01-003 |
| API-USG-04 | getTenantQuota | GET /api/v1/usage/tenants/{tenant_id}/quota | US-USG01-005 | US-USG01-001 |
| API-USG-05 | setTenantQuota | PUT /api/v1/usage/tenants/{tenant_id}/quota | US-USG01-005 | US-USG01-001 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-USG01-006 · API-USG-01, API-USG-02 | AccessGuard.canActivate | ST-USG01-006-BE-01 | AC-SEC-PADM-15-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-USG01-006 · API-USG-01, API-USG-02 | TenantScopeFilter.apply | ST-USG01-006-BE-01 | AC-SEC-PADM-15-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they ope... | US-USG01-004 · API-USG-06 | AccessGuard.canActivate | ST-USG01-004-BE-01 | AC-SEC-PADM-16-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-USG01-004 · API-USG-06 | TenantScopeFilter.apply | ST-USG01-004-BE-01 | AC-SEC-PADM-16-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they ope... | US-USG01-004 · API-USG-06 | AccessGuard.canActivate | ST-USG01-004-BE-01 | AC-SEC-TADM-16-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-USG01-004 · API-USG-06 | TenantScopeFilter.apply | ST-USG01-004-BE-01 | AC-SEC-TADM-16-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-USG01-005 · API-USG-04, API-USG-05 | AccessGuard.canActivate | ST-USG01-005-BE-01 | AC-SEC-USG-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-USG01-002 | UsageAndBillingExportPage.maskSecret | ST-USG01-002-FE-01 | AC-SEC-PADM-16-06 | New (screen-specific) |
| A02 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | US-USG01-003 | UsageAndBillingExportPage.maskSecret | ST-USG01-003-FE-01 | AC-SEC-TADM-16-06 | New (screen-specific) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-USG01-004 · API-USG-06 | RequestValidator.validate | ST-USG01-004-BE-02 | AC-SEC-PADM-16-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-USG01-004 · API-USG-06 | RequestValidator.validate | ST-USG01-004-BE-02 | AC-SEC-TADM-16-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-USG01-005 · API-USG-04, API-USG-05 | RequestValidator.validate | ST-USG01-005-BE-02 | AC-SEC-USG-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-USG01-006 · API-USG-01, API-USG-02 | IdempotencyInterceptor.intercept | ST-USG01-006-BE-02 | AC-SEC-PADM-15-04 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-USG01-004 · API-USG-06 | IdempotencyInterceptor.intercept | ST-USG01-004-BE-02 | AC-SEC-PADM-16-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-USG01-004 · API-USG-06 | IdempotencyInterceptor.intercept | ST-USG01-004-BE-02 | AC-SEC-TADM-16-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-USG01-005 · API-USG-04, API-USG-05 | RateLimiter.check | ST-USG01-005-BE-02 | AC-SEC-USG-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-USG01-004 · API-USG-06 | FileInspector.inspect | ST-USG01-004-BE-02 | AC-SEC-PADM-16-07 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-USG01-004 · API-USG-06 | FileInspector.inspect | ST-USG01-004-BE-02 | AC-SEC-TADM-16-07 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-USG01-006 · API-USG-01, API-USG-02 | AuditWriter.write | ST-USG01-006-BE-02 | AC-SEC-PADM-15-03 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-USG01-004 · API-USG-06 | AuditWriter.write | ST-USG01-004-BE-02 | AC-SEC-PADM-16-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-USG01-004 · API-USG-06 | AuditWriter.write | ST-USG01-004-BE-02 | AC-SEC-TADM-16-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-USG01-005 · API-USG-04, API-USG-05 | AuditWriter.write | ST-USG01-005-BE-02 | AC-SEC-USG-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, rate limiter | Built before this epic in the build order | Baseline merged in sprint 1 |
| Tenant management | INTERNAL-CONFIRMED | EPIC-TEN-01 | Plan on the tenant | Built before this epic in the build order | Tenants epic merged |
| Billing system of the customer | EXTERNAL-CONFIRMED | - | Billing export file only (no live integration assumed) | Real service or the test-data scripts | Customer names a billing system |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-ADM-01 | Jobs, usage and audit figures on the dashboards (INTERNAL-TBD-Future) | Summary reads |
| EPIC-AIG-01 | Usage metering (AI cost per tenant) (INTERNAL-TBD-Future) | Usage record per AI call |
| EPIC-TEN-01 | Plans and quotas (plan chosen at creation) (INTERNAL-TBD-Future) | listPlans (API-USG-01) |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-USG01-004 - Usage metering: server rules | Owns the contracts the screens use |
| 2 | US-USG01-005 - Quotas & limits: server rules | Owns the contracts the screens use |
| 3 | US-USG01-006 - Plans & entitlements: server rules | Owns the contracts the screens use |
| 4 | US-USG01-007 - Usage reports & export: server rules | Owns the contracts the screens use |
| 5 | US-USG01-008 - Licence management (on-premise): server rules | Owns the contracts the screens use |
| 6 | US-USG01-001 - Plans and Quotas screen | Uses the contracts built before |
| 7 | US-USG01-002 - Usage and Billing Export screen | Uses the contracts built before |
| 8 | US-USG01-003 - Usage and Billing Export screen | Uses the contracts built before |
| 9 | US-USG01-009 - Check access, input limits and audit of usage metering, plans, quotas and billing export end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 32 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 10 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 22 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 23 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 40 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 23 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W29, W30 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-15 Plan change | Which plans and limits at launch? (CQ-13) | Customer (KCHSL) |
| PADM-15 | The plans are not agreed. | Product owner and KCHSL |
| PADM-15 | Not drawn: Overage rules | Product owner |
| PADM-16 Export for billing | Which format and fields does billing need? (CQ-14) | Customer (KCHSL) |
| PADM-16 | The billing format is not agreed. | Product owner and KCHSL |
| PADM-16 | Not drawn: Currency | Product owner |
| TADM-16 Export for billing | Which format and fields does billing need? (CQ-14) | Customer (KCHSL) |
| TADM-16 | The billing format is not agreed. | Product owner and KCHSL |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |

## 13. Differences found while building

### 13.1 Release R22, Sprint S41; 14 Dec 2026

Story US-USG01-006 (plans and entitlements, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Plan records | Migration: features, limits, status, one waiting change with its day on `plans`, with checks | AC-USG-05, AC-SEC-PADM-15-03 |
| `plan-rules.ts` | Feature list, limit names, body checks, start of next period, effect of a waiting change, plan needed for a feature | AC-USG-05 |
| PlansEntitlementsService | `listPlans`, `createPlan`, `changePlan` (audited, repeat-safe), `requireFeature` and `limitsOf` for other modules | AC-USG-05, AC-SEC-PADM-15-01 to 04 |
| Routes | `GET` and `POST /api/v1/usage/plans`, `PATCH /api/v1/usage/plans/{plan_id}`; rights plans:read, plans:write | API-USG-01, 02, 03 |
| Not built here | Moving a tenant to a plan, calls of the check from other modules, screens | Tenant, module and screen stories |

### 13.2 Release R22, Sprint S42; 14 Dec 2026

Story US-USG01-005 (quotas and limits, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Quota records | Migration: `tenant_quotas` (one row per tenant, own limits, removed with the tenant) | AC-USG-03, AC-SEC-USG-04 |
| `quota-rules.ts` | Body check, tenant value over plan value, soft limit 80 percent by default, judging a new request | AC-USG-03, 04 |
| QuotasLimitsService | `getTenantQuota`, `setTenantQuota` (one transaction, audited, repeat-safe), `checkUse` (refuses past the hard limit with the way to raise it, warns at the soft limit) | AC-USG-03, 04, AC-SEC-USG-01 to 04 |
| Routes | `GET` and `PUT /api/v1/usage/tenants/{tenant_id}/quota`; rights quota:read, quota:write | API-USG-04, 05 |
| Not built here | Use counting, calls of the check from intake, warning channel, screens | Metering, intake and screen stories |

### 13.3 Release R23, Sprint S43; 14 Dec 2026

Story US-USG01-004 (usage metering, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Usage records | Migration: `usage_records` (measure, whole quantity, source kind and name, when it happened) with checks and one row for each source and measure | FR-181.1 to 181.3 |
| `metering-rules.ts` | Measures, source kinds, month of a label, peak for storage, limit of a measure, state of the use | FR-181.1 |
| UsageMeteringService | `record` (counts a source once), `getUsageSummary` (tenant, platform, earlier month; own tenant only for a tenant administrator) | AC-SEC-PADM-16-01 to 04, AC-SEC-TADM-16-01, 02 |
| Quota service | Shows the use of the month in the quota of a tenant through a port | FR-182 |
| Route | `GET /api/v1/usage/summary`; right usage:read | API-USG-06 |
| Not built here | The callers that count, list of records, statements, screens | Worker, intake, statements and screen stories |

### 13.4 Release R23, Sprint S44; 14 Dec 2026

Story US-USG01-008 (licence management, server rules) was built. The skeleton files for the service, controller, DTO and repository were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Licence records | Migration: `licences` (digest of the key, customer, features, limits, dates, version) with checks; the key itself is not kept | FR-185.1, AC-SEC-USG-04 |
| `licence-rules.ts` | Key format and offline signature check, content checks, state (valid, expiring, expired), mode of the installation | AC-USG-08, 09, 10 |
| LicenceManagementOnPremiseService | `listLicences`, `activateLicence` (offline check, replace, one key one record, audited without the key, repeat-safe), `currentMode`, `checkExpiry` | AC-USG-08 to 10, AC-SEC-USG-01 to 04 |
| Routes | `GET /api/v1/usage/licences`, `PUT /api/v1/usage/licences/{licence_id}`; rights licence:read, licence:write; setting `LICENCE_PUBLIC_KEY` | API-USG-09, 10 |
| Not built here | Refusing new work in read-only mode, scheduler and warning channel, plan link, screens | Intake, notification and screen stories |

### 13.5 Release R24, Sprint S45; 14 Dec 2026

Story US-USG01-007 (usage reports and export, server rules) was built. The skeleton files were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Statement records | Migration: `usage_statements` (one per tenant and month) and `usage_adjustments`; triggers refuse any update | FR-184.1, AC-SEC-USG-04 |
| `statement-rules.ts` | Closed month, lines, adjustment checks, net, csv and json files | AC-USG-06, 07 |
| UsageReportsExportService | `listStatements`, `createUsageExport`, `buildExport`, `issueStatements`, `addAdjustment` | AC-USG-06, 07, AC-SEC-USG-01 to 04 |
| Routes | `GET /api/v1/usage/statements`, `POST /api/v1/usage/statements/exports`; rights statements:read, statements:export | API-USG-07, 08 |
| Not built here | Scheduler, export worker, adjustment route, screens | Scheduler, worker and screen stories |

### 13.6 Release R24, Sprint S46; 14 Dec 2026

Story US-USG01-009 (the epic security pack) was built as tests only. The skeleton in the pseudo-code mirror is kept as the design; the built pack is in `tests/security/usg/`.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/usg/test_usg_security.py` | One parametrised sweep over 10 operations for each caller type plus input, limit, licence key, key-repeat, size and error-shape cases and one journey | AC-SEC-USG-01 to 04 |
| Skipped cases | 429 and audit read-back, each with a named owner | Pending since the TEN pack |
| Not built here | Workers that count use, scheduler for statements, screens | Intake, scheduler and screen stories |

### 13.7 Release R26, Sprint S50; 14 Dec 2026

Story US-USG01-010 (usage statement corrections) was built on the code of US-USG01-007.

| Where | Added or decided | Why |
|---|---|---|
| UsageReportsExportService.addAdjustment | Now repeat-safe (key) and refuses unknown fields; platform administrator only | AC-USG-10, AC-SEC-USG-02 |
| Route | `POST /api/v1/usage/statements/{statement_id}/adjustments`; right statements:adjust | API-USG-11 |
| Not built here | Screen for corrections, removing an adjustment | Screen stories |
