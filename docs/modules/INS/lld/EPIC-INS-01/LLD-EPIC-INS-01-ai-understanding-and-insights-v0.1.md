# LLD - EPIC-INS-01 AI understanding, answers and insights

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-INS-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-INS-01 AI understanding, answers and insights |
| Module | M009 AI Document Understanding & Insights |
| Stories | 11 (0 Frontend, 10 Backend, 1 Integration) |
| Contracts owned | 4 |
| Screens | none (no screen is drawn for this epic) |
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
| Front-end feature `frontend/src/features/content` | Domain | Does not exist yet: create | add components, hooks, services, schemas |
| Python library `ai/libs/insights` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/insights` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/model_gateway` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/search` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-INS01-001 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-002 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-003 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-004 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-005 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-006 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-007 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-008 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-009 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-010 | `ai_results` | `ai_results` | Every row carries the tenant identifier; changes in one transaction |
| US-INS01-011 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-INS01-001 - Document classification: server rules (Backend)

Contracts: owns API-CNT-09, API-CNT-10; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/document-classification.controller.ts | `DocumentClassificationController`: getContentInsights(), createInsightRequest() | US-INS01-001 | API-CNT-09, API-CNT-10 | ST-INS01-001-BE-01 |
| backend/libs/tenancy/src/services/document-classification.service.ts | `DocumentClassificationService`: getContentInsights(), createInsightRequest() | US-INS01-001 | API-CNT-09, API-CNT-10 | ST-INS01-001-BE-02 |
| backend/libs/tenancy/src/repositories/document-classification/contract.ts, database.ts, index.ts | `DocumentClassificationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-INS01-001 | - | ST-INS01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/document-classification.dto.ts | `DocumentClassificationDto`: one request and one response shape per contract | US-INS01-001 | API-CNT-09, API-CNT-10 | ST-INS01-001-BE-04 |
| {blue}ai/libs/insights/document_classification_step.py{/blue} | {blue}`DocumentClassificationStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-001 | - | ST-INS01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentClassificationService.getContentInsights | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, DocumentClassificationRepository.list |
| DocumentClassificationService.createInsightRequest | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, DocumentClassificationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as DocumentClassificationController
  participant G as AccessGuard
  participant S as DocumentClassificationService
  participant R as DocumentClassificationRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/insights
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentInsights
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-INS01-002 - Summarisation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/summarisation.rules.ts | `SummarisationRules`: one method per requirement of the story (see the steps table) | US-INS01-002 | - | ST-INS01-002-BE-01 |
| backend/libs/tenancy/src/policies/summarisation.policy.ts | `SummarisationPolicy`: the decision of each rule, no I/O | US-INS01-002 | - | ST-INS01-002-BE-02 |
| {blue}ai/libs/insights/summarisation_step.py{/blue} | {blue}`SummarisationStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-002 | - | ST-INS01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SummarisationRules.checkFR070_1 | Apply requirement FR-070.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SummarisationRules.checkFR070_2 | Apply requirement FR-070.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SummarisationRules.checkFR070_3 | Apply requirement FR-070.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SummarisationRules.checkFR070_4 | Apply requirement FR-070.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SummarisationRules.checkFR070_5 | Apply requirement FR-070.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SummarisationRules
  participant P as SummarisationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-INS01-003 - Entity extraction: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/entity-extraction.rules.ts | `EntityExtractionRules`: one method per requirement of the story (see the steps table) | US-INS01-003 | - | ST-INS01-003-BE-01 |
| backend/libs/tenancy/src/policies/entity-extraction.policy.ts | `EntityExtractionPolicy`: the decision of each rule, no I/O | US-INS01-003 | - | ST-INS01-003-BE-02 |
| {blue}ai/libs/model_gateway/entity_extraction_step.py{/blue} | {blue}`EntityExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-003 | - | ST-INS01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EntityExtractionRules.checkFR071_1 | Apply requirement FR-071.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EntityExtractionRules.checkFR071_2 | Apply requirement FR-071.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EntityExtractionRules.checkFR071_3 | Apply requirement FR-071.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EntityExtractionRules.checkFR071_4 | Apply requirement FR-071.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as EntityExtractionRules
  participant P as EntityExtractionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-INS01-004 - Schema-driven data extraction: server rules (Backend)

Contracts: owns API-CNT-11; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/schema-driven-data-extraction.controller.ts | `SchemaDrivenDataExtractionController`: createSchemaExtraction() | US-INS01-004 | API-CNT-11 | ST-INS01-004-BE-01 |
| backend/libs/tenancy/src/services/schema-driven-data-extraction.service.ts | `SchemaDrivenDataExtractionService`: createSchemaExtraction() | US-INS01-004 | API-CNT-11 | ST-INS01-004-BE-02 |
| backend/libs/tenancy/src/repositories/schema-driven-data-extraction/contract.ts, database.ts, index.ts | `SchemaDrivenDataExtractionRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-INS01-004 | - | ST-INS01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/schema-driven-data-extraction.dto.ts | `SchemaDrivenDataExtractionDto`: one request and one response shape per contract | US-INS01-004 | API-CNT-11 | ST-INS01-004-BE-04 |
| {blue}ai/libs/search/schema_driven_data_extraction_step.py{/blue} | {blue}`SchemaDrivenDataExtractionStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-004 | - | ST-INS01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SchemaDrivenDataExtractionService.createSchemaExtraction | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, SchemaDrivenDataExtractionRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as SchemaDrivenDataExtractionController
  participant G as AccessGuard
  participant S as SchemaDrivenDataExtractionService
  participant R as SchemaDrivenDataExtractionRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/content/extractions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createSchemaExtraction
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-INS01-005 - Question answering over a document: server rules (Backend)

Contracts: owns API-CNT-12; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/question-answering-over-a-document.controller.ts | `QuestionAnsweringOverADocumentController`: askDocument() | US-INS01-005 | API-CNT-12 | ST-INS01-005-BE-01 |
| backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | `QuestionAnsweringOverADocumentService`: askDocument() | US-INS01-005 | API-CNT-12 | ST-INS01-005-BE-02 |
| backend/libs/tenancy/src/repositories/question-answering-over-a-document/contract.ts, database.ts, index.ts | `QuestionAnsweringOverADocumentRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-INS01-005 | - | ST-INS01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/question-answering-over-a-document.dto.ts | `QuestionAnsweringOverADocumentDto`: one request and one response shape per contract | US-INS01-005 | API-CNT-12 | ST-INS01-005-BE-04 |
| {blue}ai/libs/insights/question_answering_over_a_document_step.py{/blue} | {blue}`QuestionAnsweringOverADocumentStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-005 | - | ST-INS01-005-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| QuestionAnsweringOverADocumentService.askDocument | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, QuestionAnsweringOverADocumentRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as QuestionAnsweringOverADocumentController
  participant G as AccessGuard
  participant S as QuestionAnsweringOverADocumentService
  participant R as QuestionAnsweringOverADocumentRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/content/questions
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: askDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-INS01-006 - Translation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/translation.rules.ts | `TranslationRules`: one method per requirement of the story (see the steps table) | US-INS01-006 | - | ST-INS01-006-BE-01 |
| backend/libs/tenancy/src/policies/translation.policy.ts | `TranslationPolicy`: the decision of each rule, no I/O | US-INS01-006 | - | ST-INS01-006-BE-02 |
| {blue}ai/libs/insights/translation_step.py{/blue} | {blue}`TranslationStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-006 | - | ST-INS01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TranslationRules.checkFR074_1 | Apply requirement FR-074.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TranslationRules.checkFR074_2 | Apply requirement FR-074.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TranslationRules.checkFR074_3 | Apply requirement FR-074.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| TranslationRules.checkFR074_4 | Apply requirement FR-074.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as TranslationRules
  participant P as TranslationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-INS01-007 - Key points, obligations & risks: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/key-points-obligations-risks.rules.ts | `KeyPointsObligationsRisksRules`: one method per requirement of the story (see the steps table) | US-INS01-007 | - | ST-INS01-007-BE-01 |
| backend/libs/tenancy/src/policies/key-points-obligations-risks.policy.ts | `KeyPointsObligationsRisksPolicy`: the decision of each rule, no I/O | US-INS01-007 | - | ST-INS01-007-BE-02 |
| {blue}ai/libs/model_gateway/key_points_obligations_risks_step.py{/blue} | {blue}`KeyPointsObligationsRisksStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-007 | - | ST-INS01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| KeyPointsObligationsRisksRules.checkFR075_1 | Apply requirement FR-075.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyPointsObligationsRisksRules.checkFR075_2 | Apply requirement FR-075.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyPointsObligationsRisksRules.checkFR075_3 | Apply requirement FR-075.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| KeyPointsObligationsRisksRules.checkFR075_4 | Apply requirement FR-075.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as KeyPointsObligationsRisksRules
  participant P as KeyPointsObligationsRisksPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-INS01-008 - Plain-language rewrite: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/plain-language-rewrite.rules.ts | `PlainLanguageRewriteRules`: one method per requirement of the story (see the steps table) | US-INS01-008 | - | ST-INS01-008-BE-01 |
| backend/libs/tenancy/src/policies/plain-language-rewrite.policy.ts | `PlainLanguageRewritePolicy`: the decision of each rule, no I/O | US-INS01-008 | - | ST-INS01-008-BE-02 |
| {blue}ai/libs/search/plain_language_rewrite_step.py{/blue} | {blue}`PlainLanguageRewriteStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-008 | - | ST-INS01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PlainLanguageRewriteRules.checkFR076_1 | Apply requirement FR-076.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlainLanguageRewriteRules.checkFR076_2 | Apply requirement FR-076.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlainLanguageRewriteRules.checkFR076_3 | Apply requirement FR-076.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PlainLanguageRewriteRules.checkFR076_4 | Apply requirement FR-076.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PlainLanguageRewriteRules
  participant P as PlainLanguageRewritePolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-INS01-009 - Feedback analytics: platform rules (Backend)

Contracts: owns API-CNT-13; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/feedback-analytics.rules.ts | `FeedbackAnalyticsRules`: one method per requirement of the story (see the steps table) | US-INS01-009 | - | ST-INS01-009-BE-01 |
| backend/libs/tenancy/src/policies/feedback-analytics.policy.ts | `FeedbackAnalyticsPolicy`: the decision of each rule, no I/O | US-INS01-009 | - | ST-INS01-009-BE-02 |
| {blue}ai/libs/insights/feedback_analytics_step.py{/blue} | {blue}`FeedbackAnalyticsStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-009 | - | ST-INS01-009-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackAnalyticsRules.checkFR077_1 | Apply requirement FR-077.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackAnalyticsRules.checkFR077_2 | Apply requirement FR-077.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackAnalyticsRules.checkFR077_3 | Apply requirement FR-077.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackAnalyticsRules.checkFR077_4 | Apply requirement FR-077.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackAnalyticsRules.checkFR077_5 | Apply requirement FR-077.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as FeedbackAnalyticsRules
  participant P as FeedbackAnalyticsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.10 US-INS01-010 - Source citations & grounding: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/source-citations-grounding.rules.ts | `SourceCitationsGroundingRules`: one method per requirement of the story (see the steps table) | US-INS01-010 | - | ST-INS01-010-BE-01 |
| backend/libs/tenancy/src/policies/source-citations-grounding.policy.ts | `SourceCitationsGroundingPolicy`: the decision of each rule, no I/O | US-INS01-010 | - | ST-INS01-010-BE-02 |
| {blue}ai/libs/insights/source_citations_grounding_step.py{/blue} | {blue}`SourceCitationsGroundingStep`: run() (works through platform_client; never touches the database){/blue} | US-INS01-010 | - | ST-INS01-010-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SourceCitationsGroundingRules.checkFR078_1 | Apply requirement FR-078.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SourceCitationsGroundingRules.checkFR078_2 | Apply requirement FR-078.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SourceCitationsGroundingRules.checkFR078_3 | Apply requirement FR-078.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SourceCitationsGroundingRules.checkFR078_4 | Apply requirement FR-078.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SourceCitationsGroundingRules
  participant P as SourceCitationsGroundingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.11 US-INS01-011 - Check access, input limits and audit of ai understanding, answers and insights end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/ins/test_security.py | `INSSecurityPack`: runs the security cases against every operation of the epic | US-INS01-011 | all of the epic | ST-INS01-011-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| INSSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-CNT-11 | createSchemaExtraction | POST /api/v1/documents/{document_id}/content/extractions | US-INS01-004 | consuming applications and SDK |
| API-CNT-09 | getContentInsights | GET /api/v1/documents/{document_id}/content/insights | US-INS01-001 | consuming applications and SDK |
| API-CNT-10 | createInsightRequest | POST /api/v1/documents/{document_id}/content/insights | US-INS01-001 | consuming applications and SDK |
| API-CNT-12 | askDocument | POST /api/v1/documents/{document_id}/content/questions | US-INS01-005 | consuming applications and SDK |
| API-CNT-13 | analyseFeedback | POST /api/v1/documents/{document_id}/content/feedback | US-INS01-009 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-INS01-001 · API-CNT-09, API-CNT-10 | AccessGuard.canActivate | ST-INS01-001-BE-01 | AC-SEC-INS-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-INS01-001 · API-CNT-09, API-CNT-10 | RequestValidator.validate | ST-INS01-001-BE-02 | AC-SEC-INS-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-INS01-001 · API-CNT-09, API-CNT-10 | RateLimiter.check | ST-INS01-001-BE-02 | AC-SEC-INS-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-INS01-001 · API-CNT-09, API-CNT-10 | AuditWriter.write | ST-INS01-001-BE-02 | AC-SEC-INS-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | EPIC-AIG-01 | Model gateway port; prompt library | Built before this epic in the build order | AI gateway epic merged |
| Search and retrieval | INTERNAL-TBD-Future | EPIC-SRC-01 | Retrieval port for grounding | Fake or in-memory stand-in behind the same interface | Search epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-INS01-001 - Document classification: server rules | Owns the contracts the screens use |
| 2 | US-INS01-002 - Summarisation: platform rules | Platform rules, no route of its own |
| 3 | US-INS01-003 - Entity extraction: platform rules | Platform rules, no route of its own |
| 4 | US-INS01-004 - Schema-driven data extraction: server rules | Owns the contracts the screens use |
| 5 | US-INS01-005 - Question answering over a document: server rules | Owns the contracts the screens use |
| 6 | US-INS01-006 - Translation: platform rules | Platform rules, no route of its own |
| 7 | US-INS01-007 - Key points, obligations & risks: platform rules | Platform rules, no route of its own |
| 8 | US-INS01-008 - Plain-language rewrite: platform rules | Platform rules, no route of its own |
| 9 | US-INS01-009 - Feedback analytics: platform rules | Platform rules, no route of its own |
| 10 | US-INS01-010 - Source citations & grounding: platform rules | Platform rules, no route of its own |
| 11 | US-INS01-011 - Check access, input limits and audit of ai understanding, answers and insights end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 44 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 44 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 4 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W10 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W10 | Assumed - confirm: answers are limited to the document asked about, not to a wider collection. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R57, Sprint S127; 14 Dec 2026

Story US-INS01-001 added the classification model port, the type definitions and the classification service on API-CNT-09 and API-CNT-10.

| Where | Added or decided | Why |
|---|---|---|
| insights/classification-model | Model port, stand-in classifier | AC-INS-01, AC-INS-02, AC-INS-03 |
| insights/type-definitions | Types of a request (query and body) with plain-word problems | AC-INS-01, AC-INS-04, AC-SEC-INS-02 |
| services/document-classification.service | Chooses the type, flags review, queues the request | AC-INS-01 to AC-INS-04 |
| controllers and dto document-classification | Routes API-CNT-09 and API-CNT-10 | AC-INS-02, AC-SEC-INS-01 |

### 6.1.2 Release R57, Sprint S128; 14 Dec 2026

Story US-INS01-002 added the summary model port, the options of a summary, the request check and the summarisation service; the insights routes are served by DocumentInsightsService.

| Where | Added or decided | Why |
|---|---|---|
| insights/summary-model | Model port, stand-in summariser | AC-INS-05, AC-INS-06, AC-INS-07 |
| insights/summary-options | Scope, length, audience, save | AC-INS-05, AC-INS-06 |
| insights/insight-request | Tasks and the body of a request | AC-SEC-INS-02 |
| services/document-summarisation.service | Summary with pointers back to the source | AC-INS-05 to AC-INS-08 |
| services/document-insights.service | The two routes: read the tasks, queue a request | AC-INS-01, AC-SEC-INS-01 |

### 6.1.3 Release R57, Sprint S129; 14 Dec 2026

Story US-INS01-003 added the entity model port, the grouping, the options and the entity extraction service.

| Where | Added or decided | Why |
|---|---|---|
| insights/entity-model | Kinds, model port, stand-in extractor | AC-INS-10, AC-INS-11 |
| insights/entity-grouping | Groups only when certain | AC-INS-13 |
| insights/entity-options | Kinds wanted, flag limit | AC-INS-12 |
| services/entity-extraction.service | Entities with pointers back to the source | AC-INS-10 to AC-INS-13 |

### 6.1.4 Release R58, Sprint S130; 14 Dec 2026

Story US-INS01-004 added the schema of an extraction, the extraction model port and the schema extraction service on API-CNT-11.

| Where | Added or decided | Why |
|---|---|---|
| insights/extraction-schema | Schema of a request, limits, check of a value against the schema | AC-INS-14, AC-INS-18, AC-SEC-INS-02 |
| insights/extraction-model | Model port, stand-in reader of labelled values | AC-INS-15, AC-INS-16, AC-INS-17 |
| services/schema-extraction.service | Fills the values with citation, never invents, flags, checks | AC-INS-14 to AC-INS-18 |
| controllers and dto schema-extraction | Route API-CNT-11 | AC-INS-15, AC-SEC-INS-01 |

### 6.1.5 Release R58, Sprint S131; 14 Dec 2026

Story US-INS01-005 added the question request, the question model port and the question answering service on API-CNT-12.

| Where | Added or decided | Why |
|---|---|---|
| insights/question-request | Body of a question and the language | AC-INS-19, AC-INS-22, AC-SEC-INS-02 |
| insights/question-model | Model port, stand-in answerer | AC-INS-19, AC-INS-20, AC-INS-21 |
| services/question-answering.service | Answers only from the document with sources, audits as digests | AC-INS-19 to AC-INS-23 |
| controllers and dto question-answering | Route API-CNT-12 | AC-INS-20, AC-SEC-INS-01 |

### 6.1.6 Release R58, Sprint S132; 14 Dec 2026

Story US-INS01-006 added the scope of a text task, the translation options, the translation model port and the translation service.

| Where | Added or decided | Why |
|---|---|---|
| insights/text-scope | Sections and blocks inside a scope, shared by the text tasks | AC-INS-24, AC-SEC-INS-02 |
| insights/translation-options | Language, scope and review request | AC-INS-24, AC-INS-27 |
| insights/translation-model | Model port, stand-in translator | AC-INS-24, AC-INS-25, AC-INS-26 |
| services/translation.service | Translates, keeps structure and numbering, labels machine-produced | AC-INS-24 to AC-INS-27 |

### 6.1.7 Release R59, Sprint S133; 14 Dec 2026

Story US-INS01-007 added the key points options, the key points model port and the key points service.

| Where | Added or decided | Why |
|---|---|---|
| insights/key-points-options | Kinds of item, scope and flag limit | AC-INS-28, AC-SEC-INS-02 |
| insights/key-points-model | Model port, stand-in reader of obligations, deadlines, risks and actions | AC-INS-28, AC-INS-30 |
| services/key-points.service | Items with page and clause, deadlines as dates, statement not legal advice | AC-INS-28 to AC-INS-31 |

### 6.1.8 Release R59, Sprint S134; 14 Dec 2026

Story US-INS01-008 added the rewrite options, the rewrite model port and the rewrite service.

| Where | Added or decided | Why |
|---|---|---|
| insights/rewrite-options | Reading level and scope | AC-INS-32, AC-INS-35, AC-SEC-INS-02 |
| insights/rewrite-model | Model port, stand-in rewriter | AC-INS-32, AC-INS-33, AC-INS-35 |
| services/rewrite.service | Rewrites, labels, links to the original, never changes it | AC-INS-32 to AC-INS-35 |

### 6.1.9 Release R59, Sprint S135; 14 Dec 2026

Story US-INS01-010 added the grounding rule used by every task that cites the text.

| Where | Added or decided | Why |
|---|---|---|
| insights/grounding | Ties a quote to its place, counts what is left out | AC-INS-41, AC-INS-42, AC-INS-43 |
| services (summary, entities, key points, question, extraction) | Leave out untied statements and carry the count | AC-INS-41, AC-INS-42 |

### 6.1.10 Release R60, Sprint S136; 14 Dec 2026

Story US-INS01-009 added the feedback analysis on API-CNT-13.

| Where | Added or decided | Why |
|---|---|---|
| controller and dto feedback-analytics | Route API-CNT-13 | AC-INS-36, AC-SEC-INS-01 |
| insights/feedback-request | Reads the comments and limits, refuses the rest | AC-INS-36, AC-SEC-INS-02 |
| services/feedback-analytics | Summary, mood, themes, link back, tenant only | AC-INS-37, AC-INS-38, AC-INS-39, AC-INS-40 |
| insights/feedback-model | Model port and stand-in | AC-INS-37, AC-INS-38 |

### 6.1.11 Release R60, Sprint S137; 14 Dec 2026

Story US-INS01-011 added the security pack and no code.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | The five routes of the epic by caller type, hostile input, hostile text and hostile files | AC-SEC-INS-01, AC-SEC-INS-02, AC-SEC-INS-03, AC-SEC-INS-04 |
