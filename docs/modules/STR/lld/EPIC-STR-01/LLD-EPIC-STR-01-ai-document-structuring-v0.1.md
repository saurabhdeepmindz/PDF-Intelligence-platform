# LLD - EPIC-STR-01 AI document structuring

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-STR-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-STR-01 AI document structuring |
| Module | M008 AI Document Structuring |
| Stories | 12 (0 Frontend, 11 Backend, 1 Integration) |
| Contracts owned | 2 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 42 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Python library `ai/libs/structuring` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/structuring` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/model_gateway` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-STR01-001 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-002 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-003 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-004 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-005 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-006 | `structure_nodes` | none | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-007 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-008 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-009 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-010 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-011 | `structure_nodes` | `structure_nodes` | Every row carries the tenant identifier; changes in one transaction |
| US-STR01-012 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-STR01-001 - Heading & hierarchy detection: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/heading-hierarchy-detection.rules.ts | `HeadingHierarchyDetectionRules`: one method per requirement of the story (see the steps table) | US-STR01-001 | - | ST-STR01-001-BE-01 |
| backend/libs/tenancy/src/policies/heading-hierarchy-detection.policy.ts | `HeadingHierarchyDetectionPolicy`: the decision of each rule, no I/O | US-STR01-001 | - | ST-STR01-001-BE-02 |
| {blue}ai/libs/structuring/heading_hierarchy_detection_step.py{/blue} | {blue}`HeadingHierarchyDetectionStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-001 | - | ST-STR01-001-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HeadingHierarchyDetectionRules.checkFR058_1 | Apply requirement FR-058.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeadingHierarchyDetectionRules.checkFR058_2 | Apply requirement FR-058.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeadingHierarchyDetectionRules.checkFR058_3 | Apply requirement FR-058.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HeadingHierarchyDetectionRules.checkFR058_4 | Apply requirement FR-058.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HeadingHierarchyDetectionRules
  participant P as HeadingHierarchyDetectionPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.2 US-STR01-002 - Content-to-section association: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/content-to-section-association.rules.ts | `ContentToSectionAssociationRules`: one method per requirement of the story (see the steps table) | US-STR01-002 | - | ST-STR01-002-BE-01 |
| backend/libs/tenancy/src/policies/content-to-section-association.policy.ts | `ContentToSectionAssociationPolicy`: the decision of each rule, no I/O | US-STR01-002 | - | ST-STR01-002-BE-02 |
| {blue}ai/libs/structuring/content_to_section_association_step.py{/blue} | {blue}`ContentToSectionAssociationStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-002 | - | ST-STR01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ContentToSectionAssociationRules.checkFR059_1 | Apply requirement FR-059.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContentToSectionAssociationRules.checkFR059_2 | Apply requirement FR-059.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContentToSectionAssociationRules.checkFR059_3 | Apply requirement FR-059.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ContentToSectionAssociationRules.checkFR059_4 | Apply requirement FR-059.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ContentToSectionAssociationRules
  participant P as ContentToSectionAssociationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-STR01-003 - Numbering & sequence preservation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/numbering-sequence-preservation.rules.ts | `NumberingSequencePreservationRules`: one method per requirement of the story (see the steps table) | US-STR01-003 | - | ST-STR01-003-BE-01 |
| backend/libs/tenancy/src/policies/numbering-sequence-preservation.policy.ts | `NumberingSequencePreservationPolicy`: the decision of each rule, no I/O | US-STR01-003 | - | ST-STR01-003-BE-02 |
| {blue}ai/libs/model_gateway/numbering_sequence_preservation_step.py{/blue} | {blue}`NumberingSequencePreservationStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-003 | - | ST-STR01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| NumberingSequencePreservationRules.checkFR060_1 | Apply requirement FR-060.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NumberingSequencePreservationRules.checkFR060_2 | Apply requirement FR-060.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NumberingSequencePreservationRules.checkFR060_3 | Apply requirement FR-060.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| NumberingSequencePreservationRules.checkFR060_4 | Apply requirement FR-060.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as NumberingSequencePreservationRules
  participant P as NumberingSequencePreservationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-STR01-004 - Hybrid rule + AI approach: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/hybrid-rule-ai-approach.rules.ts | `HybridRuleAIApproachRules`: one method per requirement of the story (see the steps table) | US-STR01-004 | - | ST-STR01-004-BE-01 |
| backend/libs/tenancy/src/policies/hybrid-rule-ai-approach.policy.ts | `HybridRuleAIApproachPolicy`: the decision of each rule, no I/O | US-STR01-004 | - | ST-STR01-004-BE-02 |
| {blue}ai/libs/structuring/hybrid_rule_ai_approach_step.py{/blue} | {blue}`HybridRuleAIApproachStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-004 | - | ST-STR01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HybridRuleAIApproachRules.checkFR061_1 | Apply requirement FR-061.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRuleAIApproachRules.checkFR061_2 | Apply requirement FR-061.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRuleAIApproachRules.checkFR061_3 | Apply requirement FR-061.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRuleAIApproachRules.checkFR061_4 | Apply requirement FR-061.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HybridRuleAIApproachRules.checkFR061_5 | Apply requirement FR-061.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HybridRuleAIApproachRules
  participant P as HybridRuleAIApproachPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-STR01-005 - Large document handling: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/large-document-handling.rules.ts | `LargeDocumentHandlingRules`: one method per requirement of the story (see the steps table) | US-STR01-005 | - | ST-STR01-005-BE-01 |
| backend/libs/tenancy/src/policies/large-document-handling.policy.ts | `LargeDocumentHandlingPolicy`: the decision of each rule, no I/O | US-STR01-005 | - | ST-STR01-005-BE-02 |
| {blue}ai/libs/structuring/large_document_handling_step.py{/blue} | {blue}`LargeDocumentHandlingStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-005 | - | ST-STR01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LargeDocumentHandlingRules.checkFR062_1 | Apply requirement FR-062.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LargeDocumentHandlingRules.checkFR062_2 | Apply requirement FR-062.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LargeDocumentHandlingRules.checkFR062_3 | Apply requirement FR-062.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LargeDocumentHandlingRules.checkFR062_4 | Apply requirement FR-062.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LargeDocumentHandlingRules.checkFR062_5 | Apply requirement FR-062.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as LargeDocumentHandlingRules
  participant P as LargeDocumentHandlingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-STR01-006 - Canonical structured output: server rules (Backend)

Contracts: owns API-CNT-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/canonical-structured-output.controller.ts | `CanonicalStructuredOutputController`: getContentStructure() | US-STR01-006 | API-CNT-06 | ST-STR01-006-BE-01 |
| backend/libs/tenancy/src/services/canonical-structured-output.service.ts | `CanonicalStructuredOutputService`: getContentStructure() | US-STR01-006 | API-CNT-06 | ST-STR01-006-BE-02 |
| backend/libs/tenancy/src/repositories/canonical-structured-output/contract.ts, database.ts, index.ts | `CanonicalStructuredOutputRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-STR01-006 | - | ST-STR01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/canonical-structured-output.dto.ts | `CanonicalStructuredOutputDto`: one request and one response shape per contract | US-STR01-006 | API-CNT-06 | ST-STR01-006-BE-04 |
| {blue}ai/libs/model_gateway/canonical_structured_output_step.py{/blue} | {blue}`CanonicalStructuredOutputStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-006 | - | ST-STR01-006-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CanonicalStructuredOutputService.getContentStructure | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, CanonicalStructuredOutputRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as CanonicalStructuredOutputController
  participant G as AccessGuard
  participant S as CanonicalStructuredOutputService
  participant R as CanonicalStructuredOutputRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/documents/{document_id}/content/structure
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getContentStructure
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-STR01-007 - Output validation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/output-validation.rules.ts | `OutputValidationRules`: one method per requirement of the story (see the steps table) | US-STR01-007 | - | ST-STR01-007-BE-01 |
| backend/libs/tenancy/src/policies/output-validation.policy.ts | `OutputValidationPolicy`: the decision of each rule, no I/O | US-STR01-007 | - | ST-STR01-007-BE-02 |
| {blue}ai/libs/structuring/output_validation_step.py{/blue} | {blue}`OutputValidationStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-007 | - | ST-STR01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OutputValidationRules.checkFR064_1 | Apply requirement FR-064.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OutputValidationRules.checkFR064_2 | Apply requirement FR-064.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OutputValidationRules.checkFR064_3 | Apply requirement FR-064.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OutputValidationRules.checkFR064_4 | Apply requirement FR-064.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OutputValidationRules.checkFR064_5 | Apply requirement FR-064.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as OutputValidationRules
  participant P as OutputValidationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-STR01-008 - Confidence & ambiguity flags: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | `ConfidenceAmbiguityFlagsRules`: one method per requirement of the story (see the steps table) | US-STR01-008 | - | ST-STR01-008-BE-01 |
| backend/libs/tenancy/src/policies/confidence-ambiguity-flags.policy.ts | `ConfidenceAmbiguityFlagsPolicy`: the decision of each rule, no I/O | US-STR01-008 | - | ST-STR01-008-BE-02 |
| {blue}ai/libs/structuring/confidence_ambiguity_flags_step.py{/blue} | {blue}`ConfidenceAmbiguityFlagsStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-008 | - | ST-STR01-008-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConfidenceAmbiguityFlagsRules.checkFR065_1 | Apply requirement FR-065.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfidenceAmbiguityFlagsRules.checkFR065_2 | Apply requirement FR-065.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfidenceAmbiguityFlagsRules.checkFR065_3 | Apply requirement FR-065.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfidenceAmbiguityFlagsRules.checkFR065_4 | Apply requirement FR-065.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ConfidenceAmbiguityFlagsRules
  participant P as ConfidenceAmbiguityFlagsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.9 US-STR01-009 - Re-generation: server rules (Backend)

Contracts: owns API-CNT-07; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/re-generation.controller.ts | `ReGenerationController`: regenerateStructure() | US-STR01-009 | API-CNT-07 | ST-STR01-009-BE-01 |
| backend/libs/tenancy/src/services/re-generation.service.ts | `ReGenerationService`: regenerateStructure() | US-STR01-009 | API-CNT-07 | ST-STR01-009-BE-02 |
| backend/libs/tenancy/src/repositories/re-generation/contract.ts, database.ts, index.ts | `ReGenerationRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-STR01-009 | - | ST-STR01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/re-generation.dto.ts | `ReGenerationDto`: one request and one response shape per contract | US-STR01-009 | API-CNT-07 | ST-STR01-009-BE-04 |
| {blue}ai/libs/model_gateway/re_generation_step.py{/blue} | {blue}`ReGenerationStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-009 | - | ST-STR01-009-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ReGenerationService.regenerateStructure | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ReGenerationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ReGenerationController
  participant G as AccessGuard
  participant S as ReGenerationService
  participant R as ReGenerationRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/content/structure/regenerate
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: regenerateStructure
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.10 US-STR01-010 - Document templates / type profiles: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/document-templates-type-profiles.rules.ts | `DocumentTemplatesTypeProfilesRules`: one method per requirement of the story (see the steps table) | US-STR01-010 | - | ST-STR01-010-BE-01 |
| backend/libs/tenancy/src/policies/document-templates-type-profiles.policy.ts | `DocumentTemplatesTypeProfilesPolicy`: the decision of each rule, no I/O | US-STR01-010 | - | ST-STR01-010-BE-02 |
| {blue}ai/libs/structuring/document_templates_type_profiles_step.py{/blue} | {blue}`DocumentTemplatesTypeProfilesStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-010 | - | ST-STR01-010-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentTemplatesTypeProfilesRules.checkFR067_1 | Apply requirement FR-067.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentTemplatesTypeProfilesRules.checkFR067_2 | Apply requirement FR-067.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentTemplatesTypeProfilesRules.checkFR067_3 | Apply requirement FR-067.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentTemplatesTypeProfilesRules.checkFR067_4 | Apply requirement FR-067.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DocumentTemplatesTypeProfilesRules
  participant P as DocumentTemplatesTypeProfilesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.11 US-STR01-011 - Learning from corrections: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/learning-from-corrections.rules.ts | `LearningFromCorrectionsRules`: one method per requirement of the story (see the steps table) | US-STR01-011 | - | ST-STR01-011-BE-01 |
| backend/libs/tenancy/src/policies/learning-from-corrections.policy.ts | `LearningFromCorrectionsPolicy`: the decision of each rule, no I/O | US-STR01-011 | - | ST-STR01-011-BE-02 |
| {blue}ai/libs/structuring/learning_from_corrections_step.py{/blue} | {blue}`LearningFromCorrectionsStep`: run() (works through platform_client; never touches the database){/blue} | US-STR01-011 | - | ST-STR01-011-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| LearningFromCorrectionsRules.checkFR068_1 | Apply requirement FR-068.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LearningFromCorrectionsRules.checkFR068_2 | Apply requirement FR-068.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LearningFromCorrectionsRules.checkFR068_3 | Apply requirement FR-068.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| LearningFromCorrectionsRules.checkFR068_4 | Apply requirement FR-068.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as LearningFromCorrectionsRules
  participant P as LearningFromCorrectionsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.12 US-STR01-012 - Check access, input limits and audit of ai document structuring end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/str/test_security.py | `STRSecurityPack`: runs the security cases against every operation of the epic | US-STR01-012 | all of the epic | ST-STR01-012-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| STRSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-CNT-06 | getContentStructure | GET /api/v1/documents/{document_id}/content/structure | US-STR01-006 | consuming applications and SDK |
| API-CNT-07 | regenerateStructure | POST /api/v1/documents/{document_id}/content/structure/regenerate | US-STR01-009 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-STR01-006 · API-CNT-06 | AccessGuard.canActivate | ST-STR01-006-BE-01 | AC-SEC-STR-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-STR01-006 · API-CNT-06 | RequestValidator.validate | ST-STR01-006-BE-02 | AC-SEC-STR-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-STR01-006 · API-CNT-06 | RateLimiter.check | ST-STR01-006-BE-02 | AC-SEC-STR-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-STR01-006 · API-CNT-06 | AuditWriter.write | ST-STR01-006-BE-02 | AC-SEC-STR-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |
| AI gateway (model calls and prompts) | INTERNAL-CONFIRMED | EPIC-AIG-01 | Model gateway port; prompt library | Built before this epic in the build order | AI gateway epic merged |
| Content extraction | INTERNAL-CONFIRMED | EPIC-EXT-01 | Layout signals | Built before this epic in the build order | Extraction epic merged |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-CMP-01 | Structuring (structure-aware matching) (INTERNAL-TBD-Future) | Structured result of each version |
| EPIC-REV-01 | Structuring results to review (INTERNAL-TBD-Future) | Structured result and confidence |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-STR01-001 - Heading & hierarchy detection: platform rules | Platform rules, no route of its own |
| 2 | US-STR01-002 - Content-to-section association: platform rules | Platform rules, no route of its own |
| 3 | US-STR01-003 - Numbering & sequence preservation: platform rules | Platform rules, no route of its own |
| 4 | US-STR01-004 - Hybrid rule + AI approach: platform rules | Platform rules, no route of its own |
| 5 | US-STR01-005 - Large document handling: platform rules | Platform rules, no route of its own |
| 6 | US-STR01-006 - Canonical structured output: server rules | Owns the contracts the screens use |
| 7 | US-STR01-007 - Output validation: platform rules | Platform rules, no route of its own |
| 8 | US-STR01-008 - Confidence & ambiguity flags: platform rules | Platform rules, no route of its own |
| 9 | US-STR01-009 - Re-generation: server rules | Owns the contracts the screens use |
| 10 | US-STR01-010 - Document templates / type profiles: platform rules | Platform rules, no route of its own |
| 11 | US-STR01-011 - Learning from corrections: platform rules | Platform rules, no route of its own |
| 12 | US-STR01-012 - Check access, input limits and audit of ai document structuring end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 49 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 49 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 2 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 12 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W9 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W9 | Assumed - confirm: the share of flagged items that sends a document to review is a limit set per tenant. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R50, Sprint S107; 14 Dec 2026

Story US-STR01-001 added the heading detection policy and its service.

| Where | Added or decided | Why |
|---|---|---|
| structuring/heading-hierarchy | Headings, levels, title, one-section note | AC-STR-01, AC-STR-02, AC-STR-03, AC-STR-04 |
| services/heading-hierarchy.service | Reads the layout of one document and applies the policy | AC-STR-01 |

### 6.2.1 Release R50, Sprint S108; 14 Dec 2026

Story US-STR01-002 added the association policy and its service.

| Where | Added or decided | Why |
|---|---|---|
| structuring/section-association | Sections, order, opening section, nesting, flags | AC-STR-05, AC-STR-06, AC-STR-07, AC-STR-08 |
| services/section-association.service | Reads the layout, finds headings, associates content | AC-STR-05 |

### 6.3.1 Release R51, Sprint S109; 14 Dec 2026

Story US-STR01-003 added the numbering policy and its service.

| Where | Added or decided | Why |
|---|---|---|
| structuring/numbering | Printed number, order, gaps, repeats, steps back | AC-STR-09, AC-STR-10, AC-STR-11, AC-STR-12 |
| services/numbering-sequence.service | Reads the layout and gives the numbered sections | AC-STR-09 |

### 6.4.1 Release R51, Sprint S110; 14 Dec 2026

Story US-STR01-004 added the hybrid policy and its service.

| Where | Added or decided | Why |
|---|---|---|
| structuring/hybrid-structure | Port, doubts, verdicts, limit, origin | AC-STR-13, AC-STR-14, AC-STR-15, AC-STR-16 |
| services/hybrid-structure.service | Reads the layout, applies rules then the model within the tenant limit | AC-STR-13 |

### 6.5.1 Release R51, Sprint S111; 14 Dec 2026

Story US-STR01-005 added the chunking policy and its service.

| Where | Added or decided | Why |
|---|---|---|
| structuring/chunking | Chunks, ownership of overlap, join, retry and failure report, safe settings | AC-STR-17, AC-STR-18, AC-STR-19, AC-STR-20 |
| services/large-document.service | Reads the layout and structures it chunk by chunk | AC-STR-17 |

### 6.6.1 Release R52, Sprint S112; 14 Dec 2026

Story US-STR01-006 added the canonical output, the service, the route API-CNT-06 and the five tenant settings of the structuring.

| Where | Added or decided | Why |
|---|---|---|
| structuring/canonical-output | Schema 1.0, sections and blocks, Markdown, HTML | AC-STR-21, AC-STR-22, AC-STR-23 |
| services/structured-output.service | Joins the stages, checks format and version, uses tenant settings | AC-STR-21, AC-STR-24 |
| controllers/documents/structured-output.controller | GET content/structure, right documents:read | AC-STR-21 |

### 6.7.1 Release R52, Sprint S113; 14 Dec 2026

Story US-STR01-007 added the schema and source checks, the rebuild and the validation record of API-CNT-06.

| Where | Added or decided | Why |
|---|---|---|
| structuring/output-validation | Schema check, source check, rebuild, review mark, record | AC-STR-25, AC-STR-26, AC-STR-27, AC-STR-28 |
| services/structured-output.service | Builds under the checks; later attempts without the model | AC-STR-27 |

### 6.8.1 Release R52, Sprint S114; 14 Dec 2026

Story US-STR01-008 added the confidence per section and the review part of API-CNT-06.

| Where | Added or decided | Why |
|---|---|---|
| structuring/review-flags | Flags, threshold, many-flags rule | AC-STR-29, AC-STR-30, AC-STR-31, AC-STR-32 |
| services/structured-output.service | Adds the review to every answer | AC-STR-30 |

### 6.9.1 Release R53, Sprint S115; 14 Dec 2026

Story US-STR01-009 added the re-generation, the kept builds and the route API-CNT-07.

| Where | Added or decided | Why |
|---|---|---|
| structuring/regeneration | Page ranges, section pages, only the range from the new build | AC-STR-33, AC-STR-34 |
| services/structure-regeneration.service | Request, job, build, kept version, who/range/model | AC-STR-33, AC-STR-35, AC-STR-36 |
| repositories/structure-versions | Numbered builds of a document | AC-STR-35 |

### 6.10.1 Release R53, Sprint S116; 14 Dec 2026

Story US-STR01-010 added the type profiles, their versions and their use in a build.

| Where | Added or decided | Why |
|---|---|---|
| structuring/type-profile | Profile checks (plain words), heading words and levels | AC-STR-37, AC-STR-38 |
| services/structure-profiles.service | Define, get and list a tenant's profiles with audit | AC-STR-37, AC-STR-39, AC-STR-40 |
| repositories/structure-profiles | Versioned profiles per tenant | AC-STR-39, AC-STR-40 |

### 6.11.1 Release R53, Sprint S117; 14 Dec 2026

Story US-STR01-011 added learning from corrections and its use in a build.

| Where | Added or decided | Why |
|---|---|---|
| structuring/learning | Text shape of a correction and applying lessons to found headings | AC-STR-41 |
| services/structure-learning.service | Teach, list and remove a tenant's lessons with audit | AC-STR-41, AC-STR-42, AC-STR-43, AC-STR-44 |
| repositories/structure-lessons | Lessons per tenant and kind of document | AC-STR-42, AC-STR-43 |

### 6.12 Release R54, Sprint S118; 14 Dec 2026

Story US-STR01-012 added the security pack and one rule: a body that is not a JSON object is refused.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | The structure and re-generation routes by caller type and hostile input | AC-SEC-STR-01, AC-SEC-STR-02, AC-SEC-STR-03, AC-SEC-STR-04 |
| structuring/regeneration-rules | A re-generation body must be a JSON object or absent | AC-SEC-STR-02 |
