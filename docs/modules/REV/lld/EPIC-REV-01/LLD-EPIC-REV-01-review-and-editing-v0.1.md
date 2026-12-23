# LLD - EPIC-REV-01 Human review and editing (APIs)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-REV-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-REV-01 Human review and editing (APIs) |
| Module | M012 Human-in-the-Loop Review & Editing |
| Stories | 9 (0 Frontend, 8 Backend, 1 Integration) |
| Contracts owned | 8 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 45 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Back-end library `backend/libs/review` | Domain | Exists from the structure scaffold (S14): extend | keep door and module; add services, repositories, errors |
| Front-end feature `frontend/src/features/review` | Domain | Does not exist yet: create | add components, hooks, services, schemas |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/review/` | Domain | Exists (empty, scaffold) | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/review`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-REV01-001 | `reviews`, `approvals` | `document_reviews` (opened on first read) | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-002 | `document_reviews` | `document_reviews`, `review_events` (the change and its record in one transaction) | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-003 | `document_reviews` | `document_reviews`, `review_events` (the change and its record in one transaction) | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-004 | `document_reviews` | none | Every row carries the tenant identifier; the queue reads without the nodes |
| US-REV01-005 | `document_reviews`, `review_approvals`, `review_events` | `document_reviews`, `review_approvals`, `review_events` | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-006 | `review_events` | none | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-007 | `document_reviews` | `document_reviews` | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-008 | `document_reviews`, `review_corrections`, `review_events` | `document_reviews`, `review_corrections`, `review_events` | Every row carries the tenant identifier; changes in one transaction |
| US-REV01-009 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-REV01-001 - Hierarchical structure editor: server rules (Backend)

Contracts: owns API-REV-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/hierarchical-structure-editor.controller.ts | `HierarchicalStructureEditorController`: getReview() | US-REV01-001 | API-REV-02 | ST-REV01-001-BE-01 |
| backend/libs/review/src/services/hierarchical-structure-editor.service.ts | `HierarchicalStructureEditorService`: getReview() | US-REV01-001 | API-REV-02 | ST-REV01-001-BE-02 |
| backend/libs/review/src/repositories/hierarchical-structure-editor/contract.ts, database.ts, index.ts | `HierarchicalStructureEditorRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-001 | - | ST-REV01-001-BE-03 |
| backend/apps/platform-api/src/dtos/review/hierarchical-structure-editor.dto.ts | `HierarchicalStructureEditorDto`: one request and one response shape per contract | US-REV01-001 | API-REV-02 | ST-REV01-001-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HierarchicalStructureEditorService.getReview | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, HierarchicalStructureEditorRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as HierarchicalStructureEditorController
  participant G as AccessGuard
  participant S as HierarchicalStructureEditorService
  participant R as HierarchicalStructureEditorRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/reviews/{review_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getReview
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-REV01-002 - Edit headings & content: server rules (Backend)

Contracts: owns API-REV-03; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/edit-headings-content.controller.ts | `EditHeadingsContentController`: editNode() | US-REV01-002 | API-REV-03 | ST-REV01-002-BE-01 |
| backend/libs/review/src/services/edit-headings-content.service.ts | `EditHeadingsContentService`: editNode() | US-REV01-002 | API-REV-03 | ST-REV01-002-BE-02 |
| backend/libs/review/src/repositories/edit-headings-content/contract.ts, database.ts, index.ts | `EditHeadingsContentRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-002 | - | ST-REV01-002-BE-03 |
| backend/apps/platform-api/src/dtos/review/edit-headings-content.dto.ts | `EditHeadingsContentDto`: one request and one response shape per contract | US-REV01-002 | API-REV-03 | ST-REV01-002-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EditHeadingsContentService.editNode | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, EditHeadingsContentRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as EditHeadingsContentController
  participant G as AccessGuard
  participant S as EditHeadingsContentService
  participant R as EditHeadingsContentRepository
  participant A as AuditWriter
  C->>K: PATCH /api/v1/reviews/{review_id}/nodes/{node_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: editNode
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.3 US-REV01-003 - Add, remove, reorder, merge, split nodes: server rules (Backend)

Contracts: owns API-REV-04; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/add-remove-reorder-merge-split-nodes.controller.ts | `AddRemoveReorderMergeSplitNodesController`: applyNodeOperation() | US-REV01-003 | API-REV-04 | ST-REV01-003-BE-01 |
| backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | `AddRemoveReorderMergeSplitNodesService`: applyNodeOperation() | US-REV01-003 | API-REV-04 | ST-REV01-003-BE-02 |
| backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/contract.ts, database.ts, index.ts | `AddRemoveReorderMergeSplitNodesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-003 | - | ST-REV01-003-BE-03 |
| backend/apps/platform-api/src/dtos/review/add-remove-reorder-merge-split-nodes.dto.ts | `AddRemoveReorderMergeSplitNodesDto`: one request and one response shape per contract | US-REV01-003 | API-REV-04 | ST-REV01-003-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AddRemoveReorderMergeSplitNodesService.applyNodeOperation | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, AddRemoveReorderMergeSplitNodesRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as AddRemoveReorderMergeSplitNodesController
  participant G as AccessGuard
  participant S as AddRemoveReorderMergeSplitNodesService
  participant R as AddRemoveReorderMergeSplitNodesRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/reviews/{review_id}/node-operations
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: applyNodeOperation
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-REV01-004 - Review queue: server rules (Backend)

Contracts: owns API-REV-01; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/review-queue.controller.ts | `ReviewQueueController`: listReviewQueue() | US-REV01-004 | API-REV-01 | ST-REV01-004-BE-01 |
| backend/libs/review/src/services/review-queue.service.ts | `ReviewQueueService`: listReviewQueue() | US-REV01-004 | API-REV-01 | ST-REV01-004-BE-02 |
| backend/libs/review/src/repositories/review-queue/contract.ts, database.ts, index.ts | `ReviewQueueRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-004 | - | ST-REV01-004-BE-03 |
| backend/apps/platform-api/src/dtos/review/review-queue.dto.ts | `ReviewQueueDto`: one request and one response shape per contract | US-REV01-004 | API-REV-01 | ST-REV01-004-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ReviewQueueService.listReviewQueue | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ReviewQueueRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ReviewQueueController
  participant G as AccessGuard
  participant S as ReviewQueueService
  participant R as ReviewQueueRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/reviews/queue
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listReviewQueue
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-REV01-005 - Approval workflow: server rules (Backend)

Contracts: owns API-REV-07, API-REV-08; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/approval-workflow.controller.ts | `ApprovalWorkflowController`: approveReview(), rejectReview() | US-REV01-005 | API-REV-07, API-REV-08 | ST-REV01-005-BE-01 |
| backend/libs/review/src/services/approval-workflow.service.ts | `ApprovalWorkflowService`: approveReview(), rejectReview() | US-REV01-005 | API-REV-07, API-REV-08 | ST-REV01-005-BE-02 |
| backend/libs/review/src/repositories/approval-workflow/contract.ts, database.ts, index.ts | `ApprovalWorkflowRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-005 | - | ST-REV01-005-BE-03 |
| backend/apps/platform-api/src/dtos/review/approval-workflow.dto.ts | `ApprovalWorkflowDto`: one request and one response shape per contract | US-REV01-005 | API-REV-07, API-REV-08 | ST-REV01-005-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ApprovalWorkflowService.approveReview | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ApprovalWorkflowRepository.save, AuditWriter.write |
| ApprovalWorkflowService.rejectReview | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ApprovalWorkflowRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ApprovalWorkflowController
  participant G as AccessGuard
  participant S as ApprovalWorkflowService
  participant R as ApprovalWorkflowRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/reviews/{review_id}/approve
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: approveReview
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.6 US-REV01-006 - Change history: server rules (Backend)

Contracts: owns API-REV-06; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/change-history.controller.ts | `ChangeHistoryController`: listReviewHistory() | US-REV01-006 | API-REV-06 | ST-REV01-006-BE-01 |
| backend/libs/review/src/services/change-history.service.ts | `ChangeHistoryService`: listReviewHistory() | US-REV01-006 | API-REV-06 | ST-REV01-006-BE-02 |
| backend/libs/review/src/repositories/change-history/contract.ts, database.ts, index.ts | `ChangeHistoryRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-006 | - | ST-REV01-006-BE-03 |
| backend/apps/platform-api/src/dtos/review/change-history.dto.ts | `ChangeHistoryDto`: one request and one response shape per contract | US-REV01-006 | API-REV-06 | ST-REV01-006-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ChangeHistoryService.listReviewHistory | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, ChangeHistoryRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ChangeHistoryController
  participant G as AccessGuard
  participant S as ChangeHistoryService
  participant R as ChangeHistoryRepository
  participant A as AuditWriter
  C->>K: GET /api/v1/reviews/{review_id}/history
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: listReviewHistory
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.7 US-REV01-007 - Side-by-side source verification: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/review/src/services/side-by-side-source-verification.rules.ts | `SideBySideSourceVerificationRules`: one method per requirement of the story (see the steps table) | US-REV01-007 | - | ST-REV01-007-BE-01 |
| backend/libs/review/src/policies/side-by-side-source-verification.policy.ts | `SideBySideSourceVerificationPolicy`: the decision of each rule, no I/O | US-REV01-007 | - | ST-REV01-007-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SideBySideSourceVerificationRules.checkFR096_1 | Apply requirement FR-096.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SideBySideSourceVerificationRules.checkFR096_2 | Apply requirement FR-096.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SideBySideSourceVerificationRules.checkFR096_3 | Apply requirement FR-096.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SideBySideSourceVerificationRules.checkFR096_4 | Apply requirement FR-096.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SideBySideSourceVerificationRules
  participant P as SideBySideSourceVerificationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-REV01-008 - Extraction correction (tables, fields): server rules (Backend)

Contracts: owns API-REV-05; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/extraction-correction-tables-fields.controller.ts | `ExtractionCorrectionTablesFieldsController`: correctExtraction() | US-REV01-008 | API-REV-05 | ST-REV01-008-BE-01 |
| backend/libs/review/src/services/extraction-correction-tables-fields.service.ts | `ExtractionCorrectionTablesFieldsService`: correctExtraction() | US-REV01-008 | API-REV-05 | ST-REV01-008-BE-02 |
| backend/libs/review/src/repositories/extraction-correction-tables-fields/contract.ts, database.ts, index.ts | `ExtractionCorrectionTablesFieldsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-REV01-008 | - | ST-REV01-008-BE-03 |
| backend/apps/platform-api/src/dtos/review/extraction-correction-tables-fields.dto.ts | `ExtractionCorrectionTablesFieldsDto`: one request and one response shape per contract | US-REV01-008 | API-REV-05 | ST-REV01-008-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ExtractionCorrectionTablesFieldsService.correctExtraction | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ExtractionCorrectionTablesFieldsRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ExtractionCorrectionTablesFieldsController
  participant G as AccessGuard
  participant S as ExtractionCorrectionTablesFieldsService
  participant R as ExtractionCorrectionTablesFieldsRepository
  participant A as AuditWriter
  C->>K: PATCH /api/v1/reviews/{review_id}/extractions/{extraction_id}
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: correctExtraction
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.9 US-REV01-009 - Check access, input limits and audit of human review and editing (apis) end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/rev/test_security.py | `ReviewSecurityPack`: runs the security cases against every operation of the epic | US-REV01-009 | all of the epic | ST-REV01-009-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ReviewSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-REV-01 | listReviewQueue | GET /api/v1/reviews/queue | US-REV01-004 | consuming applications and SDK |
| API-REV-02 | getReview | GET /api/v1/reviews/{review_id} | US-REV01-001 | consuming applications and SDK |
| API-REV-07 | approveReview | POST /api/v1/reviews/{review_id}/approve | US-REV01-005 | consuming applications and SDK |
| API-REV-05 | correctExtraction | PATCH /api/v1/reviews/{review_id}/extractions/{extraction_id} | US-REV01-008 | consuming applications and SDK |
| API-REV-06 | listReviewHistory | GET /api/v1/reviews/{review_id}/history | US-REV01-006 | consuming applications and SDK |
| API-REV-04 | applyNodeOperation | POST /api/v1/reviews/{review_id}/node-operations | US-REV01-003 | consuming applications and SDK |
| API-REV-03 | editNode | PATCH /api/v1/reviews/{review_id}/nodes/{node_id} | US-REV01-002 | consuming applications and SDK |
| API-REV-08 | rejectReview | POST /api/v1/reviews/{review_id}/reject | US-REV01-005 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-REV01-001 · API-REV-02 | AccessGuard.canActivate | ST-REV01-001-BE-01 | AC-SEC-REV-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-REV01-001 · API-REV-02 | RequestValidator.validate | ST-REV01-001-BE-02 | AC-SEC-REV-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-REV01-001 · API-REV-02 | RateLimiter.check | ST-REV01-001-BE-02 | AC-SEC-REV-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-REV01-001 · API-REV-02 | AuditWriter.write | ST-REV01-001-BE-02 | AC-SEC-REV-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Structuring results to review | INTERNAL-TBD-Future | EPIC-STR-01 | Structured result and confidence | Fake or in-memory stand-in behind the same interface | Structuring epic merged |
| Review screens | INTERNAL-TBD-Future | Client UI stream | API of this epic | Fake or in-memory stand-in behind the same interface | Client UI stream starts |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-PUB-01 | Review and approval (INTERNAL-TBD-Future) | Approved state of a document |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-REV01-001 - Hierarchical structure editor: server rules | Owns the contracts the screens use |
| 2 | US-REV01-002 - Edit headings & content: server rules | Owns the contracts the screens use |
| 3 | US-REV01-003 - Add, remove, reorder, merge, split nodes: server rules | Owns the contracts the screens use |
| 4 | US-REV01-004 - Review queue: server rules | Owns the contracts the screens use |
| 5 | US-REV01-005 - Approval workflow: server rules | Owns the contracts the screens use |
| 6 | US-REV01-006 - Change history: server rules | Owns the contracts the screens use |
| 7 | US-REV01-007 - Side-by-side source verification: platform rules | Platform rules, no route of its own |
| 8 | US-REV01-008 - Extraction correction (tables, fields): server rules | Owns the contracts the screens use |
| 9 | US-REV01-009 - Check access, input limits and audit of human review and editing (apis) end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 38 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 38 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 8 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 32 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W13 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W13 | Assumed - confirm: whether approval needs one or two people is a setting per tenant. | Customer (KCHSL) |
| W13 | These screens are part of the later client-side stream. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R65, Sprint S151; 14 Dec 2026

Story US-REV01-001 opened the review module.

| Where | Added or decided | Why |
|---|---|---|
| review/draft | Builds the nodes of the working draft from the canonical structure, with flags and sources | AC-REV-01, AC-REV-02 |
| services/review-structure | Opens and gives the review of a document of the caller's tenant | AC-REV-01, AC-REV-04 |
| repositories/document-reviews | Keeps the review in the table document_reviews | AC-REV-01 |

### 6.2.1 Release R65, Sprint S152; 14 Dec 2026

Story US-REV01-002 added the edit of a node.

| Where | Added or decided | Why |
|---|---|---|
| review/node-edit-request | Reads and checks the body of an edit | AC-REV-05, AC-SEC-REV-02 |
| services/review-editing | Changes a node, keeps the original, refuses a stale or held edit, records the change | AC-REV-05, AC-REV-06, AC-REV-07, AC-REV-09 |
| services/review-access | Finds the review of the caller's tenant; holding of an item | AC-REV-07 |
| repositories/document-reviews (change) | Saves the draft and its record of change in one transaction at the revision read | AC-REV-06, AC-REV-07 |

### 6.3.1 Release R66, Sprint S153; 14 Dec 2026

Story US-REV01-003 added the operations on the tree.

| Where | Added or decided | Why |
|---|---|---|
| review/node-operation-request | Reads and checks the body of an operation | AC-REV-10, AC-SEC-REV-02 |
| review/node-operations | Adds, removes, restores, moves, merges and splits; renumbers; keeps the source links | AC-REV-10, AC-REV-11, AC-REV-12, AC-REV-13, AC-REV-14 |
| services/review-node-operations | Checks revision, holding and approval; saves the tree and its record together | AC-REV-10, AC-REV-14 |

### 6.4.1 Release R66, Sprint S154; 14 Dec 2026

Story US-REV01-004 added the review queue.

| Where | Added or decided | Why |
|---|---|---|
| review/review-queue-request | Reads the query and the cursor of the queue | AC-REV-17, AC-SEC-REV-02 |
| services/review-queue | Lists the reviews of the tenant, counts them, shows holds, opens the review of waiting documents | AC-REV-16, AC-REV-17, AC-REV-18, AC-REV-19, AC-REV-20 |
| repositories/document-reviews | queue() and counts() read reviews without their nodes | AC-REV-16, AC-REV-19 |

### 6.5.1 Release R66, Sprint S155; 14 Dec 2026

Story US-REV01-005 added the approval workflow.

| Where | Added or decided | Why |
|---|---|---|
| review/approval-request | Reads the body of an approval and of a return | AC-REV-23, AC-SEC-REV-02 |
| services/review-approval | Gives the next level, refuses the same approver twice, closes the review at the last level, sends back with a reason | AC-REV-21, AC-REV-22, AC-REV-23, AC-REV-24, AC-REV-25 |
| repositories/document-reviews | approvals() and the decision saved together with the change | AC-REV-25 |

### 6.6.1 Release R66, Sprint S156; 14 Dec 2026

Story US-REV01-006 added the change history and the undo.

| Where | Added or decided | Why |
|---|---|---|
| review/history-request | Reads the query of the history | AC-REV-28, AC-SEC-REV-02 |
| review/undo | Puts the sections of one change back, or says why not | AC-REV-26, AC-REV-27 |
| services/review-history | Gives the changes of a review newest first; read only | AC-REV-26, AC-REV-28, AC-REV-29 |

### 6.7.1 Release R67, Sprint S157; 14 Dec 2026

Story US-REV01-007 added the rule for the source of a section.

| Where | Added or decided | Why |
|---|---|---|
| review/source-region | Gives a region only when it is a real place of the file; says why when there is none | AC-REV-30, AC-REV-32 |
| review/draft | Builds the draft with the rule | AC-REV-30, AC-REV-32 |

### 6.8.1 Release R67, Sprint S158; 14 Dec 2026

Story US-REV01-008 added the correction of tables and fields.

| Where | Added or decided | Why |
|---|---|---|
| review/extraction-correction-request | Reads the body of a correction of a table, field or pair | AC-REV-34, AC-REV-35, AC-SEC-REV-02 |
| review/extraction-correction | Changes cells, deletes rows and columns, changes label and value; keeps locked values | AC-REV-34, AC-REV-35 |
| services/review-correction | Keeps the machine value, marks the corrected value human-verified, records the change | AC-REV-36, AC-SEC-REV-04 |

### 6.9.1 Release R67, Sprint S159; 14 Dec 2026

Story US-REV01-009 added the security pack; no change to the product code.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/rev | The security pack of the epic | AC-SEC-REV-01, AC-SEC-REV-02, AC-SEC-REV-03, AC-SEC-REV-04 |
