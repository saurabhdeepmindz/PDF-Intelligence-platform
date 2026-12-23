# LLD - EPIC-CMP-01 Document comparison and change detection

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-CMP-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-CMP-01 Document comparison and change detection |
| Module | M011 Document Comparison & Change Detection |
| Stories | 6 (0 Frontend, 5 Backend, 1 Integration) |
| Contracts owned | 2 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 20 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Python library `ai/libs/comparison` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/comparison` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-CMP01-001 | Documents, versions and the files of the versions | `document_comparisons` (the result of one comparison: versions, options, numbers and changes) | Every row carries the tenant identifier; changes in one transaction |
| US-CMP01-002 | The text and headings of two versions (read through the comparison) | The matched sections, kept in `document_comparisons.sections` with the comparison | Every row carries the tenant identifier; changes in one transaction |
| US-CMP01-003 | The changes and sections of the comparison | The summary, kept in `document_comparisons.summary` with the comparison | Every row carries the tenant identifier; changes in one transaction |
| US-CMP01-004 | The sections of the comparison and the feedback sent with the request | The carried feedback, kept in `document_comparisons.carried` with the comparison | Every row carries the tenant identifier; changes in one transaction |
| US-CMP01-005 | The changes of the comparison and the sizes of the pages | The regions that differ, kept in `document_comparisons.visual` with the comparison | Every row carries the tenant identifier; changes in one transaction |
| US-CMP01-006 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-CMP01-001 - Version-to-version text diff: server rules (Backend)

Contracts: owns API-DOC-32, API-DOC-33; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/version-to-version-text-diff.controller.ts | `VersionToVersionTextDiffController`: compareDocumentVersions(), getComparison() | US-CMP01-001 | API-DOC-32, API-DOC-33 | ST-CMP01-001-BE-01 |
| backend/libs/tenancy/src/services/version-to-version-text-diff.service.ts | `VersionToVersionTextDiffService`: compareDocumentVersions(), getComparison() | US-CMP01-001 | API-DOC-32, API-DOC-33 | ST-CMP01-001-BE-02 |
| backend/libs/tenancy/src/repositories/version-to-version-text-diff/contract.ts, database.ts, index.ts | `VersionToVersionTextDiffRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-CMP01-001 | - | ST-CMP01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/version-to-version-text-diff.dto.ts | `VersionToVersionTextDiffDto`: one request and one response shape per contract | US-CMP01-001 | API-DOC-32, API-DOC-33 | ST-CMP01-001-BE-04 |
| {blue}ai/libs/comparison/version_to_version_text_diff_step.py{/blue} | {blue}`VersionToVersionTextDiffStep`: run() (works through platform_client; never touches the database){/blue} | US-CMP01-001 | - | ST-CMP01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VersionToVersionTextDiffService.compareDocumentVersions | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, VersionToVersionTextDiffRepository.save, AuditWriter.write |
| VersionToVersionTextDiffService.getComparison | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, VersionToVersionTextDiffRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as VersionToVersionTextDiffController
  participant G as AccessGuard
  participant S as VersionToVersionTextDiffService
  participant R as VersionToVersionTextDiffRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/comparisons
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: compareDocumentVersions
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-CMP01-002 - Structure-aware comparison: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/structure-aware-comparison.rules.ts | `StructureAwareComparisonRules`: one method per requirement of the story (see the steps table) | US-CMP01-002 | - | ST-CMP01-002-BE-01 |
| backend/libs/tenancy/src/policies/structure-aware-comparison.policy.ts | `StructureAwareComparisonPolicy`: the decision of each rule, no I/O | US-CMP01-002 | - | ST-CMP01-002-BE-02 |
| {blue}ai/libs/comparison/structure_aware_comparison_step.py{/blue} | {blue}`StructureAwareComparisonStep`: run() (works through platform_client; never touches the database){/blue} | US-CMP01-002 | - | ST-CMP01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| StructureAwareComparisonRules.checkFR086_1 | Apply requirement FR-086.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructureAwareComparisonRules.checkFR086_2 | Apply requirement FR-086.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructureAwareComparisonRules.checkFR086_3 | Apply requirement FR-086.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| StructureAwareComparisonRules.checkFR086_4 | Apply requirement FR-086.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as StructureAwareComparisonRules
  participant P as StructureAwareComparisonPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-CMP01-003 - AI change summary: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/ai-change-summary.rules.ts | `AIChangeSummaryRules`: one method per requirement of the story (see the steps table) | US-CMP01-003 | - | ST-CMP01-003-BE-01 |
| backend/libs/tenancy/src/policies/ai-change-summary.policy.ts | `AIChangeSummaryPolicy`: the decision of each rule, no I/O | US-CMP01-003 | - | ST-CMP01-003-BE-02 |
| {blue}ai/libs/model_gateway/ai_change_summary_step.py{/blue} | {blue}`AIChangeSummaryStep`: run() (works through platform_client; never touches the database){/blue} | US-CMP01-003 | - | ST-CMP01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AIChangeSummaryRules.checkFR087_1 | Apply requirement FR-087.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AIChangeSummaryRules.checkFR087_2 | Apply requirement FR-087.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AIChangeSummaryRules.checkFR087_3 | Apply requirement FR-087.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AIChangeSummaryRules.checkFR087_4 | Apply requirement FR-087.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AIChangeSummaryRules
  participant P as AIChangeSummaryPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-CMP01-004 - Feedback carry-forward: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/feedback-carry-forward.rules.ts | `FeedbackCarryForwardRules`: one method per requirement of the story (see the steps table) | US-CMP01-004 | - | ST-CMP01-004-BE-01 |
| backend/libs/tenancy/src/policies/feedback-carry-forward.policy.ts | `FeedbackCarryForwardPolicy`: the decision of each rule, no I/O | US-CMP01-004 | - | ST-CMP01-004-BE-02 |
| {blue}ai/libs/comparison/feedback_carry_forward_step.py{/blue} | {blue}`FeedbackCarryForwardStep`: run() (works through platform_client; never touches the database){/blue} | US-CMP01-004 | - | ST-CMP01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FeedbackCarryForwardRules.checkFR088_1 | Apply requirement FR-088.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackCarryForwardRules.checkFR088_2 | Apply requirement FR-088.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackCarryForwardRules.checkFR088_3 | Apply requirement FR-088.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FeedbackCarryForwardRules.checkFR088_4 | Apply requirement FR-088.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as FeedbackCarryForwardRules
  participant P as FeedbackCarryForwardPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-CMP01-005 - Visual comparison: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/visual-comparison.rules.ts | `VisualComparisonRules`: one method per requirement of the story (see the steps table) | US-CMP01-005 | - | ST-CMP01-005-BE-01 |
| backend/libs/tenancy/src/policies/visual-comparison.policy.ts | `VisualComparisonPolicy`: the decision of each rule, no I/O | US-CMP01-005 | - | ST-CMP01-005-BE-02 |
| {blue}ai/libs/comparison/visual_comparison_step.py{/blue} | {blue}`VisualComparisonStep`: run() (works through platform_client; never touches the database){/blue} | US-CMP01-005 | - | ST-CMP01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VisualComparisonRules.checkFR089_1 | Apply requirement FR-089.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisualComparisonRules.checkFR089_2 | Apply requirement FR-089.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisualComparisonRules.checkFR089_3 | Apply requirement FR-089.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| VisualComparisonRules.checkFR089_4 | Apply requirement FR-089.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as VisualComparisonRules
  participant P as VisualComparisonPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-CMP01-006 - Check access, input limits and audit of document comparison and change detection end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/cmp/test_security.py | `CMPSecurityPack`: runs the security cases against every operation of the epic | US-CMP01-006 | all of the epic | ST-CMP01-006-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CMPSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-DOC-32 | compareDocumentVersions | POST /api/v1/documents/{document_id}/comparisons | US-CMP01-001 | consuming applications and SDK |
| API-DOC-33 | getComparison | GET /api/v1/documents/{document_id}/comparisons/{comparison_id} | US-CMP01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-CMP01-001 · API-DOC-32, API-DOC-33 | AccessGuard.canActivate | ST-CMP01-001-BE-01 | AC-SEC-CMP-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-CMP01-001 · API-DOC-32, API-DOC-33 | RequestValidator.validate | ST-CMP01-001-BE-02 | AC-SEC-CMP-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-CMP01-001 · API-DOC-32, API-DOC-33 | RateLimiter.check | ST-CMP01-001-BE-02 | AC-SEC-CMP-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-CMP01-001 · API-DOC-32, API-DOC-33 | AuditWriter.write | ST-CMP01-001-BE-02 | AC-SEC-CMP-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Structuring (structure-aware matching) | INTERNAL-TBD-Future | EPIC-STR-01 | Structured result of each version | Fake or in-memory stand-in behind the same interface | Structuring epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-CMP01-001 - Version-to-version text diff: server rules | Owns the contracts the screens use |
| 2 | US-CMP01-002 - Structure-aware comparison: platform rules | Platform rules, no route of its own |
| 3 | US-CMP01-003 - AI change summary: platform rules | Platform rules, no route of its own |
| 4 | US-CMP01-004 - Feedback carry-forward: platform rules | Platform rules, no route of its own |
| 5 | US-CMP01-005 - Visual comparison: platform rules | Platform rules, no route of its own |
| 6 | US-CMP01-006 - Check access, input limits and audit of document comparison and change detection end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 21 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 21 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 2 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 8 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W12 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W12 | Assumed - confirm: visual comparison of pages is optional and may come after the text comparison. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R63, Sprint S145; 14 Dec 2026

Story US-CMP01-001 built the text diff of two versions, kept in the table document_comparisons.

| Where | Added or decided | Why |
|---|---|---|
| controller and dto document-comparison | Routes API-DOC-32 and API-DOC-33 | AC-CMP-01, AC-SEC-CMP-01 |
| services/document-comparison | Reads the two versions, compares, keeps and gives back the result, audit | AC-CMP-01, AC-CMP-02, AC-CMP-04, AC-CMP-05, AC-SEC-CMP-04 |
| compare/ (diff, text-units, compare-units, comparison-request) | Blocks, words, alignment and the body | AC-CMP-01, AC-CMP-03, AC-SEC-CMP-02 |
| repositories/document-comparisons | The only code that touches the table document_comparisons | AC-CMP-04 |

### 6.2.1 Release R63, Sprint S146; 14 Dec 2026

Story US-CMP01-002 added the sections to the comparison.

| Where | Added or decided | Why |
|---|---|---|
| compare/structure | Cuts the blocks of a version into sections at its headings | AC-CMP-06 |
| compare/match-sections | Matches the sections by content; moved, renumbered, retitled, score, changes inside | AC-CMP-06, AC-CMP-07, AC-CMP-08, AC-CMP-09 |
| services/document-comparison | Builds the layout and headings of each version and keeps the sections with the comparison | AC-CMP-06, AC-CMP-09 |

### 6.3.1 Release R64, Sprint S147; 14 Dec 2026

Story US-CMP01-003 added the summary to the comparison.

| Where | Added or decided | Why |
|---|---|---|
| compare/summary-model | The port of the model and a stand-in that writes plain sentences | AC-CMP-10, AC-CMP-13 |
| compare/change-summary | Numbers the changes and sections, keeps only supported statements, marks the summary machine-written | AC-CMP-11, AC-CMP-12 |
| services/document-comparison | Asks for the summary after matching and keeps it with the comparison | AC-CMP-10 |

### 6.4.1 Release R64, Sprint S148; 14 Dec 2026

Story US-CMP01-004 added the carried feedback to the comparison.

| Where | Added or decided | Why |
|---|---|---|
| compare/carry-forward | Maps feedback of the earlier version to the matched sections; flags what cannot be matched | AC-CMP-14, AC-CMP-15, AC-CMP-16, AC-CMP-17 |
| compare/comparison-request | Reads and checks the feedback list | AC-CMP-14 |
| services/document-comparison | Keeps the carried feedback with the comparison | AC-CMP-14, AC-CMP-17 |

### 6.5.1 Release R64, Sprint S149; 14 Dec 2026

Story US-CMP01-005 added the visual data to the comparison.

| Where | Added or decided | Why |
|---|---|---|
| compare/visual | Builds the regions that differ page by page, with box, share of the page and alignment | AC-CMP-18, AC-CMP-19, AC-CMP-20 |
| services/document-comparison | Reads the page sizes and keeps the visual data with the comparison | AC-CMP-18, AC-CMP-21 |

### 6.6.1 Release R65, Sprint S150; 14 Dec 2026

Story US-CMP01-006 added the security pack; no change to the product code.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/cmp | The security pack of the epic | AC-SEC-CMP-01, AC-SEC-CMP-02, AC-SEC-CMP-03, AC-SEC-CMP-04 |
