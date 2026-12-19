# LLD - EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-OPS-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more |
| Module | M004 PDF Core Operations (Manipulation Toolkit) |
| Stories | 10 (0 Frontend, 9 Backend, 1 Integration) |
| Contracts owned | 9 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 60 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/documents` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/pdf_operations` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/pdf_operations` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/storage` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/.../` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/...`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract. Python classes work through `platform_client`.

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
| US-OPS01-001 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-002 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-003 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-004 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-008 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-009 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-OPS01-010 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-OPS01-001 - Merge & split: server rules (Backend)

Contracts: owns API-DOC-18, API-DOC-19; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/merge-split.controller.ts | `MergeSplitController`: mergeDocuments(), splitDocument() | US-OPS01-001 | API-DOC-18, API-DOC-19 | ST-OPS01-001-BE-01 |
| backend/libs/tenancy/src/services/merge-split.service.ts | `MergeSplitService`: mergeDocuments(), splitDocument() | US-OPS01-001 | API-DOC-18, API-DOC-19 | ST-OPS01-001-BE-02 |
| backend/libs/tenancy/src/repositories/merge-split/contract.ts, database.ts, index.ts | `MergeSplitRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-001 | - | ST-OPS01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/merge-split.dto.ts | `MergeSplitDto`: one request and one response shape per contract | US-OPS01-001 | API-DOC-18, API-DOC-19 | ST-OPS01-001-BE-04 |
| {blue}ai/libs/pdf_operations/merge_split_step.py{/blue} | {blue}`MergeSplitStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-001 | - | ST-OPS01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MergeSplitService.mergeDocuments | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MergeSplitRepository.save, AuditWriter.write |
| MergeSplitService.splitDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, MergeSplitRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as MergeSplitController
  participant G as AccessGuard
  participant S as MergeSplitService
  participant R as MergeSplitRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/operations/merge
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: mergeDocuments
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-OPS01-002 - Page operations: server rules (Backend)

Contracts: owns API-DOC-20, API-DOC-36; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/page-operations.controller.ts | `PageOperationsController`: changePages() | US-OPS01-002 | API-DOC-20 | ST-OPS01-002-BE-01 |
| backend/libs/tenancy/src/services/page-operations.service.ts | `PageOperationsService`: changePages() | US-OPS01-002 | API-DOC-20 | ST-OPS01-002-BE-02 |
| backend/libs/tenancy/src/repositories/page-operations/contract.ts, database.ts, index.ts | `PageOperationsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-002 | - | ST-OPS01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/page-operations.dto.ts | `PageOperationsDto`: one request and one response shape per contract | US-OPS01-002 | API-DOC-20 | ST-OPS01-002-BE-04 |
| {blue}ai/libs/pdf_operations/page_operations_step.py{/blue} | {blue}`PageOperationsStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-002 | - | ST-OPS01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PageOperationsService.changePages | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PageOperationsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PageOperationsController
  participant G as AccessGuard
  participant S as PageOperationsService
  participant R as PageOperationsRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/operations/pages
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: changePages
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-OPS01-003 - Compression & optimisation: server rules (Backend)

Contracts: owns API-DOC-21; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/compression-optimisation.controller.ts | `CompressionOptimisationController`: compressDocument() | US-OPS01-003 | API-DOC-21 | ST-OPS01-003-BE-01 |
| backend/libs/tenancy/src/services/compression-optimisation.service.ts | `CompressionOptimisationService`: compressDocument() | US-OPS01-003 | API-DOC-21 | ST-OPS01-003-BE-02 |
| backend/libs/tenancy/src/repositories/compression-optimisation/contract.ts, database.ts, index.ts | `CompressionOptimisationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-003 | - | ST-OPS01-003-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/compression-optimisation.dto.ts | `CompressionOptimisationDto`: one request and one response shape per contract | US-OPS01-003 | API-DOC-21 | ST-OPS01-003-BE-04 |
| {blue}ai/libs/storage/compression_optimisation_step.py{/blue} | {blue}`CompressionOptimisationStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-003 | - | ST-OPS01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CompressionOptimisationService.compressDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, CompressionOptimisationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as CompressionOptimisationController
  participant G as AccessGuard
  participant S as CompressionOptimisationService
  participant R as CompressionOptimisationRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/operations/compress
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: compressDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-OPS01-004 - Watermarking & stamping: server rules (Backend)

Contracts: owns API-DOC-22; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/watermarking-stamping.controller.ts | `WatermarkingStampingController`: watermarkDocument() | US-OPS01-004 | API-DOC-22 | ST-OPS01-004-BE-01 |
| backend/libs/tenancy/src/services/watermarking-stamping.service.ts | `WatermarkingStampingService`: watermarkDocument() | US-OPS01-004 | API-DOC-22 | ST-OPS01-004-BE-02 |
| backend/libs/tenancy/src/repositories/watermarking-stamping/contract.ts, database.ts, index.ts | `WatermarkingStampingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-004 | - | ST-OPS01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/watermarking-stamping.dto.ts | `WatermarkingStampingDto`: one request and one response shape per contract | US-OPS01-004 | API-DOC-22 | ST-OPS01-004-BE-04 |
| {blue}ai/libs/pdf_operations/watermarking_stamping_step.py{/blue} | {blue}`WatermarkingStampingStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-004 | - | ST-OPS01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| WatermarkingStampingService.watermarkDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, WatermarkingStampingRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as WatermarkingStampingController
  participant G as AccessGuard
  participant S as WatermarkingStampingService
  participant R as WatermarkingStampingRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/operations/watermark
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: watermarkDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-OPS01-005 - Password protection & permissions: server rules (Backend)

Contracts: owns API-DOC-23; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/password-protection-permissions.controller.ts | `PasswordProtectionPermissionsController`: protectDocument() | US-OPS01-005 | API-DOC-23 | ST-OPS01-005-BE-01 |
| backend/libs/tenancy/src/services/password-protection-permissions.service.ts | `PasswordProtectionPermissionsService`: protectDocument() | US-OPS01-005 | API-DOC-23 | ST-OPS01-005-BE-02 |
| backend/libs/tenancy/src/repositories/password-protection-permissions/contract.ts, database.ts, index.ts | `PasswordProtectionPermissionsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-005 | - | ST-OPS01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/password-protection-permissions.dto.ts | `PasswordProtectionPermissionsDto`: one request and one response shape per contract | US-OPS01-005 | API-DOC-23 | ST-OPS01-005-BE-04 |
| {blue}ai/libs/pdf_operations/password_protection_permissions_step.py{/blue} | {blue}`PasswordProtectionPermissionsStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-005 | - | ST-OPS01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PasswordProtectionPermissionsService.protectDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PasswordProtectionPermissionsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PasswordProtectionPermissionsController
  participant G as AccessGuard
  participant S as PasswordProtectionPermissionsService
  participant R as PasswordProtectionPermissionsRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/operations/protect
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: protectDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-OPS01-006 - Bookmarks & outline: server rules (Backend)

Contracts: owns API-DOC-25; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/bookmarks-outline.controller.ts | `BookmarksOutlineController`: setDocumentOutline() | US-OPS01-006 | API-DOC-25 | ST-OPS01-006-BE-01 |
| backend/libs/tenancy/src/services/bookmarks-outline.service.ts | `BookmarksOutlineService`: setDocumentOutline() | US-OPS01-006 | API-DOC-25 | ST-OPS01-006-BE-02 |
| backend/libs/tenancy/src/repositories/bookmarks-outline/contract.ts, database.ts, index.ts | `BookmarksOutlineRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-006 | - | ST-OPS01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/bookmarks-outline.dto.ts | `BookmarksOutlineDto`: one request and one response shape per contract | US-OPS01-006 | API-DOC-25 | ST-OPS01-006-BE-04 |
| {blue}ai/libs/storage/bookmarks_outline_step.py{/blue} | {blue}`BookmarksOutlineStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-006 | - | ST-OPS01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| BookmarksOutlineService.setDocumentOutline | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, BookmarksOutlineRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as BookmarksOutlineController
  participant G as AccessGuard
  participant S as BookmarksOutlineService
  participant R as BookmarksOutlineRepository
  participant A as AuditWriter
  C->>K: PUT /api/v1/documents/{document_id}/outline
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: setDocumentOutline
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-OPS01-007 - Flatten & sanitise: server rules (Backend)

Contracts: owns API-DOC-24; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/flatten-sanitise.controller.ts | `FlattenSanitiseController`: flattenDocument() | US-OPS01-007 | API-DOC-24 | ST-OPS01-007-BE-01 |
| backend/libs/tenancy/src/services/flatten-sanitise.service.ts | `FlattenSanitiseService`: flattenDocument() | US-OPS01-007 | API-DOC-24 | ST-OPS01-007-BE-02 |
| backend/libs/tenancy/src/repositories/flatten-sanitise/contract.ts, database.ts, index.ts | `FlattenSanitiseRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-007 | - | ST-OPS01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/flatten-sanitise.dto.ts | `FlattenSanitiseDto`: one request and one response shape per contract | US-OPS01-007 | API-DOC-24 | ST-OPS01-007-BE-04 |
| {blue}ai/libs/pdf_operations/flatten_sanitise_step.py{/blue} | {blue}`FlattenSanitiseStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-007 | - | ST-OPS01-007-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FlattenSanitiseService.flattenDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, FlattenSanitiseRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as FlattenSanitiseController
  participant G as AccessGuard
  participant S as FlattenSanitiseService
  participant R as FlattenSanitiseRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/operations/flatten
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: flattenDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.8 US-OPS01-008 - PDF/A conversion: platform rules (Backend)

Contracts: owns API-DOC-37; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/pdf-a-conversion.rules.ts | `PDFAConversionRules`: one method per requirement of the story (see the steps table) | US-OPS01-008 | - | ST-OPS01-008-BE-01 |
| backend/libs/tenancy/src/policies/pdf-a-conversion.policy.ts | `PDFAConversionPolicy`: the decision of each rule, no I/O | US-OPS01-008 | - | ST-OPS01-008-BE-02 |
| {blue}ai/libs/pdf_operations/pdf_a_conversion_step.py{/blue} | {blue}`PDFAConversionStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-008 | - | ST-OPS01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PDFAConversionRules.checkFR032_1 | Apply requirement FR-032.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFAConversionRules.checkFR032_2 | Apply requirement FR-032.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFAConversionRules.checkFR032_3 | Apply requirement FR-032.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFAConversionRules.checkFR032_4 | Apply requirement FR-032.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PDFAConversionRules
  participant P as PDFAConversionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-OPS01-009 - Thumbnails & page rendering: server rules (Backend)

Contracts: owns API-DOC-17; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/thumbnails-page-rendering.controller.ts | `ThumbnailsPageRenderingController`: getPageImage() | US-OPS01-009 | API-DOC-17 | ST-OPS01-009-BE-01 |
| backend/libs/tenancy/src/services/thumbnails-page-rendering.service.ts | `ThumbnailsPageRenderingService`: getPageImage() | US-OPS01-009 | API-DOC-17 | ST-OPS01-009-BE-02 |
| backend/libs/tenancy/src/repositories/thumbnails-page-rendering/contract.ts, database.ts, index.ts | `ThumbnailsPageRenderingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPS01-009 | - | ST-OPS01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/thumbnails-page-rendering.dto.ts | `ThumbnailsPageRenderingDto`: one request and one response shape per contract | US-OPS01-009 | API-DOC-17 | ST-OPS01-009-BE-04 |
| {blue}ai/libs/storage/thumbnails_page_rendering_step.py{/blue} | {blue}`ThumbnailsPageRenderingStep`: run() (works through platform_client; never touches the database){/blue} | US-OPS01-009 | - | ST-OPS01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ThumbnailsPageRenderingService.getPageImage | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ThumbnailsPageRenderingRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ThumbnailsPageRenderingController
  participant G as AccessGuard
  participant S as ThumbnailsPageRenderingService
  participant R as ThumbnailsPageRenderingRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/pages/{page_number}/image
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getPageImage
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-OPS01-010 - Check access, input limits and audit of pdf core operations: merge, split, rotate, stamp and more end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ops/test_security.py | `OPSSecurityPack`: runs the security cases against every operation of the epic | US-OPS01-010 | all of the epic | ST-OPS01-010-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OPSSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-DOC-18 | mergeDocuments | POST /api/v1/documents/operations/merge | US-OPS01-001 | consuming applications and SDK |
| API-DOC-21 | compressDocument | POST /api/v1/documents/{document_id}/operations/compress | US-OPS01-003 | consuming applications and SDK |
| API-DOC-24 | flattenDocument | POST /api/v1/documents/{document_id}/operations/flatten | US-OPS01-007 | consuming applications and SDK |
| API-DOC-20 | changePages | POST /api/v1/documents/{document_id}/operations/pages | US-OPS01-002 | consuming applications and SDK |
| API-DOC-23 | protectDocument | POST /api/v1/documents/{document_id}/operations/protect | US-OPS01-005 | consuming applications and SDK |
| API-DOC-19 | splitDocument | POST /api/v1/documents/{document_id}/operations/split | US-OPS01-001 | consuming applications and SDK |
| API-DOC-22 | watermarkDocument | POST /api/v1/documents/{document_id}/operations/watermark | US-OPS01-004 | consuming applications and SDK |
| API-DOC-25 | setDocumentOutline | PUT /api/v1/documents/{document_id}/outline | US-OPS01-006 | consuming applications and SDK |
| API-DOC-17 | getPageImage | GET /api/v1/documents/{document_id}/pages/{page_number}/image | US-OPS01-009 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-OPS01-001 · API-DOC-18, API-DOC-19 | AccessGuard.canActivate | ST-OPS01-001-BE-01 | AC-SEC-OPS-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-OPS01-001 · API-DOC-18, API-DOC-19 | RequestValidator.validate | ST-OPS01-001-BE-02 | AC-SEC-OPS-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-OPS01-001 · API-DOC-18, API-DOC-19 | RateLimiter.check | ST-OPS01-001-BE-02 | AC-SEC-OPS-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-OPS01-001 · API-DOC-18, API-DOC-19 | AuditWriter.write | ST-OPS01-001-BE-02 | AC-SEC-OPS-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-OPS01-001 - Merge & split: server rules | Owns the contracts the screens use |
| 2 | US-OPS01-002 - Page operations: server rules | Owns the contracts the screens use |
| 3 | US-OPS01-003 - Compression & optimisation: server rules | Owns the contracts the screens use |
| 4 | US-OPS01-004 - Watermarking & stamping: server rules | Owns the contracts the screens use |
| 5 | US-OPS01-005 - Password protection & permissions: server rules | Owns the contracts the screens use |
| 6 | US-OPS01-006 - Bookmarks & outline: server rules | Owns the contracts the screens use |
| 7 | US-OPS01-007 - Flatten & sanitise: server rules | Owns the contracts the screens use |
| 8 | US-OPS01-008 - PDF/A conversion: platform rules | Route API-DOC-37 added on the product owner approval of 19 Dec 2026 |
| 9 | US-OPS01-009 - Thumbnails & page rendering: server rules | Owns the contracts the screens use |
| 10 | US-OPS01-010 - Check access, input limits and audit of pdf core operations: merge, split, rotate, stamp and more end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 36 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 36 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 9 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 36 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W6 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W6 | Assumed - confirm: how many operations one request may contain is a limit set per tenant. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R36, Sprint S69; 14 Dec 2026

Story US-OPS01-001 added merge and split rules, a service, a repository and two routes.

| Where | Added or decided | Why |
|---|---|---|
| operations/merge-split-rules | Merge list, split modes, page ranges | AC-OPS-01, AC-OPS-02, AC-OPS-04 |
| MergeSplitService | Check, queue, audit, idempotency | AC-OPS-03, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Table document_operations and column documents.page_count | Keeps the request; page count read at upload | AC-OPS-02, AC-OPS-04 |
| Not built here | Worker, bookmark and section splits, status route | Later |

### 13.2 Release R36, Sprint S70; 14 Dec 2026

Story US-OPS01-002 added page operation rules, two services, one shared class and two routes.

| Where | Added or decided | Why |
|---|---|---|
| operations/page-operations-rules | Steps and the page count followed step by step | AC-OPS-05, AC-OPS-06, AC-OPS-08 |
| PageOperationsService | Check, queue, audit, idempotency | AC-OPS-07, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| DocumentOperationsService | Read a request by its job reference | AC-OPS-07, AC-SEC-OPS-01 |
| OperationSupport | What every operation service shares | AC-SEC-OPS-01, AC-SEC-OPS-04 |
| Not built here | Worker | Later |

### 13.3 Release R37, Sprint S71; 14 Dec 2026

Story US-OPS01-003 added compression rules, a service and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/compression-rules | Quality level, web view, replace the original | AC-OPS-09, AC-OPS-10, AC-OPS-12 |
| CompressionOptimisationService | Check, size before, queue, audit, idempotency | AC-OPS-11, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Operation route | Shows size before and size after | AC-OPS-11 |
| Not built here | Worker | Later |

### 13.4 Release R37, Sprint S72; 14 Dec 2026

Story US-OPS01-004 added watermark rules, a service and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/watermark-rules | Stamp kinds, positions, size, opacity, pages, image check | AC-OPS-13, AC-OPS-14, AC-OPS-15 |
| WatermarkStampingService | Check, pages stamped, queue, audit, idempotency; result is a new document | AC-OPS-16, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker | Later |

### 13.5 Release R38, Sprint S73; 14 Dec 2026

Story US-OPS01-005 added protect rules, a sealer, a service and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/protect-rules | Actions, password limits, rights; messages never repeat a password | AC-OPS-17, AC-OPS-18, AC-OPS-19 |
| services/secret-sealer | AES-256-GCM seal with the platform key | AC-OPS-20 |
| PasswordProtectionService | Check, seal, queue, audit without passwords, idempotency | AC-OPS-20, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker and removal of the sealed password | Later |

### 13.6 Release R38, Sprint S74; 14 Dec 2026

Story US-OPS01-006 added outline rules, a service and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/outline-rules | Mode, bookmark fields, nesting, page check | AC-OPS-21, AC-OPS-23, AC-OPS-24 |
| OutlineService | Check, queue, audit, idempotency; generate marked generated | AC-OPS-22, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker; generation from structure | Later |

### 13.7 Release R39, Sprint S75; 14 Dec 2026

Story US-OPS01-007 added flatten rules, a service and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/flatten-rules | Five actions, no repeats, title | AC-OPS-25, AC-OPS-26, AC-OPS-28 |
| FlattenService | Check, queue, audit, idempotency | AC-OPS-27, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker and report of what was removed | Later |

### 13.8 Release R39, Sprint S76; 14 Dec 2026

Story US-OPS01-008 added PDF/A rules, a service and one route (API-DOC-37).

| Where | Added or decided | Why |
|---|---|---|
| operations/pdfa-rules | Level 1b, 2b or 3b, title | AC-OPS-29, AC-OPS-32 |
| PdfaService | Check, queue, audit, idempotency; new document linked to source | AC-OPS-30, AC-OPS-31, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker and the report of what was changed | Later |

### 13.9 Release R40, Sprint S77; 14 Dec 2026

Story US-OPS01-009 added render rules, a service, a reuse lookup and one route.

| Where | Added or decided | Why |
|---|---|---|
| operations/render-rules | Page text, format, dpi, thumbnail, reuse key | AC-OPS-33, AC-OPS-34, AC-OPS-35 |
| RenderService | Check, reuse, queue, audit once | AC-OPS-36, AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-04 |
| Not built here | Worker that draws and keeps the pictures | Later |

### 13.10 Release R40, Sprint S78; 14 Dec 2026

Story US-OPS01-010 (security pack) added a test pack only; no product code changed.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | Abuse cases on every operation of the epic | AC-SEC-OPS-01, AC-SEC-OPS-02, AC-SEC-OPS-03, AC-SEC-OPS-04 |
| Not built here | 429 rate limiting, environment controls, the worker | Later |
