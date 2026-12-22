# LLD - EPIC-RCH-01 Tables, images, forms and rich element extraction

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-RCH-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-RCH-01 Tables, images, forms and rich element extraction |
| Module | M007 Tables, Images, Forms & Rich Element Extraction |
| Stories | 8 (0 Frontend, 7 Backend, 1 Integration) |
| Contracts owned | 3 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 34 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Front-end feature `frontend/src/features/content` | Domain | Does not exist yet: create | add components, hooks, services, schemas |
| Python library `ai/libs/elements` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/elements` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/extraction` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-RCH01-001 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-002 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-003 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-004 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-RCH01-008 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-RCH01-001 - Table detection & extraction: server rules (Backend)

Contracts: owns API-CNT-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/table-detection-extraction.controller.ts | `TableDetectionExtractionController`: getContentTables() | US-RCH01-001 | API-CNT-03 | ST-RCH01-001-BE-01 |
| backend/libs/tenancy/src/services/table-detection-extraction.service.ts | `TableDetectionExtractionService`: getContentTables() | US-RCH01-001 | API-CNT-03 | ST-RCH01-001-BE-02 |
| backend/libs/tenancy/src/repositories/table-detection-extraction/contract.ts, database.ts, index.ts | `TableDetectionExtractionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-RCH01-001 | - | ST-RCH01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/table-detection-extraction.dto.ts | `TableDetectionExtractionDto`: one request and one response shape per contract | US-RCH01-001 | API-CNT-03 | ST-RCH01-001-BE-04 |
| {blue}ai/libs/elements/table_detection_extraction_step.py{/blue} | {blue}`TableDetectionExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-001 | - | ST-RCH01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TableDetectionExtractionService.getContentTables | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TableDetectionExtractionRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TableDetectionExtractionController
  participant G as AccessGuard
  participant S as TableDetectionExtractionService
  participant R as TableDetectionExtractionRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/tables
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentTables
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-RCH01-002 - Image & figure extraction: server rules (Backend)

Contracts: owns API-CNT-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/image-figure-extraction.controller.ts | `ImageFigureExtractionController`: getContentImages() | US-RCH01-002 | API-CNT-04 | ST-RCH01-002-BE-01 |
| backend/libs/tenancy/src/services/image-figure-extraction.service.ts | `ImageFigureExtractionService`: getContentImages() | US-RCH01-002 | API-CNT-04 | ST-RCH01-002-BE-02 |
| backend/libs/tenancy/src/repositories/image-figure-extraction/contract.ts, database.ts, index.ts | `ImageFigureExtractionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-RCH01-002 | - | ST-RCH01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/image-figure-extraction.dto.ts | `ImageFigureExtractionDto`: one request and one response shape per contract | US-RCH01-002 | API-CNT-04 | ST-RCH01-002-BE-04 |
| {blue}ai/libs/elements/image_figure_extraction_step.py{/blue} | {blue}`ImageFigureExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-002 | - | ST-RCH01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ImageFigureExtractionService.getContentImages | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ImageFigureExtractionRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ImageFigureExtractionController
  participant G as AccessGuard
  participant S as ImageFigureExtractionService
  participant R as ImageFigureExtractionRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/images
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentImages
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-RCH01-003 - Form field extraction: server rules (Backend)

Contracts: owns API-CNT-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/form-field-extraction.controller.ts | `FormFieldExtractionController`: getContentFields() | US-RCH01-003 | API-CNT-05 | ST-RCH01-003-BE-01 |
| backend/libs/tenancy/src/services/form-field-extraction.service.ts | `FormFieldExtractionService`: getContentFields() | US-RCH01-003 | API-CNT-05 | ST-RCH01-003-BE-02 |
| backend/libs/tenancy/src/repositories/form-field-extraction/contract.ts, database.ts, index.ts | `FormFieldExtractionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-RCH01-003 | - | ST-RCH01-003-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/form-field-extraction.dto.ts | `FormFieldExtractionDto`: one request and one response shape per contract | US-RCH01-003 | API-CNT-05 | ST-RCH01-003-BE-04 |
| {blue}ai/libs/extraction/form_field_extraction_step.py{/blue} | {blue}`FormFieldExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-003 | - | ST-RCH01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FormFieldExtractionService.getContentFields | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, FormFieldExtractionRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as FormFieldExtractionController
  participant G as AccessGuard
  participant S as FormFieldExtractionService
  participant R as FormFieldExtractionRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/fields
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentFields
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-RCH01-004 - Key-value pair extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/key-value-pair-extraction.rules.ts | `KeyValuePairExtractionRules`: one method per requirement of the story (see the steps table) | US-RCH01-004 | - | ST-RCH01-004-BE-01 |
| backend/libs/tenancy/src/policies/key-value-pair-extraction.policy.ts | `KeyValuePairExtractionPolicy`: the decision of each rule, no I/O | US-RCH01-004 | - | ST-RCH01-004-BE-02 |
| {blue}ai/libs/elements/key_value_pair_extraction_step.py{/blue} | {blue}`KeyValuePairExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-004 | - | ST-RCH01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| KeyValuePairExtractionRules.checkFR054_1 | Apply requirement FR-054.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyValuePairExtractionRules.checkFR054_2 | Apply requirement FR-054.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyValuePairExtractionRules.checkFR054_3 | Apply requirement FR-054.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyValuePairExtractionRules.checkFR054_4 | Apply requirement FR-054.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as KeyValuePairExtractionRules
  participant P as KeyValuePairExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-RCH01-005 - Charts & diagrams understanding: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/charts-diagrams-understanding.rules.ts | `ChartsDiagramsUnderstandingRules`: one method per requirement of the story (see the steps table) | US-RCH01-005 | - | ST-RCH01-005-BE-01 |
| backend/libs/tenancy/src/policies/charts-diagrams-understanding.policy.ts | `ChartsDiagramsUnderstandingPolicy`: the decision of each rule, no I/O | US-RCH01-005 | - | ST-RCH01-005-BE-02 |
| {blue}ai/libs/elements/charts_diagrams_understanding_step.py{/blue} | {blue}`ChartsDiagramsUnderstandingStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-005 | - | ST-RCH01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ChartsDiagramsUnderstandingRules.checkFR055_1 | Apply requirement FR-055.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ChartsDiagramsUnderstandingRules.checkFR055_2 | Apply requirement FR-055.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ChartsDiagramsUnderstandingRules.checkFR055_3 | Apply requirement FR-055.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ChartsDiagramsUnderstandingRules.checkFR055_4 | Apply requirement FR-055.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ChartsDiagramsUnderstandingRules.checkFR055_5 | Apply requirement FR-055.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ChartsDiagramsUnderstandingRules
  participant P as ChartsDiagramsUnderstandingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-RCH01-006 - Barcode & QR code reading: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/barcode-qr-code-reading.rules.ts | `BarcodeQRCodeReadingRules`: one method per requirement of the story (see the steps table) | US-RCH01-006 | - | ST-RCH01-006-BE-01 |
| backend/libs/tenancy/src/policies/barcode-qr-code-reading.policy.ts | `BarcodeQRCodeReadingPolicy`: the decision of each rule, no I/O | US-RCH01-006 | - | ST-RCH01-006-BE-02 |
| {blue}ai/libs/extraction/barcode_qr_code_reading_step.py{/blue} | {blue}`BarcodeQRCodeReadingStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-006 | - | ST-RCH01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| BarcodeQRCodeReadingRules.checkFR056_1 | Apply requirement FR-056.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BarcodeQRCodeReadingRules.checkFR056_2 | Apply requirement FR-056.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BarcodeQRCodeReadingRules.checkFR056_3 | Apply requirement FR-056.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| BarcodeQRCodeReadingRules.checkFR056_4 | Apply requirement FR-056.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as BarcodeQRCodeReadingRules
  participant P as BarcodeQRCodeReadingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-RCH01-007 - Annotation & comment extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/annotation-comment-extraction.rules.ts | `AnnotationCommentExtractionRules`: one method per requirement of the story (see the steps table) | US-RCH01-007 | - | ST-RCH01-007-BE-01 |
| backend/libs/tenancy/src/policies/annotation-comment-extraction.policy.ts | `AnnotationCommentExtractionPolicy`: the decision of each rule, no I/O | US-RCH01-007 | - | ST-RCH01-007-BE-02 |
| {blue}ai/libs/elements/annotation_comment_extraction_step.py{/blue} | {blue}`AnnotationCommentExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-RCH01-007 | - | ST-RCH01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AnnotationCommentExtractionRules.checkFR057_1 | Apply requirement FR-057.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AnnotationCommentExtractionRules.checkFR057_2 | Apply requirement FR-057.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AnnotationCommentExtractionRules.checkFR057_3 | Apply requirement FR-057.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AnnotationCommentExtractionRules.checkFR057_4 | Apply requirement FR-057.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AnnotationCommentExtractionRules
  participant P as AnnotationCommentExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-RCH01-008 - Check access, input limits and audit of tables, images, forms and rich element extraction end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/rch/test_security.py | `RCHSecurityPack`: runs the security cases against every operation of the epic | US-RCH01-008 | all of the epic | ST-RCH01-008-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| RCHSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-CNT-05 | getContentFields | GET /api/v1/documents/{document_id}/content/fields | US-RCH01-003 | consuming applications and SDK |
| API-CNT-04 | getContentImages | GET /api/v1/documents/{document_id}/content/images | US-RCH01-002 | consuming applications and SDK |
| API-CNT-03 | getContentTables | GET /api/v1/documents/{document_id}/content/tables | US-RCH01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-RCH01-001 · API-CNT-03 | AccessGuard.canActivate | ST-RCH01-001-BE-01 | AC-SEC-RCH-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-RCH01-001 · API-CNT-03 | RequestValidator.validate | ST-RCH01-001-BE-02 | AC-SEC-RCH-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-RCH01-001 · API-CNT-03 | RateLimiter.check | ST-RCH01-001-BE-02 | AC-SEC-RCH-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-RCH01-001 · API-CNT-03 | AuditWriter.write | ST-RCH01-001-BE-02 | AC-SEC-RCH-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |
| Content extraction | INTERNAL-CONFIRMED | EPIC-EXT-01 | Page and layout results | Built before this epic in the build order | Extraction epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-RCH01-001 - Table detection & extraction: server rules | Owns the contracts the screens use |
| 2 | US-RCH01-002 - Image & figure extraction: server rules | Owns the contracts the screens use |
| 3 | US-RCH01-003 - Form field extraction: server rules | Owns the contracts the screens use |
| 4 | US-RCH01-004 - Key-value pair extraction: platform rules | Platform rules, no route of its own |
| 5 | US-RCH01-005 - Charts & diagrams understanding: platform rules | Platform rules, no route of its own |
| 6 | US-RCH01-006 - Barcode & QR code reading: platform rules | Platform rules, no route of its own |
| 7 | US-RCH01-007 - Annotation & comment extraction: platform rules | Platform rules, no route of its own |
| 8 | US-RCH01-008 - Check access, input limits and audit of tables, images, forms and rich element extraction end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 30 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 30 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 3 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W8 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W8 | Assumed - confirm: which labels to look for is chosen by the tenant for each type of document. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R54, Sprint S119; 14 Dec 2026

Story US-RCH01-001 added the table policies and the tables service (the LLD names generic tenancy files; the code lives with the document library).

| Where | Added or decided | Why |
|---|---|---|
| tables/table-grid | Rows, columns, spans and cells from text blocks | AC-RCH-01, AC-RCH-04 |
| tables/table-detection | Tables, header rows, joining over pages, confidence and review flag | AC-RCH-01, AC-RCH-03, AC-RCH-04, AC-RCH-05 |
| tables/table-export | CSV and Excel export, safe cells | AC-RCH-02 |
| tables/zip-store | ZIP writer for the workbook | AC-RCH-02 |
| services/table-extraction.service | Reads the layout, finds, filters and exports tables | AC-RCH-01 to AC-RCH-05 |

### 6.2.1 Release R54, Sprint S120; 14 Dec 2026

Story US-RCH01-002 added the picture reader and the pictures service.

| Where | Added or decided | Why |
|---|---|---|
| images/image-reader | Pictures, places and originals of a PDF | AC-RCH-06, AC-RCH-07, AC-RCH-08 |
| images/png | PNG writer and shrinking for previews | AC-RCH-08 |
| services/image-extraction.service | Lists, captions and gives pictures | AC-RCH-06 to AC-RCH-09 |

### 6.3.1 Release R55, Sprint S121; 14 Dec 2026

Story US-RCH01-003 added the form readers and the form fields service.

| Where | Added or decided | Why |
|---|---|---|
| forms/form-reader | AcroForm fields, values, choices, flags, place | AC-RCH-10, AC-RCH-11, AC-RCH-12 |
| forms/xfa-reader | XFA template fields and data values | AC-RCH-10 |
| services/form-field-extraction.service | Lists and narrows the fields | AC-RCH-10 to AC-RCH-13 |

### 6.4.1 Release R55, Sprint S122; 14 Dec 2026

Story US-RCH01-004 added the pair finder and put the pairs on the fields service.

| Where | Added or decided | Why |
|---|---|---|
| pairs/key-value-pairs | Finds label and value pairs, place, confidence, flags, wanted labels | AC-RCH-14, AC-RCH-15, AC-RCH-16, AC-RCH-17 |
| services/form-field-extraction.service | Gives the pairs, narrows by pages and labels | AC-RCH-14 to AC-RCH-17 |

### 6.5.1 Release R55, Sprint S123; 14 Dec 2026

Story US-RCH01-007 added the annotation reader and the marked text finder.

| Where | Added or decided | Why |
|---|---|---|
| annotations/annotation-reader | Reads the annotations of the file, place, author, date, replies | AC-RCH-26, AC-RCH-27, AC-RCH-28 |
| annotations/marked-text | Text under highlights | AC-RCH-27 |
| services/form-field-extraction.service | Gives and narrows the annotations | AC-RCH-26 to AC-RCH-29 |

### 6.6.1 Release R56, Sprint S124; 14 Dec 2026

Story US-RCH01-005 added the chart finder, the model port with its stand-in, and the charts service.

| Where | Added or decided | Why |
|---|---|---|
| charts/chart-model | Model port and stand-in model | AC-RCH-19, AC-RCH-20, AC-RCH-21 |
| charts/chart-finder | Finds charts from captions, gathers their words | AC-RCH-18 |
| services/chart-understanding.service | Asks the model, marks estimates, flags, points back | AC-RCH-18 to AC-RCH-22 |

### 6.7.1 Release R56, Sprint S125; 14 Dec 2026

Story US-RCH01-006 added the code readers and the codes service.

| Where | Added or decided | Why |
|---|---|---|
| barcodes/gf-rs | Reed-Solomon repair | AC-RCH-24 |
| barcodes/qr-layout and qr-decoder | QR layout, finders, sampling, decoding | AC-RCH-23, AC-RCH-24, AC-RCH-25 |
| barcodes/linear-decoder | Code 128 and EAN-13 | AC-RCH-23, AC-RCH-25 |
| barcodes/vector-shapes and binarize | Drawn codes and black and white pictures | AC-RCH-23 |
| barcodes/barcode-finder and services/barcode-reading.service | Finds and lists codes with reasons | AC-RCH-23 to AC-RCH-25 |

### 6.8 Release R56, Sprint S126; 14 Dec 2026

Story US-RCH01-008 added the security pack and one rule: a refusal that comes after the document was found is recorded.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | The tables, pictures and form fields routes by caller type, hostile input and hostile files | AC-SEC-RCH-01, AC-SEC-RCH-02, AC-SEC-RCH-03, AC-SEC-RCH-04 |
| services/content-refusal | Records a late refusal with the code and the operation, never text | AC-SEC-RCH-04 |
