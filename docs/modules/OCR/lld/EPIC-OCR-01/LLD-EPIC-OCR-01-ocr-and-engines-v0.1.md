# LLD - EPIC-OCR-01 OCR processing and the engines and storage settings

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-OCR-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-OCR-01 OCR processing and the engines and storage settings |
| Module | M006 OCR & Scanned Document Processing |
| Stories | 10 (1 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 4 |
| Screens | PADM-22 |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 37 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/engines` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/ocr` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/ocr` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/document_runtime` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/storage` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `FileInspector` - Check a file by content, size and type | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/file-inspector.ts` |
| `IdempotencyInterceptor` - Return the first result for a repeated request | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` |
| `OutboundClient` - Call an outside address with a timeout, an allow-list and no internal detail in errors | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/outbound-client.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| `TenantScopeFilter` - Add the caller's tenant to every read and write | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/tenant-scope.filter.ts` |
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
| US-OCR01-001 | none directly | none directly | Data comes through the contracts the screen uses |
| US-OCR01-002 | `engines` | none | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-003 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-004 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-005 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-006 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-007 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-008 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-009 | `engines` | `engines` | Every row carries the tenant identifier; changes in one transaction |
| US-OCR01-010 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-OCR01-001 - Engines and Storage screen (Frontend)

Contracts: owns none; uses API-ENG-01, API-ENG-02, API-ENG-03. Screens: PADM-22.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| frontend/src/features/engines/components/EnginesAndStoragePage/EnginesAndStoragePage.tsx | `EnginesAndStoragePage`: render(), handleEngines(), handleAllowed(), handleStorageBackEnds(), handleConnectionCheck(), handleClouds(), renderRefusal(), maskSecret(), showLockedState() | US-OCR01-001 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-001-FE-01 |
| frontend/src/features/engines/hooks/useEnginesAndStorage.ts | `useEnginesAndStorage`: load(), submit(), reset() | US-OCR01-001 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-001-FE-02 |
| frontend/src/features/engines/services/enginesandstorage.service.ts | `EnginesAndStorageService`: one method per contract used (listEngines, updateEngine, testEngine) | US-OCR01-001 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-001-FE-03 |
| frontend/src/features/engines/schemas/enginesandstorage.schema.ts | `EnginesAndStorageSchema`: comfort checks of the fields (the server decides) | US-OCR01-001 | - | ST-OCR01-001-FE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EnginesAndStoragePage.render | Draw the states of the HF page (HF-PADM-22-engines-and-storage.html states: Engines, Storage back ends, Connection failed); show only what the role may see | useEnginesAndStorage.load |
| EnginesAndStoragePage.renderRefusal | Show the message of the contract when the server answers 401, 403 or 422; keep the user's input | none |
| useEnginesAndStorage.submit | Check comfort rules, send once, disable the button until the answer, show the result | EnginesAndStorageService |

```mermaid
sequenceDiagram
  actor U as Platform administrator
  participant P as EnginesAndStoragePage
  participant H as useEnginesAndStorage
  participant A as EnginesAndStorageService
  participant API as platform-api
  U->>P: open the screen
  P->>H: load()
  H->>A: call the contract
  A->>API: HTTPS request
  API-->>A: envelope or standard error
  A-->>H: data or error
  H-->>P: state to draw
```

### 6.2 US-OCR01-002 - OCR for scanned pages: server rules (Backend)

Contracts: owns API-CNT-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/ocr-for-scanned-pages.controller.ts | `OCRForScannedPagesController`: getContentOcr() | US-OCR01-002 | API-CNT-08 | ST-OCR01-002-BE-01 |
| backend/libs/tenancy/src/services/ocr-for-scanned-pages.service.ts | `OCRForScannedPagesService`: getContentOcr() | US-OCR01-002 | API-CNT-08 | ST-OCR01-002-BE-02 |
| backend/libs/tenancy/src/repositories/ocr-for-scanned-pages/contract.ts, database.ts, index.ts | `OCRForScannedPagesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OCR01-002 | - | ST-OCR01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/ocr-for-scanned-pages.dto.ts | `OCRForScannedPagesDto`: one request and one response shape per contract | US-OCR01-002 | API-CNT-08 | ST-OCR01-002-BE-04 |
| {blue}ai/libs/ocr/ocr_for_scanned_pages_step.py{/blue} | {blue}`OCRForScannedPagesStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-002 | - | ST-OCR01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OCRForScannedPagesService.getContentOcr | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, OCRForScannedPagesRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as OCRForScannedPagesController
  participant G as AccessGuard
  participant S as OCRForScannedPagesService
  participant R as OCRForScannedPagesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/ocr
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentOcr
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-OCR01-003 - Automatic OCR routing: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/automatic-ocr-routing.rules.ts | `AutomaticOCRRoutingRules`: one method per requirement of the story (see the steps table) | US-OCR01-003 | - | ST-OCR01-003-BE-01 |
| backend/libs/tenancy/src/policies/automatic-ocr-routing.policy.ts | `AutomaticOCRRoutingPolicy`: the decision of each rule, no I/O | US-OCR01-003 | - | ST-OCR01-003-BE-02 |
| {blue}ai/libs/document_runtime/automatic_ocr_routing_step.py{/blue} | {blue}`AutomaticOCRRoutingStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-003 | - | ST-OCR01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AutomaticOCRRoutingRules.checkFR044_1 | Apply requirement FR-044.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AutomaticOCRRoutingRules.checkFR044_2 | Apply requirement FR-044.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AutomaticOCRRoutingRules.checkFR044_3 | Apply requirement FR-044.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AutomaticOCRRoutingRules.checkFR044_4 | Apply requirement FR-044.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AutomaticOCRRoutingRules
  participant P as AutomaticOCRRoutingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-OCR01-004 - Image pre-processing: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/image-pre-processing.rules.ts | `ImagePreProcessingRules`: one method per requirement of the story (see the steps table) | US-OCR01-004 | - | ST-OCR01-004-BE-01 |
| backend/libs/tenancy/src/policies/image-pre-processing.policy.ts | `ImagePreProcessingPolicy`: the decision of each rule, no I/O | US-OCR01-004 | - | ST-OCR01-004-BE-02 |
| {blue}ai/libs/storage/image_pre_processing_step.py{/blue} | {blue}`ImagePreProcessingStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-004 | - | ST-OCR01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ImagePreProcessingRules.checkFR045_1 | Apply requirement FR-045.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ImagePreProcessingRules.checkFR045_2 | Apply requirement FR-045.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ImagePreProcessingRules.checkFR045_3 | Apply requirement FR-045.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ImagePreProcessingRules.checkFR045_4 | Apply requirement FR-045.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ImagePreProcessingRules.checkFR045_5 | Apply requirement FR-045.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ImagePreProcessingRules
  participant P as ImagePreProcessingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-OCR01-005 - Multi-language OCR: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/multi-language-ocr.rules.ts | `MultiLanguageOCRRules`: one method per requirement of the story (see the steps table) | US-OCR01-005 | - | ST-OCR01-005-BE-01 |
| backend/libs/tenancy/src/policies/multi-language-ocr.policy.ts | `MultiLanguageOCRPolicy`: the decision of each rule, no I/O | US-OCR01-005 | - | ST-OCR01-005-BE-02 |
| {blue}ai/libs/ocr/multi_language_ocr_step.py{/blue} | {blue}`MultiLanguageOCRStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-005 | - | ST-OCR01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MultiLanguageOCRRules.checkFR046_1 | Apply requirement FR-046.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageOCRRules.checkFR046_2 | Apply requirement FR-046.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageOCRRules.checkFR046_3 | Apply requirement FR-046.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageOCRRules.checkFR046_4 | Apply requirement FR-046.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as MultiLanguageOCRRules
  participant P as MultiLanguageOCRPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-OCR01-006 - Searchable PDF output: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/searchable-pdf-output.rules.ts | `SearchablePDFOutputRules`: one method per requirement of the story (see the steps table) | US-OCR01-006 | - | ST-OCR01-006-BE-01 |
| backend/libs/tenancy/src/policies/searchable-pdf-output.policy.ts | `SearchablePDFOutputPolicy`: the decision of each rule, no I/O | US-OCR01-006 | - | ST-OCR01-006-BE-02 |
| {blue}ai/libs/ocr/searchable_pdf_output_step.py{/blue} | {blue}`SearchablePDFOutputStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-006 | - | ST-OCR01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SearchablePDFOutputRules.checkFR047_1 | Apply requirement FR-047.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SearchablePDFOutputRules.checkFR047_2 | Apply requirement FR-047.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SearchablePDFOutputRules.checkFR047_3 | Apply requirement FR-047.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SearchablePDFOutputRules.checkFR047_4 | Apply requirement FR-047.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SearchablePDFOutputRules.checkFR047_5 | Apply requirement FR-047.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SearchablePDFOutputRules
  participant P as SearchablePDFOutputPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-OCR01-007 - Handwriting recognition: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/handwriting-recognition.rules.ts | `HandwritingRecognitionRules`: one method per requirement of the story (see the steps table) | US-OCR01-007 | - | ST-OCR01-007-BE-01 |
| backend/libs/tenancy/src/policies/handwriting-recognition.policy.ts | `HandwritingRecognitionPolicy`: the decision of each rule, no I/O | US-OCR01-007 | - | ST-OCR01-007-BE-02 |
| {blue}ai/libs/document_runtime/handwriting_recognition_step.py{/blue} | {blue}`HandwritingRecognitionStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-007 | - | ST-OCR01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HandwritingRecognitionRules.checkFR048_1 | Apply requirement FR-048.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HandwritingRecognitionRules.checkFR048_2 | Apply requirement FR-048.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HandwritingRecognitionRules.checkFR048_3 | Apply requirement FR-048.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HandwritingRecognitionRules.checkFR048_4 | Apply requirement FR-048.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HandwritingRecognitionRules
  participant P as HandwritingRecognitionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-OCR01-008 - Pluggable OCR engines: server rules (Backend)

Contracts: owns API-ENG-01, API-ENG-02, API-ENG-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/pluggable-ocr-engines.controller.ts | `PluggableOCREnginesController`: listEngines(), updateEngine(), testEngine() | US-OCR01-008 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-008-BE-01 |
| backend/libs/tenancy/src/services/pluggable-ocr-engines.service.ts | `PluggableOCREnginesService`: listEngines(), updateEngine(), testEngine() | US-OCR01-008 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-008-BE-02 |
| backend/libs/tenancy/src/repositories/pluggable-ocr-engines/contract.ts, database.ts, index.ts | `PluggableOCREnginesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OCR01-008 | - | ST-OCR01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/pluggable-ocr-engines.dto.ts | `PluggableOCREnginesDto`: one request and one response shape per contract | US-OCR01-008 | API-ENG-01, API-ENG-02, API-ENG-03 | ST-OCR01-008-BE-04 |
| {blue}ai/libs/storage/pluggable_ocr_engines_step.py{/blue} | {blue}`PluggableOCREnginesStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-008 | - | ST-OCR01-008-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PluggableOCREnginesService.listEngines | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, PluggableOCREnginesRepository.list |
| PluggableOCREnginesService.updateEngine | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PluggableOCREnginesRepository.save, AuditWriter.write |
| PluggableOCREnginesService.testEngine | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, PluggableOCREnginesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as PluggableOCREnginesController
  participant G as AccessGuard
  participant S as PluggableOCREnginesService
  participant R as PluggableOCREnginesRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/engines
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listEngines
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-OCR01-009 - Low-confidence flagging: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/low-confidence-flagging.rules.ts | `LowConfidenceFlaggingRules`: one method per requirement of the story (see the steps table) | US-OCR01-009 | - | ST-OCR01-009-BE-01 |
| backend/libs/tenancy/src/policies/low-confidence-flagging.policy.ts | `LowConfidenceFlaggingPolicy`: the decision of each rule, no I/O | US-OCR01-009 | - | ST-OCR01-009-BE-02 |
| {blue}ai/libs/ocr/low_confidence_flagging_step.py{/blue} | {blue}`LowConfidenceFlaggingStep`: run() (works through platform_client; never touches the database){/blue} | US-OCR01-009 | - | ST-OCR01-009-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LowConfidenceFlaggingRules.checkFR050_1 | Apply requirement FR-050.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LowConfidenceFlaggingRules.checkFR050_2 | Apply requirement FR-050.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LowConfidenceFlaggingRules.checkFR050_3 | Apply requirement FR-050.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LowConfidenceFlaggingRules.checkFR050_4 | Apply requirement FR-050.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LowConfidenceFlaggingRules.checkFR050_5 | Apply requirement FR-050.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as LowConfidenceFlaggingRules
  participant P as LowConfidenceFlaggingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.10 US-OCR01-010 - Check access, input limits and audit of ocr processing and the engines and storage settings end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ocr/test_security.py | `OCRSecurityPack`: runs the security cases against every operation of the epic | US-OCR01-010 | all of the epic | ST-OCR01-010-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OCRSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-CNT-08 | getContentOcr | GET /api/v1/documents/{document_id}/content/ocr | US-OCR01-002 | consuming applications and SDK |
| API-ENG-01 | listEngines | GET /api/v1/engines | US-OCR01-008 | US-OCR01-001 |
| API-ENG-02 | updateEngine | PATCH /api/v1/engines/{engine_id} | US-OCR01-008 | US-OCR01-001 |
| API-ENG-03 | testEngine | POST /api/v1/engines/{engine_id}/test | US-OCR01-008 | US-OCR01-001 |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-OCR01-002 · API-CNT-08 | AccessGuard.canActivate | ST-OCR01-002-BE-01 | AC-SEC-OCR-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same... | US-OCR01-008 · API-ENG-01, API-ENG-02 | AccessGuard.canActivate | ST-OCR01-008-BE-01 | AC-SEC-PADM-22-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A01 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not... | US-OCR01-008 · API-ENG-01, API-ENG-02 | TenantScopeFilter.apply | ST-OCR01-008-BE-01 | AC-SEC-PADM-22-02 | Reuse TenantScopeFilter (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-OCR01-002 · API-CNT-08 | RequestValidator.validate | ST-OCR01-002-BE-02 | AC-SEC-OCR-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-OCR01-002 · API-CNT-08 | RateLimiter.check | ST-OCR01-002-BE-02 | AC-SEC-OCR-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and th... | US-OCR01-008 · API-ENG-01, API-ENG-02 | IdempotencyInterceptor.intercept | ST-OCR01-008-BE-02 | AC-SEC-PADM-22-04 | Reuse IdempotencyInterceptor (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the ... | US-OCR01-008 · API-ENG-01, API-ENG-02 | FileInspector.inspect | ST-OCR01-008-BE-02 | AC-SEC-PADM-22-05 | Reuse FileInspector (LLD of EPIC-PLT-00) |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-OCR01-002 · API-CNT-08 | AuditWriter.write | ST-OCR01-002-BE-02 | AC-SEC-OCR-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused... | US-OCR01-008 · API-ENG-01, API-ENG-02 | AuditWriter.write | ST-OCR01-008-BE-02 | AC-SEC-PADM-22-03 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showin... | US-OCR01-008 · API-ENG-01, API-ENG-02 | OutboundClient.call | ST-OCR01-008-BE-02 | AC-SEC-PADM-22-06 | Reuse OutboundClient (LLD of EPIC-PLT-00) |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Outside-call client, file validation | Built before this epic in the build order | Baseline merged in sprint 1 |
| Validation and extraction | INTERNAL-CONFIRMED | EPIC-VAL-01, EPIC-EXT-01 (batch 2) | Step contract in the pipeline library | Fake or in-memory stand-in behind the same interface | Batch 2 epics written |
| OCR engines | EXTERNAL-CONFIRMED | - | Engines behind document_runtime ports; engine choice open | Real service or the test-data scripts | Engine chosen after the accuracy trial |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-EXT-01 | OCR and engines (INTERNAL-CONFIRMED) | Engine port for scanned pages |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-OCR01-002 - OCR for scanned pages: server rules | Owns the contracts the screens use |
| 2 | US-OCR01-003 - Automatic OCR routing: platform rules | Platform rules, no route of its own |
| 3 | US-OCR01-004 - Image pre-processing: platform rules | Platform rules, no route of its own |
| 4 | US-OCR01-005 - Multi-language OCR: platform rules | Platform rules, no route of its own |
| 5 | US-OCR01-006 - Searchable PDF output: platform rules | Platform rules, no route of its own |
| 6 | US-OCR01-007 - Handwriting recognition: platform rules | Platform rules, no route of its own |
| 7 | US-OCR01-008 - Pluggable OCR engines: server rules | Owns the contracts the screens use |
| 8 | US-OCR01-009 - Low-confidence flagging: platform rules | Platform rules, no route of its own |
| 9 | US-OCR01-001 - Engines and Storage screen | Uses the contracts built before |
| 10 | US-OCR01-010 - Check access, input limits and audit of ocr processing and the engines and storage settings end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 43 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 34 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 9 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 7 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 3 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: none | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| PADM-22 Clouds | Which clouds, storage and engines? (CQ-19) | Customer (KCHSL) |
| PADM-22 | The clouds are not agreed. | Product owner and KCHSL |
| PADM-22 | Not drawn: Engine options | Product owner |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.2.1 Release R47, Sprint S98; 14 Dec 2026

Story US-OCR01-002 added the engine port with a stand-in engine, the scan reader, the result store, the service, the controller and the DTO.

| Where | Added or decided | Why |
|---|---|---|
| ocr/ocr-model, bitmap-engine, bitmap-font | Engine port and stand-in engine | AC-OCR-01, AC-OCR-02, AC-OCR-05 |
| ocr/scan-images, extraction/page-tree | Picture of each page | AC-OCR-01, AC-OCR-04 |
| repositories/ocr-results; table ocr_results | Result kept per version | AC-OCR-03, AC-OCR-05 |
| services/ocr-for-scanned-pages.service | Rules of the route | AC-OCR-01 to AC-OCR-05 |

### 6.3.1 Release R47, Sprint S99; 14 Dec 2026

Story US-OCR01-003 added the routing rules.

| Where | Added or decided | Why |
|---|---|---|
| ocr/routing-rules | Usable text, forced pages, routing off, page list | AC-OCR-06, AC-OCR-07, AC-OCR-08, AC-OCR-09 |
| services/ocr-for-scanned-pages.service | Routing applied per page; source recorded | AC-OCR-08 |

### 6.4.1 Release R48, Sprint S100; 14 Dec 2026

Story US-OCR01-004 added the picture operations and the clean-up pipeline.

| Where | Added or decided | Why |
|---|---|---|
| ocr/image-ops | Turn, rotate, tilt, despeckle, contrast, black and white | AC-OCR-10, AC-OCR-11, AC-OCR-12 |
| ocr/image-cleanup | Profile, steps recorded, words mapped back, original kept | AC-OCR-13, AC-OCR-14 |

### 6.5.1 Release R48, Sprint S101; 14 Dec 2026

Story US-OCR01-005 added the language catalogue and rules and the tenant setting ocr_languages.

| Where | Added or decided | Why |
|---|---|---|
| ocr/language-packs | Catalogue, languages of a request, language of a word | AC-OCR-15, AC-OCR-16, AC-OCR-17, AC-OCR-18 |
| tenancy: setting ocr_languages | The tenant chooses the languages | AC-OCR-16 |

### 6.6.1 Release R48, Sprint S102; 14 Dec 2026

Story US-OCR01-006 added the writer of the text layer and the rule that stores it as a new version.

| Where | Added or decided | Why |
|---|---|---|
| ocr/searchable-pdf | Invisible text layer by an update at the end of the file | AC-OCR-19, AC-OCR-20, AC-OCR-22 |
| services/searchable-pdf.service | New version linked to the original | AC-OCR-21 |

### 6.7.1 Release R49, Sprint S103; 14 Dec 2026

Story US-OCR01-007 added the handwriting engine port and stand-in, the option handwriting on API-CNT-08, the word kind and the signatures of a page.

| Where | Added or decided | Why |
|---|---|---|
| ocr/handwriting | Handwriting engine port, stand-in, signatures by place | AC-OCR-24, AC-OCR-25, AC-OCR-26, AC-OCR-27 |
| services/ocr-for-scanned-pages.service | Print first, then handwriting on the rest | AC-OCR-24, AC-OCR-26 |

### 6.8.1 Release R49, Sprint S104; 14 Dec 2026

Story US-OCR01-008 added the engine registry, the engine routes, the tenant settings ocr_engine and ocr_allow_cloud, and the choice of the engine on API-CNT-08.

| Where | Added or decided | Why |
|---|---|---|
| services/pluggable-ocr-engines.service | List, change, test and choose engines | AC-OCR-28, AC-SEC-PADM-22-01 to 04 |
| ocr/engine-adapters, ocr/engine-rules | Adapters and rules of the engines | AC-OCR-28 |
| repositories/pluggable-ocr-engines | The only code that touches ocr_engines | AC-SEC-PADM-22-02 |
| services/ocr-for-scanned-pages.service | Records the engine on each page | AC-OCR-29 |

### 6.9.1 Release R49, Sprint S105; 14 Dec 2026

Story US-OCR01-009 added the flags and the review of corrections, the tenant setting ocr_flag_below and the review part of API-CNT-08.

| Where | Added or decided | Why |
|---|---|---|
| ocr/low-confidence | Threshold, flags, corrections laid over the words | AC-OCR-30, AC-OCR-32, AC-OCR-33 |
| services/ocr-review.service | A reviewer corrects a word; who and when are recorded | AC-OCR-31, AC-OCR-34 |

### 6.10 Release R50, Sprint S106; 14 Dec 2026

Story US-OCR01-010 added no code files; it added the security pack.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | The recognition route and the engine routes by caller type and hostile input | AC-SEC-OCR-01, AC-SEC-OCR-02, AC-SEC-OCR-03, AC-SEC-OCR-04 |
