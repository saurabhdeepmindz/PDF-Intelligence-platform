# LLD - EPIC-EXT-01 Text and layout extraction from native PDFs

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-EXT-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-EXT-01 Text and layout extraction from native PDFs |
| Module | M005 Content & Layout Extraction (Native PDFs) |
| Stories | 10 (0 Frontend, 9 Backend, 1 Integration) |
| Contracts owned | 2 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 36 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Python library `ai/libs/extraction` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/extraction` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/document_runtime` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-EXT01-001 | `extracted_content` | none | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-002 | `extracted_content` | none | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-003 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-004 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-005 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-006 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-007 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-008 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-009 | `extracted_content` | `extracted_content` | Every row carries the tenant identifier; changes in one transaction |
| US-EXT01-010 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-EXT01-001 - Text extraction: server rules (Backend)

Contracts: owns API-CNT-01; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/text-extraction.controller.ts | `TextExtractionController`: getContentText() | US-EXT01-001 | API-CNT-01 | ST-EXT01-001-BE-01 |
| backend/libs/tenancy/src/services/text-extraction.service.ts | `TextExtractionService`: getContentText() | US-EXT01-001 | API-CNT-01 | ST-EXT01-001-BE-02 |
| backend/libs/tenancy/src/repositories/text-extraction/contract.ts, database.ts, index.ts | `TextExtractionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-EXT01-001 | - | ST-EXT01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/text-extraction.dto.ts | `TextExtractionDto`: one request and one response shape per contract | US-EXT01-001 | API-CNT-01 | ST-EXT01-001-BE-04 |
| {blue}ai/libs/extraction/text_extraction_step.py{/blue} | {blue}`TextExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-001 | - | ST-EXT01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TextExtractionService.getContentText | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, TextExtractionRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TextExtractionController
  participant G as AccessGuard
  participant S as TextExtractionService
  participant R as TextExtractionRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/text
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentText
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-EXT01-002 - Layout analysis: server rules (Backend)

Contracts: owns API-CNT-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/layout-analysis.controller.ts | `LayoutAnalysisController`: getContentLayout() | US-EXT01-002 | API-CNT-02 | ST-EXT01-002-BE-01 |
| backend/libs/tenancy/src/services/layout-analysis.service.ts | `LayoutAnalysisService`: getContentLayout() | US-EXT01-002 | API-CNT-02 | ST-EXT01-002-BE-02 |
| backend/libs/tenancy/src/repositories/layout-analysis/contract.ts, database.ts, index.ts | `LayoutAnalysisRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-EXT01-002 | - | ST-EXT01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/layout-analysis.dto.ts | `LayoutAnalysisDto`: one request and one response shape per contract | US-EXT01-002 | API-CNT-02 | ST-EXT01-002-BE-04 |
| {blue}ai/libs/extraction/layout_analysis_step.py{/blue} | {blue}`LayoutAnalysisStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-002 | - | ST-EXT01-002-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LayoutAnalysisService.getContentLayout | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, LayoutAnalysisRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as LayoutAnalysisController
  participant G as AccessGuard
  participant S as LayoutAnalysisService
  participant R as LayoutAnalysisRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/layout
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentLayout
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-EXT01-003 - Font & style signals: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/font-style-signals.rules.ts | `FontStyleSignalsRules`: one method per requirement of the story (see the steps table) | US-EXT01-003 | - | ST-EXT01-003-BE-01 |
| backend/libs/tenancy/src/policies/font-style-signals.policy.ts | `FontStyleSignalsPolicy`: the decision of each rule, no I/O | US-EXT01-003 | - | ST-EXT01-003-BE-02 |
| {blue}ai/libs/document_runtime/font_style_signals_step.py{/blue} | {blue}`FontStyleSignalsStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-003 | - | ST-EXT01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FontStyleSignalsRules.checkFR036_1 | Apply requirement FR-036.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FontStyleSignalsRules.checkFR036_2 | Apply requirement FR-036.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FontStyleSignalsRules.checkFR036_3 | Apply requirement FR-036.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FontStyleSignalsRules.checkFR036_4 | Apply requirement FR-036.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as FontStyleSignalsRules
  participant P as FontStyleSignalsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-EXT01-004 - Header/footer & noise removal: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/header-footer-noise-removal.rules.ts | `HeaderFooterNoiseRemovalRules`: one method per requirement of the story (see the steps table) | US-EXT01-004 | - | ST-EXT01-004-BE-01 |
| backend/libs/tenancy/src/policies/header-footer-noise-removal.policy.ts | `HeaderFooterNoiseRemovalPolicy`: the decision of each rule, no I/O | US-EXT01-004 | - | ST-EXT01-004-BE-02 |
| {blue}ai/libs/extraction/header_footer_noise_removal_step.py{/blue} | {blue}`HeaderFooterNoiseRemovalStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-004 | - | ST-EXT01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HeaderFooterNoiseRemovalRules.checkFR037_1 | Apply requirement FR-037.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeaderFooterNoiseRemovalRules.checkFR037_2 | Apply requirement FR-037.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeaderFooterNoiseRemovalRules.checkFR037_3 | Apply requirement FR-037.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeaderFooterNoiseRemovalRules.checkFR037_4 | Apply requirement FR-037.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HeaderFooterNoiseRemovalRules
  participant P as HeaderFooterNoiseRemovalPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-EXT01-005 - Native outline / bookmark extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/native-outline-bookmark-extraction.rules.ts | `NativeOutlineBookmarkExtractionRules`: one method per requirement of the story (see the steps table) | US-EXT01-005 | - | ST-EXT01-005-BE-01 |
| backend/libs/tenancy/src/policies/native-outline-bookmark-extraction.policy.ts | `NativeOutlineBookmarkExtractionPolicy`: the decision of each rule, no I/O | US-EXT01-005 | - | ST-EXT01-005-BE-02 |
| {blue}ai/libs/extraction/native_outline_bookmark_extraction_step.py{/blue} | {blue}`NativeOutlineBookmarkExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-005 | - | ST-EXT01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| NativeOutlineBookmarkExtractionRules.checkFR038_1 | Apply requirement FR-038.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NativeOutlineBookmarkExtractionRules.checkFR038_2 | Apply requirement FR-038.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NativeOutlineBookmarkExtractionRules.checkFR038_3 | Apply requirement FR-038.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NativeOutlineBookmarkExtractionRules.checkFR038_4 | Apply requirement FR-038.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as NativeOutlineBookmarkExtractionRules
  participant P as NativeOutlineBookmarkExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-EXT01-006 - Hyperlink & cross-reference extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/hyperlink-cross-reference-extraction.rules.ts | `HyperlinkCrossReferenceExtractionRules`: one method per requirement of the story (see the steps table) | US-EXT01-006 | - | ST-EXT01-006-BE-01 |
| backend/libs/tenancy/src/policies/hyperlink-cross-reference-extraction.policy.ts | `HyperlinkCrossReferenceExtractionPolicy`: the decision of each rule, no I/O | US-EXT01-006 | - | ST-EXT01-006-BE-02 |
| {blue}ai/libs/document_runtime/hyperlink_cross_reference_extraction_step.py{/blue} | {blue}`HyperlinkCrossReferenceExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-006 | - | ST-EXT01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HyperlinkCrossReferenceExtractionRules.checkFR039_1 | Apply requirement FR-039.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HyperlinkCrossReferenceExtractionRules.checkFR039_2 | Apply requirement FR-039.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HyperlinkCrossReferenceExtractionRules.checkFR039_3 | Apply requirement FR-039.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HyperlinkCrossReferenceExtractionRules.checkFR039_4 | Apply requirement FR-039.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HyperlinkCrossReferenceExtractionRules
  participant P as HyperlinkCrossReferenceExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-EXT01-007 - Metadata extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/metadata-extraction.rules.ts | `MetadataExtractionRules`: one method per requirement of the story (see the steps table) | US-EXT01-007 | - | ST-EXT01-007-BE-01 |
| backend/libs/tenancy/src/policies/metadata-extraction.policy.ts | `MetadataExtractionPolicy`: the decision of each rule, no I/O | US-EXT01-007 | - | ST-EXT01-007-BE-02 |
| {blue}ai/libs/extraction/metadata_extraction_step.py{/blue} | {blue}`MetadataExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-007 | - | ST-EXT01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MetadataExtractionRules.checkFR040_1 | Apply requirement FR-040.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MetadataExtractionRules.checkFR040_2 | Apply requirement FR-040.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MetadataExtractionRules.checkFR040_3 | Apply requirement FR-040.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MetadataExtractionRules.checkFR040_4 | Apply requirement FR-040.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as MetadataExtractionRules
  participant P as MetadataExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-EXT01-008 - Multi-language & right-to-left text: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/multi-language-right-to-left-text.rules.ts | `MultiLanguageRightToLeftTextRules`: one method per requirement of the story (see the steps table) | US-EXT01-008 | - | ST-EXT01-008-BE-01 |
| backend/libs/tenancy/src/policies/multi-language-right-to-left-text.policy.ts | `MultiLanguageRightToLeftTextPolicy`: the decision of each rule, no I/O | US-EXT01-008 | - | ST-EXT01-008-BE-02 |
| {blue}ai/libs/extraction/multi_language_right_to_left_text_step.py{/blue} | {blue}`MultiLanguageRightToLeftTextStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-008 | - | ST-EXT01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MultiLanguageRightToLeftTextRules.checkFR041_1 | Apply requirement FR-041.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageRightToLeftTextRules.checkFR041_2 | Apply requirement FR-041.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageRightToLeftTextRules.checkFR041_3 | Apply requirement FR-041.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MultiLanguageRightToLeftTextRules.checkFR041_4 | Apply requirement FR-041.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as MultiLanguageRightToLeftTextRules
  participant P as MultiLanguageRightToLeftTextPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-EXT01-009 - Mathematical & special content: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/mathematical-special-content.rules.ts | `MathematicalSpecialContentRules`: one method per requirement of the story (see the steps table) | US-EXT01-009 | - | ST-EXT01-009-BE-01 |
| backend/libs/tenancy/src/policies/mathematical-special-content.policy.ts | `MathematicalSpecialContentPolicy`: the decision of each rule, no I/O | US-EXT01-009 | - | ST-EXT01-009-BE-02 |
| {blue}ai/libs/document_runtime/mathematical_special_content_step.py{/blue} | {blue}`MathematicalSpecialContentStep`: run() (works through platform_client; never touches the database){/blue} | US-EXT01-009 | - | ST-EXT01-009-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MathematicalSpecialContentRules.checkFR042_1 | Apply requirement FR-042.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MathematicalSpecialContentRules.checkFR042_2 | Apply requirement FR-042.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MathematicalSpecialContentRules.checkFR042_3 | Apply requirement FR-042.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MathematicalSpecialContentRules.checkFR042_4 | Apply requirement FR-042.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as MathematicalSpecialContentRules
  participant P as MathematicalSpecialContentPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.10 US-EXT01-010 - Check access, input limits and audit of text and layout extraction from native pdfs end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ext/test_security.py | `EXTSecurityPack`: runs the security cases against every operation of the epic | US-EXT01-010 | all of the epic | ST-EXT01-010-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EXTSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-CNT-02 | getContentLayout | GET /api/v1/documents/{document_id}/content/layout | US-EXT01-002 | consuming applications and SDK |
| API-CNT-01 | getContentText | GET /api/v1/documents/{document_id}/content/text | US-EXT01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-EXT01-001 · API-CNT-01 | AccessGuard.canActivate | ST-EXT01-001-BE-01 | AC-SEC-EXT-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-EXT01-001 · API-CNT-01 | RequestValidator.validate | ST-EXT01-001-BE-02 | AC-SEC-EXT-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-EXT01-001 · API-CNT-01 | RateLimiter.check | ST-EXT01-001-BE-02 | AC-SEC-EXT-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-EXT01-001 · API-CNT-01 | AuditWriter.write | ST-EXT01-001-BE-02 | AC-SEC-EXT-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |
| OCR and engines | INTERNAL-CONFIRMED | EPIC-OCR-01 | Engine port for scanned pages | Built before this epic in the build order | OCR epic merged |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-OCR-01 | Validation and extraction (INTERNAL-TBD-Future) | Step contract in the pipeline library |
| EPIC-RCH-01 | Content extraction (INTERNAL-CONFIRMED) | Page and layout results |
| EPIC-STR-01 | Content extraction (INTERNAL-CONFIRMED) | Layout signals |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-EXT01-001 - Text extraction: server rules | Owns the contracts the screens use |
| 2 | US-EXT01-002 - Layout analysis: server rules | Owns the contracts the screens use |
| 3 | US-EXT01-003 - Font & style signals: platform rules | Platform rules, no route of its own |
| 4 | US-EXT01-004 - Header/footer & noise removal: platform rules | Platform rules, no route of its own |
| 5 | US-EXT01-005 - Native outline / bookmark extraction: platform rules | Platform rules, no route of its own |
| 6 | US-EXT01-006 - Hyperlink & cross-reference extraction: platform rules | Platform rules, no route of its own |
| 7 | US-EXT01-007 - Metadata extraction: platform rules | Platform rules, no route of its own |
| 8 | US-EXT01-008 - Multi-language & right-to-left text: platform rules | Platform rules, no route of its own |
| 9 | US-EXT01-009 - Mathematical & special content: platform rules | Platform rules, no route of its own |
| 10 | US-EXT01-010 - Check access, input limits and audit of text and layout extraction from native pdfs end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 37 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 37 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 2 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 12 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W7 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W7 | Assumed - confirm: the confidence threshold for flagging is set per tenant and may be overridden by a profile. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 14.1 Release R44, Sprint S88; 14 Dec 2026

Story US-EXT01-001 added the light reader (extraction folder of the documents library: model, rules, object reader, content-stream reader, page assembly), the store of extracted content, the text service, the route and the extracted_content table. The LLD names libs/tenancy for these files; they are in libs/documents because the reader needs the stored files of a document.

| Where | Added or decided | Why |
|---|---|---|
| extraction/native-pdf-reader | Finds the pages, reads each page, gives blocks in reading order with boxes; reports unreadable fonts per page | AC-EXT-01, AC-EXT-03, AC-EXT-05 |
| extraction/content-model | Page, block, box; unit pt and origin top-left; the engine port | AC-EXT-02, AC-EXT-04, AC-EXT-05 |
| TextExtractionRepository | One row per version; the first copy kept wins | AC-EXT-01 |
| TextExtractionService | API-CNT-01; first read kept; audited; refuses unusable documents | AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-04 |

### 14.2 Release R44, Sprint S89; 14 Dec 2026

Story US-EXT01-003 added the font signals to the reader, the font-style-signals policy and rules, and the replacement of an earlier reading when another engine takes over.

| Where | Added or decided | Why |
|---|---|---|
| extraction/native-pdf-reader | Typeface, weight, style and colour of each block | AC-EXT-10, AC-EXT-12 |
| extraction/font-style-signals.policy | Body size and the cues of a block | AC-EXT-11 |
| FontStyleSignalsRules | Adds the cues to a page; returned with the text | AC-EXT-13 |

### 14.3 Release R44, Sprint S90; 14 Dec 2026

Story US-EXT01-002 added the reading-order and layout policies, the layout service, the route and its answer. The cued page types moved to the font-style-signals policy so that a policy does not import from a service. The reader now starts a new block after a gap of two sizes, and its engine name is native-light-3.

| Where | Added or decided | Why |
|---|---|---|
| extraction/reading-order | Gutters, spanning blocks, column bands | AC-EXT-07 |
| extraction/layout-analysis.policy | Block types, confidence, review mark, headers first and footers last, styles | AC-EXT-06, AC-EXT-08, AC-EXT-09 |
| LayoutAnalysisService | API-CNT-02; shares the kept reading of the text route | AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-04 |

### 14.4 Release R45, Sprint S91; 14 Dec 2026

Story US-EXT01-004 added the noise policy and rules, the remove_noise query on the text route and the removed list. The reader keeps the angle of turned text in its own block (engine native-light-4). The zone and repetition helpers moved from the layout policy to the noise policy.

| Where | Added or decided | Why |
|---|---|---|
| extraction/header-footer-noise-removal.policy | Zones, repeating texts, page numbers, turned and light watermarks | AC-EXT-14, AC-EXT-15 |
| HeaderFooterNoiseRemovalRules | Splits the body from the removed list; the removal can be off | AC-EXT-16, AC-EXT-17 |
| extraction/native-pdf-reader | Turned text alone in its block with its angle | AC-EXT-14 |

### 14.5 Release R45, Sprint S92; 14 Dec 2026

Story US-EXT01-005 added the outline reader and the extras of the extracted content (migration 20261221120000_extracted_content_extras), and the outline in the layout answer.

| Where | Added or decided | Why |
|---|---|---|
| extraction/outline-reader | Bookmarks with level and page, named targets, tagged headings, none | AC-EXT-18, AC-EXT-19, AC-EXT-20, AC-EXT-21 |
| extracted_content.extras | Document-level results kept with the pages | AC-EXT-21 |
| LayoutAnalysisService | Shows the outline | AC-EXT-18 |

### 14.6 Release R45, Sprint S93; 14 Dec 2026

Story US-EXT01-006 added the link reader, the footnote joiner and the shared destination resolver, and links in the layout answer.

| Where | Added or decided | Why |
|---|---|---|
| extraction/link-reader | External and internal links with page, place and text | AC-EXT-22, AC-EXT-24, AC-EXT-25 |
| extraction/footnote-links | Anchors joined to notes | AC-EXT-23 |
| extraction/destinations | Page of a destination, shared with the outline reader | AC-EXT-23 |

### 14.7 Release R46, Sprint S94; 14 Dec 2026

Story US-EXT01-007 added the properties reader and the properties block of the layout answer.

| Where | Added or decided | Why |
|---|---|---|
| extraction/properties-reader | Information of the file, catalogue language, version, page size, ISO dates | AC-EXT-26, AC-EXT-27, AC-EXT-28 |

### 14.8 Release R46, Sprint S95; 14 Dec 2026

Story US-EXT01-008 added the ToUnicode reader, the script module and right-to-left ordering.

| Where | Added or decided | Why |
|---|---|---|
| extraction/to-unicode | Code tables of fonts (bfchar, bfrange) | AC-EXT-29 |
| extraction/script-language | Script, language, direction, character width | AC-EXT-29, AC-EXT-31 |
| extraction/native-pdf-reader | Right-to-left line ordering, script per block | AC-EXT-30, AC-EXT-32 |

### 14.9 Release R46, Sprint S96; 14 Dec 2026

Story US-EXT01-009 added the formula reader and the drawn bars of the interpreter.

| Where | Added or decided | Why |
|---|---|---|
| extraction/formula-reader | Powers, indices, fractions, signs, confidence and review | AC-EXT-33, AC-EXT-34, AC-EXT-35, AC-EXT-36 |
| extraction/content-stream | Rules (bars and lines) noted from the drawing operators | AC-EXT-34 |

### 14.10 Release R47, Sprint S97; 14 Dec 2026

Story US-EXT01-010 added no code files; it added the security pack.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | Both content operations by caller type and hostile input | AC-SEC-EXT-01, AC-SEC-EXT-02, AC-SEC-EXT-03, AC-SEC-EXT-04 |
