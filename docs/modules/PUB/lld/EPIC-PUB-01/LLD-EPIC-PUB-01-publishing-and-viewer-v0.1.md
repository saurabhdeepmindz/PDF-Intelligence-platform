# LLD - EPIC-PUB-01 Publishing and document viewer (APIs)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-PUB-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-PUB-01 Publishing and document viewer (APIs) |
| Module | M013 Publishing & Document Viewer |
| Stories | 9 (0 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 5 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 29 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/publishing` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/review` | Domain | Does not exist yet: create | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/publishing/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/publishing`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-PUB01-001 | `document_reviews` (status and revision, read only), `document_publications` | `document_publications` | One row for each document, so one published version at a time; every row carries the tenant identifier |
| US-PUB01-002 | `document_publications` (audience columns) | `document_publications` (audience columns) | Same record as the publication, so the audience survives a newer version; every row carries the tenant identifier |
| US-PUB01-003 | No table of its own; reads the publication, schedule, audience and controls records and the approved review | Same | Every row carries the tenant identifier; every condition is read again for each request |
| US-PUB01-004 | No table of its own; reads the publication, audience and controls records and the stored file | Same | Every row carries the tenant identifier; the block and the publication are read again for each request |
| US-PUB01-005 | No table of its own; four tenant settings keys (viewer_*) in `tenant_settings.limits` | Same | Every row carries the tenant identifier; the colours are checked for contrast on the saved result |
| US-PUB01-006 | `document_publications` (controls columns) | `document_publications` (controls columns) | Same record as the publication; everything allowed until blocked; every row carries the tenant identifier |
| US-PUB01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-PUB01-008 | `document_publications` (schedule columns), `document_reviews` (status, read only) | `document_publications` (schedule, status, expired_at) | Same record as the publication; instants kept in UTC; every row carries the tenant identifier |
| US-PUB01-009 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-PUB01-001 - Publish / unpublish: server rules (Backend)

Contracts: owns API-REV-09, API-REV-10; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/publish-unpublish.controller.ts | `PublishUnpublishController`: publishDocument(), unpublishDocument() | US-PUB01-001 | API-REV-09, API-REV-10 | ST-PUB01-001-BE-01 |
| backend/libs/publishing/src/services/publish-unpublish.service.ts | `PublishUnpublishService`: publishDocument(), unpublishDocument() | US-PUB01-001 | API-REV-09, API-REV-10 | ST-PUB01-001-BE-02 |
| backend/libs/publishing/src/repositories/publish-unpublish/contract.ts, database.ts, index.ts | `PublishUnpublishRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PUB01-001 | - | ST-PUB01-001-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/publish-unpublish.dto.ts | `PublishUnpublishDto`: one request and one response shape per contract | US-PUB01-001 | API-REV-09, API-REV-10 | ST-PUB01-001-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PublishUnpublishService.publishDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PublishUnpublishRepository.save, AuditWriter.write |
| PublishUnpublishService.unpublishDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PublishUnpublishRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PublishUnpublishController
  participant G as AccessGuard
  participant S as PublishUnpublishService
  participant R as PublishUnpublishRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/reviews/{review_id}/publish
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: publishDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-PUB01-002 - Audience & access rules: server rules (Backend)

Contracts: owns API-REV-11, API-REV-12; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/audience-access-rules.controller.ts | `AudienceAccessRulesController`: getAudience(), setAudience() | US-PUB01-002 | API-REV-11, API-REV-12 | ST-PUB01-002-BE-01 |
| backend/libs/publishing/src/services/audience-access-rules.service.ts | `AudienceAccessRulesService`: getAudience(), setAudience() | US-PUB01-002 | API-REV-11, API-REV-12 | ST-PUB01-002-BE-02 |
| backend/libs/publishing/src/repositories/audience-access-rules/contract.ts, database.ts, index.ts | `AudienceAccessRulesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PUB01-002 | - | ST-PUB01-002-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/audience-access-rules.dto.ts | `AudienceAccessRulesDto`: one request and one response shape per contract | US-PUB01-002 | API-REV-11, API-REV-12 | ST-PUB01-002-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AudienceAccessRulesService.getAudience | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, AudienceAccessRulesRepository.list |
| AudienceAccessRulesService.setAudience | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, AudienceAccessRulesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AudienceAccessRulesController
  participant G as AccessGuard
  participant S as AudienceAccessRulesService
  participant R as AudienceAccessRulesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/reviews/{review_id}/audience
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getAudience
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-PUB01-003 - Structured document viewer component: server rules (Backend)

Contracts: owns API-REV-14 (added at S166, with the viewer routes); uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/read-published-document.controller.ts | `ReadPublishedDocumentController`: getPublished() | US-PUB01-003 | API-REV-14 | ST-PUB01-003-BE-01 |
| backend/apps/platform-api/src/dtos/publishing/read-published-document.dto.ts | `ReadPublishedDocumentDto`: toPublished() | US-PUB01-003 | API-REV-14 | ST-PUB01-003-BE-01 |
| backend/libs/publishing/src/viewer-query.ts | `viewerQuery()`: reads reader_roles and reader_groups, refuses anything else | US-PUB01-003 | API-REV-14 | ST-PUB01-003-BE-01 |
| backend/libs/publishing/src/services/published-gate.ts | `PublishedGate`: open() - published now, not expired, reader in the audience (shared with API-REV-15) | US-PUB01-003 | API-REV-14, API-REV-15 | ST-PUB01-003-BE-02 |
| backend/libs/publishing/src/services/read-published-document.service.ts | `ReadPublishedDocumentService`: readPublished() | US-PUB01-003 | API-REV-14 | ST-PUB01-003-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| StructuredDocumentViewerComponentRules.checkFR100_1 | Apply requirement FR-100.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredDocumentViewerComponentRules.checkFR100_2 | Apply requirement FR-100.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredDocumentViewerComponentRules.checkFR100_3 | Apply requirement FR-100.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredDocumentViewerComponentRules.checkFR100_4 | Apply requirement FR-100.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructuredDocumentViewerComponentRules.checkFR100_5 | Apply requirement FR-100.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as StructuredDocumentViewerComponentRules
  participant P as StructuredDocumentViewerComponentPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-PUB01-004 - Original PDF viewer component: server rules (Backend)

Contracts: owns API-REV-15 (added at S167, with the viewer routes); uses API-REV-17 (the download block). Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/download-published-file.controller.ts | `DownloadPublishedFileController`: getPublishedFile() | US-PUB01-004 | API-REV-15 | ST-PUB01-004-BE-01 |
| backend/libs/publishing/src/services/download-published-file.service.ts | `DownloadPublishedFileService`: downloadFile() | US-PUB01-004 | API-REV-15 | ST-PUB01-004-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OriginalPDFViewerComponentRules.checkFR101_1 | Apply requirement FR-101.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OriginalPDFViewerComponentRules.checkFR101_2 | Apply requirement FR-101.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OriginalPDFViewerComponentRules.checkFR101_3 | Apply requirement FR-101.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OriginalPDFViewerComponentRules.checkFR101_4 | Apply requirement FR-101.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as OriginalPDFViewerComponentRules
  participant P as OriginalPDFViewerComponentPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-PUB01-005 - Theming & white-labelling: platform rules (Backend)

Contracts: owns none; uses API-TEN-10 and API-TEN-04 (the viewer theme is four more tenant settings; the viewer read, API-REV-14, shows the effective theme). Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/viewer-contrast.ts | `readable()`, `contrastRatio()`: the 4.5 to 1 reading rule | US-PUB01-005 | - | ST-PUB01-005-BE-01 |
| backend/libs/tenancy/src/tenant-settings-rules.ts | viewer_text_colour, viewer_background_colour, viewer_font, viewer_logo_url (names, defaults, field rules) | US-PUB01-005 | API-TEN-10, API-TEN-04 | ST-PUB01-005-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ThemingWhiteLabellingRules.checkFR102_1 | Apply requirement FR-102.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ThemingWhiteLabellingRules.checkFR102_2 | Apply requirement FR-102.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ThemingWhiteLabellingRules.checkFR102_3 | Apply requirement FR-102.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ThemingWhiteLabellingRules.checkFR102_4 | Apply requirement FR-102.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ThemingWhiteLabellingRules
  participant P as ThemingWhiteLabellingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-PUB01-006 - Download & export controls: server rules (Backend)

Contracts: owns API-REV-16, API-REV-17 (added at S164, with the viewer routes); uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/download-export-controls.controller.ts | `DownloadExportControlsController`: getControls(), setControls() | US-PUB01-006 | API-REV-16, API-REV-17 | ST-PUB01-006-BE-01 |
| backend/libs/publishing/src/services/download-export-controls.service.ts | `DownloadExportControlsService`: getControls(), setControls(), of() | US-PUB01-006 | API-REV-16, API-REV-17 | ST-PUB01-006-BE-02 |
| backend/libs/publishing/src/repositories/download-export-controls/contract.ts, database.ts, index.ts | `ControlsRepository`: find(), save() (the only code that touches PostgreSQL, rule B5) | US-PUB01-006 | - | ST-PUB01-006-BE-02 |
| backend/apps/platform-api/src/dtos/publishing/download-export-controls.dto.ts | `DownloadExportControlsDto`: one response shape for both contracts | US-PUB01-006 | API-REV-16, API-REV-17 | ST-PUB01-006-BE-01 |

The rules and policy files named below are replaced by the service: the platform rule runs inside the operations that serve a document.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/publishing/src/services/download-export-controls.rules.ts | `DownloadExportControlsRules`: one method per requirement of the story (see the steps table) | US-PUB01-006 | - | ST-PUB01-006-BE-01 |
| backend/libs/publishing/src/policies/download-export-controls.policy.ts | `DownloadExportControlsPolicy`: the decision of each rule, no I/O | US-PUB01-006 | - | ST-PUB01-006-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DownloadExportControlsRules.checkFR103_1 | Apply requirement FR-103.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DownloadExportControlsRules.checkFR103_2 | Apply requirement FR-103.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DownloadExportControlsRules.checkFR103_3 | Apply requirement FR-103.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DownloadExportControlsRules.checkFR103_4 | Apply requirement FR-103.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DownloadExportControlsRules
  participant P as DownloadExportControlsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-PUB01-007 - Accessibility: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/publishing/src/services/accessibility.rules.ts | `AccessibilityRules`: one method per requirement of the story (see the steps table) | US-PUB01-007 | - | ST-PUB01-007-BE-01 |
| backend/libs/publishing/src/policies/accessibility.policy.ts | `AccessibilityPolicy`: the decision of each rule, no I/O | US-PUB01-007 | - | ST-PUB01-007-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AccessibilityRules.checkFR104_1 | Apply requirement FR-104.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AccessibilityRules.checkFR104_2 | Apply requirement FR-104.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AccessibilityRules.checkFR104_3 | Apply requirement FR-104.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AccessibilityRules.checkFR104_4 | Apply requirement FR-104.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AccessibilityRules
  participant P as AccessibilityPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-PUB01-008 - Scheduled publishing & expiry: server rules (Backend)

Contracts: owns API-REV-13; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/scheduled-publishing-expiry.controller.ts | `ScheduledPublishingExpiryController`: setPublishSchedule() | US-PUB01-008 | API-REV-13 | ST-PUB01-008-BE-01 |
| backend/libs/publishing/src/services/scheduled-publishing-expiry.service.ts | `ScheduledPublishingExpiryService`: setPublishSchedule() | US-PUB01-008 | API-REV-13 | ST-PUB01-008-BE-02 |
| backend/libs/publishing/src/repositories/scheduled-publishing-expiry/contract.ts, database.ts, index.ts | `ScheduledPublishingExpiryRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-PUB01-008 | - | ST-PUB01-008-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/scheduled-publishing-expiry.dto.ts | `ScheduledPublishingExpiryDto`: one request and one response shape per contract | US-PUB01-008 | API-REV-13 | ST-PUB01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ScheduledPublishingExpiryService.setPublishSchedule | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ScheduledPublishingExpiryRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ScheduledPublishingExpiryController
  participant G as AccessGuard
  participant S as ScheduledPublishingExpiryService
  participant R as ScheduledPublishingExpiryRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/reviews/{review_id}/schedule
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setPublishSchedule
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-PUB01-009 - Check access, input limits and audit of publishing and document viewer (apis) end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/pub/test_security.py | `PublishingSecurityPack`: runs the security cases against every operation of the epic | US-PUB01-009 | all of the epic | ST-PUB01-009-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PublishingSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-REV-11 | getAudience | GET /api/v1/reviews/{review_id}/audience | US-PUB01-002 | consuming applications and SDK |
| API-REV-12 | setAudience | PUT /api/v1/reviews/{review_id}/audience | US-PUB01-002 | consuming applications and SDK |
| API-REV-09 | publishDocument | POST /api/v1/reviews/{review_id}/publish | US-PUB01-001 | consuming applications and SDK |
| API-REV-13 | setPublishSchedule | PUT /api/v1/reviews/{review_id}/schedule | US-PUB01-008 | consuming applications and SDK |
| API-REV-16 | getControls | GET /api/v1/reviews/{review_id}/controls | US-PUB01-006 | consuming applications and SDK |
| API-REV-17 | setControls | PUT /api/v1/reviews/{review_id}/controls | US-PUB01-006 | consuming applications and SDK |
| API-REV-14 | getPublishedDocument | GET /api/v1/published/{document_id} | US-PUB01-003 | consuming applications and SDK |
| API-REV-15 | downloadPublishedFile | GET /api/v1/published/{document_id}/file | US-PUB01-004 | consuming applications and SDK |
| API-REV-10 | unpublishDocument | POST /api/v1/reviews/{review_id}/unpublish | US-PUB01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-PUB01-001 · API-REV-09, API-REV-10 | AccessGuard.canActivate | ST-PUB01-001-BE-01 | AC-SEC-PUB-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-PUB01-001 · API-REV-09, API-REV-10 | RequestValidator.validate | ST-PUB01-001-BE-02 | AC-SEC-PUB-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-PUB01-001 · API-REV-09, API-REV-10 | RateLimiter.check | ST-PUB01-001-BE-02 | AC-SEC-PUB-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-PUB01-001 · API-REV-09, API-REV-10 | AuditWriter.write | ST-PUB01-001-BE-02 | AC-SEC-PUB-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Review and approval | INTERNAL-TBD-Future | EPIC-REV-01 | Approved state of a document | Fake or in-memory stand-in behind the same interface | Review epic merged |
| Viewer components | INTERNAL-TBD-Future | Client UI stream | Share and view APIs | Fake or in-memory stand-in behind the same interface | Client UI stream starts |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-PUB01-001 - Publish / unpublish: server rules | Owns the contracts the screens use |
| 2 | US-PUB01-002 - Audience & access rules: server rules | Owns the contracts the screens use |
| 3 | US-PUB01-003 - Structured document viewer component: platform rules | Platform rules, no route of its own |
| 4 | US-PUB01-004 - Original PDF viewer component: platform rules | Platform rules, no route of its own |
| 5 | US-PUB01-005 - Theming & white-labelling: platform rules | Platform rules, no route of its own |
| 6 | US-PUB01-006 - Download & export controls: platform rules | Platform rules, no route of its own |
| 7 | US-PUB01-007 - Accessibility: platform rules | Platform rules, no route of its own |
| 8 | US-PUB01-008 - Scheduled publishing & expiry: server rules | Owns the contracts the screens use |
| 9 | US-PUB01-009 - Check access, input limits and audit of publishing and document viewer (apis) end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 35 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 35 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 5 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W14 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W14 | Assumed - confirm: whether expiry dates are used for all document types. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R68, Sprint S160; 14 Dec 2026

Story US-PUB01-001 built publish and unpublish.

| Where | Added or decided | Why |
|---|---|---|
| publication-request | Reads the optional note of a publish or unpublish call | AC-SEC-PUB-02 |
| services/publish-unpublish.service | Publishes only an approved review, one version at a time, records who and when, repeats change nothing | AC-PUB-01, AC-PUB-02, AC-PUB-03, AC-PUB-04, AC-PUB-05 |
| repositories/publish-unpublish | Table document_publications, one row for each document | AC-PUB-05 |
| http/publishing-routes | POST publish and unpublish | AC-PUB-01, AC-PUB-02 |

### 6.2.1 Release R68, Sprint S161; 14 Dec 2026

Story US-PUB01-002 built the audience.

| Where | Added or decided | Why |
|---|---|---|
| audience-request | Reads the body: all users, or chosen roles and groups | AC-PUB-06, AC-PUB-07, AC-SEC-PUB-02 |
| audience-policy | Decides whether a reader is in the audience | AC-PUB-08 |
| services/audience-access-rules.service | Reads and sets the audience; mayOpen checks it at every opening | AC-PUB-06, AC-PUB-07, AC-PUB-08, AC-PUB-09 |
| services/publishing-access | Roles, the document of the path and the record of a refusal, shared with publish | AC-SEC-PUB-01, AC-SEC-PUB-04 |
| repositories/audience-access-rules | Audience columns of document_publications | AC-PUB-09 |

### 6.8.1 Release R68, Sprint S162; 14 Dec 2026

Story US-PUB01-008 built the schedule.

| Where | Added or decided | Why |
|---|---|---|
| zoned-time | Turns a local date and time in a time zone into an exact moment and back | AC-PUB-33 |
| schedule-request | Reads the body: local publish and expiry times, none cancels | AC-PUB-31, AC-PUB-32, AC-PUB-35 |
| services/scheduled-publishing-expiry.service | Sets, changes and cancels the schedule; runDue publishes and expires what is due; an expired document stays stored | AC-PUB-31, AC-PUB-32, AC-PUB-34, AC-PUB-35 |
| repositories/scheduled-publishing-expiry | Schedule columns and expired_at of document_publications | AC-PUB-34 |

### 6.9.1 Release R68, Sprint S163; 14 Dec 2026

Story US-PUB01-009 added the security pack and, through it, the compare-and-set of the publication.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/pub | The security pack of the epic | AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04 |
| repositories/publish-unpublish (save) | Saves only when nobody changed the publication since it was read; the loser answers as a repeat or PUBLICATION_CHANGED | AC-PUB-05 |

### 6.6.1 Release R68, Sprint S164; 14 Dec 2026

Story US-PUB01-006 built the controls (two new contracts).

| Where | Added or decided | Why |
|---|---|---|
| controls-request | Reads the body: download, print and copy as true or false | AC-PUB-23, AC-SEC-PUB-02 |
| services/download-export-controls.service | Reads and sets the controls; `of` reads them again for each request | AC-PUB-23, AC-PUB-24 |
| repositories/download-export-controls | Controls columns of document_publications | AC-PUB-23 |

### 6.5.1 Release R68, Sprint S165; 14 Dec 2026

Story US-PUB01-005 built the theme as tenant settings (no new contract).

| Where | Added or decided | Why |
|---|---|---|
| viewer-contrast | Reading rule: contrast of at least 4.5 to 1 | AC-PUB-19 |
| tenant-settings-rules | Four viewer_* settings, defaults and field rules | AC-PUB-19, AC-PUB-20 |
| services/tenant-level-configuration | Checks the saved colour pair, also after a reset | AC-PUB-19 |

### 6.3.1 Release R68, Sprint S166; 14 Dec 2026

Story US-PUB01-003 built the read of a published document (one new contract).

| Where | Added or decided | Why |
|---|---|---|
| viewer-query | Reads reader_roles and reader_groups, refuses anything else | AC-PUB-13, AC-SEC-PUB-02 |
| services/read-published-document | Opens a document published now: expiry, audience, approved version, controls, theme | AC-PUB-10, AC-PUB-11, AC-PUB-12, AC-PUB-13, AC-PUB-14 |

### 6.4.1 Release R68, Sprint S167; 14 Dec 2026

Story US-PUB01-004 built the download of the original file (one new contract) and the shared gate.

| Where | Added or decided | Why |
|---|---|---|
| services/published-gate | Published now, not expired, reader in the audience; used by both reader routes | AC-PUB-15, AC-PUB-18 |
| services/download-published-file | Refuses a blocked download, gives the file, records each download | AC-PUB-15, AC-PUB-16, AC-PUB-17 |

### 6.9.2 Release R68, Sprint S168; 14 Dec 2026

Story US-PUB01-009 extended the security pack to the viewer routes.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/pub (viewer) | Security pack of the read, the file, the controls and the theme | AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-03, AC-SEC-PUB-04 |
