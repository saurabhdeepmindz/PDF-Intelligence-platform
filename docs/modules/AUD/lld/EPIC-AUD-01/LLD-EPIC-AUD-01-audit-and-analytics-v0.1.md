# LLD - EPIC-AUD-01 Audit trail, analytics and operational exports

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-AUD-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-AUD-01 Audit trail, analytics and operational exports |
| Module | M025 Audit, Observability & Analytics |
| Stories | 9 (3 Frontend, 5 Backend, 1 Integration) |
| Contracts owned | 5 |
| Screens | PADM-18, PADM-19, TADM-18 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 35 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/audit-analytics` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/audit` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/audit-analytics/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/audit-analytics`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-AUD01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AUD01-002 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AUD01-003 | none directly | none directly | Data comes through the contracts the screen uses |
| US-AUD01-004 | `audit_events` | `audit_events` | Every row carries the tenant identifier; changes in one transaction |
| US-AUD01-005 | `audit_events` | none | Every row carries the tenant identifier; changes in one transaction |
| US-AUD01-006 | `audit_events` | none | Every row carries the tenant identifier; changes in one transaction |
| US-AUD01-007 | `audit_events` | none | Every row carries the tenant identifier; changes in one transaction |
| US-AUD01-008 | `audit_events` | `audit_events` | Every row carries the tenant identifier; changes in one transaction |
| US-AUD01-009 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-AUD01-001 - Audit Trail screen (Frontend)

Contracts: owns none; uses API-AUD-01, API-AUD-02. Screens: PADM-18.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/audit/components/AuditTrailPage/AuditTrailPage.tsx | `AuditTrailPage`: render(), handleCannotBeChanged(), handleFilters(), handleWho(), handleTenant(), handleExport(), renderRefusal(), maskSecret(), showLockedState() | US-AUD01-001 | API-AUD-01, API-AUD-02 | ST-AUD01-001-FE-01 |
| frontend/src/features/audit/hooks/useAuditTrail.ts | `useAuditTrail`: load(), submit(), reset() | US-AUD01-001 | API-AUD-01, API-AUD-02 | ST-AUD01-001-FE-02 |
| frontend/src/features/audit/services/audittrail.service.ts | `AuditTrailService`: one method per contract used (searchAuditEvents, createAuditExport) | US-AUD01-001 | API-AUD-01, API-AUD-02 | ST-AUD01-001-FE-03 |
| frontend/src/features/audit/schemas/audittrail.schema.ts | `AuditTrailSchema`: comfort checks of the fields (the server decides) | US-AUD01-001 | - | ST-AUD01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AuditTrailPage.render | Draw the states of the HF page (HF-PADM-18-audit-trail.html states: All records, Filtered, No results, Loading, Record (read-only drawer)); show only what the role may see | useAuditTrail.load |
| AuditTrailPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAuditTrail.submit | Check comfort rules, send once, disable the button until the answer, show the result | AuditTrailService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as AuditTrailPage
  participant H as useAuditTrail
  participant A as AuditTrailService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-AUD01-002 - Analytics screen (Frontend)

Contracts: owns none; uses none. Screens: PADM-19.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/audit/components/AnalyticsPage/AnalyticsPage.tsx | `AnalyticsPage`: render(), handleDocumentsProcessed(), handleOverTime(), handleAccuracy(), handleEngagement(), handleMonitoringExport(), renderRefusal(), maskSecret(), showLockedState() | US-AUD01-002 | none (UI only) | ST-AUD01-002-FE-01 |
| frontend/src/features/audit/hooks/useAnalytics.ts | `useAnalytics`: load(), submit(), reset() | US-AUD01-002 | none | ST-AUD01-002-FE-02 |
| frontend/src/features/audit/services/analytics.service.ts | `AnalyticsService`: one method per contract used (none) | US-AUD01-002 | none | ST-AUD01-002-FE-03 |
| frontend/src/features/audit/schemas/analytics.schema.ts | `AnalyticsSchema`: comfort checks of the fields (the server decides) | US-AUD01-002 | - | ST-AUD01-002-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AnalyticsPage.render | Draw the states of the HF page (HF-PADM-19-analytics.html states: Processing, Quality, Engagement, Monitoring export, No data yet); show only what the role may see | useAnalytics.load |
| AnalyticsPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAnalytics.submit | Check comfort rules, send once, disable the button until the answer, show the result | AnalyticsService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as AnalyticsPage
  participant H as useAnalytics
  participant A as AnalyticsService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.3 US-AUD01-003 - Audit Trail screen (Frontend)

Contracts: owns none; uses API-AUD-01, API-AUD-02. Screens: TADM-18.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/audit/components/AuditTrailPage/AuditTrailPage.tsx | `AuditTrailPage`: render(), handleCannotBeChanged(), handleFilters(), handleWho(), handleTenant(), handleExport(), renderRefusal(), maskSecret(), showLockedState() | US-AUD01-003 | API-AUD-01, API-AUD-02 | ST-AUD01-003-FE-01 |
| frontend/src/features/audit/hooks/useAuditTrail.ts | `useAuditTrail`: load(), submit(), reset() | US-AUD01-003 | API-AUD-01, API-AUD-02 | ST-AUD01-003-FE-02 |
| frontend/src/features/audit/services/audittrail.service.ts | `AuditTrailService`: one method per contract used (searchAuditEvents, createAuditExport) | US-AUD01-003 | API-AUD-01, API-AUD-02 | ST-AUD01-003-FE-03 |
| frontend/src/features/audit/schemas/audittrail.schema.ts | `AuditTrailSchema`: comfort checks of the fields (the server decides) | US-AUD01-003 | - | ST-AUD01-003-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AuditTrailPage.render | Draw the states of the HF page (HF-TADM-18-audit-trail.html states: All records, Filtered, No results, Loading, Record (read-only drawer), Tenant suspended); show only what the role may see | useAuditTrail.load |
| AuditTrailPage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useAuditTrail.submit | Check comfort rules, send once, disable the button until the answer, show the result | AuditTrailService |

```mermaid
sequenceDiagram
  actor U as Tenant administrator
  participant P as AuditTrailPage
  participant H as useAuditTrail
  participant A as AuditTrailService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.4 US-AUD01-004 - Audit trail: server rules (Backend)

Contracts: owns API-AUD-01, API-AUD-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/audit-analytics/audit-trail.controller.ts | `AuditTrailController`: searchAuditEvents(), createAuditExport() | US-AUD01-004 | API-AUD-01, API-AUD-02 | ST-AUD01-004-BE-01 |
| backend/libs/audit-analytics/src/services/audit-trail.service.ts | `AuditTrailService`: searchAuditEvents(), createAuditExport() | US-AUD01-004 | API-AUD-01, API-AUD-02 | ST-AUD01-004-BE-02 |
| backend/libs/audit-analytics/src/repositories/audit-trail/contract.ts, database.ts, index.ts | `AuditTrailRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AUD01-004 | - | ST-AUD01-004-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/audit-trail.dto.ts | `AuditTrailDto`: one request and one response shape per contract | US-AUD01-004 | API-AUD-01, API-AUD-02 | ST-AUD01-004-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AuditTrailService.searchAuditEvents | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, AuditTrailRepository.list |
| AuditTrailService.createAuditExport | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, AuditTrailRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AuditTrailController
  participant G as AccessGuard
  participant S as AuditTrailService
  participant R as AuditTrailRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/audit/events
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: searchAuditEvents
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-AUD01-005 - Processing analytics: server rules (Backend)

Contracts: owns API-AUD-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/audit-analytics/processing-analytics.controller.ts | `ProcessingAnalyticsController`: getProcessingAnalytics() | US-AUD01-005 | API-AUD-03 | ST-AUD01-005-BE-01 |
| backend/libs/audit-analytics/src/services/processing-analytics.service.ts | `ProcessingAnalyticsService`: getProcessingAnalytics() | US-AUD01-005 | API-AUD-03 | ST-AUD01-005-BE-02 |
| backend/libs/audit-analytics/src/repositories/processing-analytics/contract.ts, database.ts, index.ts | `ProcessingAnalyticsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AUD01-005 | - | ST-AUD01-005-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/processing-analytics.dto.ts | `ProcessingAnalyticsDto`: one request and one response shape per contract | US-AUD01-005 | API-AUD-03 | ST-AUD01-005-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ProcessingAnalyticsService.getProcessingAnalytics | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ProcessingAnalyticsRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ProcessingAnalyticsController
  participant G as AccessGuard
  participant S as ProcessingAnalyticsService
  participant R as ProcessingAnalyticsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/audit/analytics/processing
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getProcessingAnalytics
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-AUD01-006 - Quality analytics: server rules (Backend)

Contracts: owns API-AUD-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/audit-analytics/quality-analytics.controller.ts | `QualityAnalyticsController`: getQualityAnalytics() | US-AUD01-006 | API-AUD-04 | ST-AUD01-006-BE-01 |
| backend/libs/audit-analytics/src/services/quality-analytics.service.ts | `QualityAnalyticsService`: getQualityAnalytics() | US-AUD01-006 | API-AUD-04 | ST-AUD01-006-BE-02 |
| backend/libs/audit-analytics/src/repositories/quality-analytics/contract.ts, database.ts, index.ts | `QualityAnalyticsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AUD01-006 | - | ST-AUD01-006-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/quality-analytics.dto.ts | `QualityAnalyticsDto`: one request and one response shape per contract | US-AUD01-006 | API-AUD-04 | ST-AUD01-006-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| QualityAnalyticsService.getQualityAnalytics | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, QualityAnalyticsRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as QualityAnalyticsController
  participant G as AccessGuard
  participant S as QualityAnalyticsService
  participant R as QualityAnalyticsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/audit/analytics/quality
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getQualityAnalytics
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-AUD01-007 - Engagement analytics: server rules (Backend)

Contracts: owns API-AUD-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/audit-analytics/engagement-analytics.controller.ts | `EngagementAnalyticsController`: getEngagementAnalytics() | US-AUD01-007 | API-AUD-05 | ST-AUD01-007-BE-01 |
| backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | `EngagementAnalyticsService`: getEngagementAnalytics() | US-AUD01-007 | API-AUD-05 | ST-AUD01-007-BE-02 |
| backend/libs/audit-analytics/src/repositories/engagement-analytics/contract.ts, database.ts, index.ts | `EngagementAnalyticsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-AUD01-007 | - | ST-AUD01-007-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/engagement-analytics.dto.ts | `EngagementAnalyticsDto`: one request and one response shape per contract | US-AUD01-007 | API-AUD-05 | ST-AUD01-007-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EngagementAnalyticsService.getEngagementAnalytics | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, EngagementAnalyticsRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as EngagementAnalyticsController
  participant G as AccessGuard
  participant S as EngagementAnalyticsService
  participant R as EngagementAnalyticsRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/audit/analytics/engagement
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getEngagementAnalytics
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-AUD01-008 - Logs, metrics & tracing export: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/audit-analytics/src/services/logs-metrics-tracing-export.rules.ts | `LogsMetricsTracingExportRules`: one method per requirement of the story (see the steps table) | US-AUD01-008 | - | ST-AUD01-008-BE-01 |
| backend/libs/audit-analytics/src/policies/logs-metrics-tracing-export.policy.ts | `LogsMetricsTracingExportPolicy`: the decision of each rule, no I/O | US-AUD01-008 | - | ST-AUD01-008-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LogsMetricsTracingExportRules.checkFR190_1 | Apply requirement FR-190.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LogsMetricsTracingExportRules.checkFR190_2 | Apply requirement FR-190.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LogsMetricsTracingExportRules.checkFR190_3 | Apply requirement FR-190.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LogsMetricsTracingExportRules.checkFR190_4 | Apply requirement FR-190.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as LogsMetricsTracingExportRules
  participant P as LogsMetricsTracingExportPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-AUD01-009 - Check access, input limits and audit of audit trail, analytics and operational exports end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/aud/test_security.py | `AuditAnalyticsSecurityPack`: runs the security cases against every operation of the epic | US-AUD01-009 | all of the epic | ST-AUD01-009-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AuditAnalyticsSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-AUD-05 | getEngagementAnalytics | GET /api/v1/audit/analytics/engagement | US-AUD01-007 | consuming applications and SDK |
| API-AUD-03 | getProcessingAnalytics | GET /api/v1/audit/analytics/processing | US-AUD01-005 | consuming applications and SDK |
| API-AUD-04 | getQualityAnalytics | GET /api/v1/audit/analytics/quality | US-AUD01-006 | consuming applications and SDK |
| API-AUD-01 | searchAuditEvents | GET /api/v1/audit/events | US-AUD01-004 | US-AUD01-001, US-AUD01-003 |
| API-AUD-02 | createAuditExport | POST /api/v1/audit/exports | US-AUD01-004 | US-AUD01-001, US-AUD01-003 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-AUD01-006 · API-AUD-04 | AccessGuard.canActivate | ST-AUD01-006-BE-01 | AC-SEC-AUD-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they ope... | US-AUD01-004 · API-AUD-01, API-AUD-02 | AccessGuard.canActivate | ST-AUD01-004-BE-01 | AC-SEC-PADM-18-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AUD01-004 · API-AUD-01, API-AUD-02 | TenantScopeFilter.apply | ST-AUD01-004-BE-01 | AC-SEC-PADM-18-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-AUD01-005 · API-AUD-03 | AccessGuard.canActivate | ST-AUD01-005-BE-01 | AC-SEC-PADM-19-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AUD01-005 · API-AUD-03 | TenantScopeFilter.apply | ST-AUD01-005-BE-01 | AC-SEC-PADM-19-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they ope... | US-AUD01-004 · API-AUD-01, API-AUD-02 | AccessGuard.canActivate | ST-AUD01-004-BE-01 | AC-SEC-TADM-18-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-AUD01-004 · API-AUD-01, API-AUD-02 | TenantScopeFilter.apply | ST-AUD01-004-BE-01 | AC-SEC-TADM-18-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-AUD01-006 · API-AUD-04 | RequestValidator.validate | ST-AUD01-006-BE-02 | AC-SEC-AUD-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-AUD01-004 · API-AUD-01, API-AUD-02 | RequestValidator.validate | ST-AUD01-004-BE-02 | AC-SEC-PADM-18-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-AUD01-005 · API-AUD-03 | RequestValidator.validate | ST-AUD01-005-BE-02 | AC-SEC-PADM-19-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or... | US-AUD01-004 · API-AUD-01, API-AUD-02 | RequestValidator.validate | ST-AUD01-004-BE-02 | AC-SEC-TADM-18-03 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-AUD01-006 · API-AUD-04 | RateLimiter.check | ST-AUD01-006-BE-02 | AC-SEC-AUD-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AUD01-004 · API-AUD-01, API-AUD-02 | IdempotencyInterceptor.intercept | ST-AUD01-004-BE-02 | AC-SEC-PADM-18-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AUD01-005 · API-AUD-03 | IdempotencyInterceptor.intercept | ST-AUD01-005-BE-02 | AC-SEC-PADM-19-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-AUD01-004 · API-AUD-01, API-AUD-02 | IdempotencyInterceptor.intercept | ST-AUD01-004-BE-02 | AC-SEC-TADM-18-05 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-AUD01-004 · API-AUD-01, API-AUD-02 | FileInspector.inspect | ST-AUD01-004-BE-02 | AC-SEC-PADM-18-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-AUD01-005 · API-AUD-03 | FileInspector.inspect | ST-AUD01-005-BE-02 | AC-SEC-PADM-19-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-AUD01-004 · API-AUD-01, API-AUD-02 | FileInspector.inspect | ST-AUD01-004-BE-02 | AC-SEC-TADM-18-06 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-AUD01-006 · API-AUD-04 | AuditWriter.write | ST-AUD01-006-BE-02 | AC-SEC-AUD-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AUD01-004 · API-AUD-01, API-AUD-02 | AuditWriter.write | ST-AUD01-004-BE-02 | AC-SEC-PADM-18-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AUD01-005 · API-AUD-03 | AuditWriter.write | ST-AUD01-005-BE-02 | AC-SEC-PADM-19-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-AUD01-004 · API-AUD-01, API-AUD-02 | AuditWriter.write | ST-AUD01-004-BE-02 | AC-SEC-TADM-18-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Audit writer (append-only, hash chain) | Built before this epic in the build order | Baseline merged in sprint 1 |
| Monitoring stack (metrics, traces) | EXTERNAL-CONFIRMED | - | OTLP export | Real service or the test-data scripts | Customer names its monitoring tool |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-ADM-01 | Jobs, usage and audit figures on the dashboards (INTERNAL-TBD-Future) | Summary reads |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-AUD01-004 - Audit trail: server rules | Owns the contracts the screens use |
| 2 | US-AUD01-005 - Processing analytics: server rules | Owns the contracts the screens use |
| 3 | US-AUD01-006 - Quality analytics: server rules | Owns the contracts the screens use |
| 4 | US-AUD01-007 - Engagement analytics: server rules | Owns the contracts the screens use |
| 5 | US-AUD01-008 - Logs, metrics & tracing export: platform rules | Platform rules, no route of its own |
| 6 | US-AUD01-001 - Audit Trail screen | Uses the contracts built before |
| 7 | US-AUD01-002 - Analytics screen | Uses the contracts built before |
| 8 | US-AUD01-003 - Audit Trail screen | Uses the contracts built before |
| 9 | US-AUD01-009 - Check access, input limits and audit of audit trail, analytics and operational exports end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 26 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 11 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 15 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 9 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 36 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 16 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W31 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-18 Export | How long are records kept and how are they exported? (CQ-15) | Customer (KCHSL) |
| PADM-18 | Retention and export form are not agreed. | Product owner and KCHSL |
| PADM-18 | Not drawn: Large exports | Product owner |
| PADM-19 Engagement | Which analytics may a tenant see, and over which periods? (CQ-16) | Customer (KCHSL) |
| PADM-19 | What tenants may see is not agreed. | Product owner and KCHSL |
| PADM-19 | Not drawn: Choosing a period | Product owner |
| TADM-18 Export | How long are records kept and how are they exported? (CQ-15) | Customer (KCHSL) |
| TADM-18 | Retention and export form are not agreed. | Product owner and KCHSL |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R25, Sprint S47; 14 Dec 2026

Story US-AUD01-004 (audit trail, server rules) was built. The skeleton files were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| Audit lines | Migration: `audit_events` (one chain per tenant, unique link, result check); triggers refuse update and delete | FR-186.1, FR-186.2, AC-SEC-PADM-18-04 |
| `audit-trail-rules.ts` | Filters, time range (a date alone is the whole day), csv and json files | FR-186.4, 186.5 |
| AuditTrailService | `searchAuditEvents`, `createAuditExport`, `buildExport`; own tenant only for a tenant administrator | AC-SEC-PADM-18-01 to 05 |
| Routes | `GET /api/v1/audit/events`, `POST /api/v1/audit/exports`; rights audit:read, audit:export | API-AUD-01, 02 |
| Not built here | Export worker, retention clean-up, chain re-check, screens | Worker and screen stories |

### 13.2 Release R25, Sprint S48; 14 Dec 2026

Story US-AUD01-005 (processing analytics, server rules) was built. The skeleton files were replaced by the built code (before-copies in `archive/`).

| Where | Added or decided | Why |
|---|---|---|
| `processing-analytics-rules.ts` | Month, rates over ended work, text recognition share, rounding | FR-186.6, 186.7 |
| ProcessingAnalyticsService | `getProcessingAnalytics`: platform administrator only; usage counts from metering; by step or day | AC-AUD-01, 02 |
| Store | Reads `jobs` and `job_steps` through the database client only | AC-SEC-PADM-19-03 |
| Route | `GET /api/v1/audit/analytics/processing`; right analytics:read | API-AUD-03 |
| Not built here | Document type grouping, money cost, screens | Documents and screen stories |

### 13.3 Release R26, Sprint S49; 14 Dec 2026

Story US-AUD01-009 (the epic security pack) was built as tests only. The skeleton in the pseudo-code mirror is kept as the design; the built pack is in `tests/security/aud/`.

| Where | Added or decided | Why |
|---|---|---|
| `tests/security/aud/test_aud_security.py` | One parametrised sweep over 4 operations for each caller type plus input, trail-cannot-change, key-repeat, size, recording and error-shape cases and one journey | AC-SEC-PADM-18-01 to 05, AC-SEC-PADM-19-01 to 04 |
| Skipped cases | 429, with a named owner | Pending since the TEN pack |
| Not built here | Quality and engagement analytics, logs/metrics/tracing export | Their source modules |
