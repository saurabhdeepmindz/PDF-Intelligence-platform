# LLD - EPIC-VAL-01 Validation, preflight and security scanning

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-VAL-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-VAL-01 Validation, preflight and security scanning |
| Module | M002 Validation, Preflight & Security Scanning |
| Stories | 8 (0 Frontend, 7 Backend, 1 Integration) |
| Contracts owned | 0 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 22 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| Python library `ai/libs/validation` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/validation` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/pdf_operations` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/queues` | Domain | Exists from the scaffold: extend | works through platform_client only |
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
| US-VAL01-001 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-002 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-003 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-004 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-VAL01-008 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-VAL01-001 - File type & signature validation: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/file-type-signature-validation.rules.ts | `FileTypeSignatureValidationRules`: one method per requirement of the story (see the steps table) | US-VAL01-001 | - | ST-VAL01-001-BE-01 |
| backend/libs/tenancy/src/policies/file-type-signature-validation.policy.ts | `FileTypeSignatureValidationPolicy`: the decision of each rule, no I/O | US-VAL01-001 | - | ST-VAL01-001-BE-02 |
| {blue}ai/libs/validation/file_type_signature_validation_step.py{/blue} | {blue}`FileTypeSignatureValidationStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-001 | - | ST-VAL01-001-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| FileTypeSignatureValidationRules.checkFR010_1 | Apply requirement FR-010.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FileTypeSignatureValidationRules.checkFR010_2 | Apply requirement FR-010.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FileTypeSignatureValidationRules.checkFR010_3 | Apply requirement FR-010.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| FileTypeSignatureValidationRules.checkFR010_4 | Apply requirement FR-010.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as FileTypeSignatureValidationRules
  participant P as FileTypeSignatureValidationPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.2 US-VAL01-002 - Size & page-count limits: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/size-page-count-limits.rules.ts | `SizePageCountLimitsRules`: one method per requirement of the story (see the steps table) | US-VAL01-002 | - | ST-VAL01-002-BE-01 |
| backend/libs/tenancy/src/policies/size-page-count-limits.policy.ts | `SizePageCountLimitsPolicy`: the decision of each rule, no I/O | US-VAL01-002 | - | ST-VAL01-002-BE-02 |
| {blue}ai/libs/validation/size_page_count_limits_step.py{/blue} | {blue}`SizePageCountLimitsStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-002 | - | ST-VAL01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| SizePageCountLimitsRules.checkFR011_1 | Apply requirement FR-011.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SizePageCountLimitsRules.checkFR011_2 | Apply requirement FR-011.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SizePageCountLimitsRules.checkFR011_3 | Apply requirement FR-011.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| SizePageCountLimitsRules.checkFR011_4 | Apply requirement FR-011.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as SizePageCountLimitsRules
  participant P as SizePageCountLimitsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-VAL01-003 - Corruption detection & repair: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/corruption-detection-repair.rules.ts | `CorruptionDetectionRepairRules`: one method per requirement of the story (see the steps table) | US-VAL01-003 | - | ST-VAL01-003-BE-01 |
| backend/libs/tenancy/src/policies/corruption-detection-repair.policy.ts | `CorruptionDetectionRepairPolicy`: the decision of each rule, no I/O | US-VAL01-003 | - | ST-VAL01-003-BE-02 |
| {blue}ai/libs/pdf_operations/corruption_detection_repair_step.py{/blue} | {blue}`CorruptionDetectionRepairStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-003 | - | ST-VAL01-003-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CorruptionDetectionRepairRules.checkFR012_1 | Apply requirement FR-012.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CorruptionDetectionRepairRules.checkFR012_2 | Apply requirement FR-012.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CorruptionDetectionRepairRules.checkFR012_3 | Apply requirement FR-012.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CorruptionDetectionRepairRules.checkFR012_4 | Apply requirement FR-012.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| CorruptionDetectionRepairRules.checkFR012_5 | Apply requirement FR-012.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as CorruptionDetectionRepairRules
  participant P as CorruptionDetectionRepairPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-VAL01-004 - Encrypted / password-protected handling: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/encrypted-password-protected-handling.rules.ts | `EncryptedPasswordProtectedHandlingRules`: one method per requirement of the story (see the steps table) | US-VAL01-004 | - | ST-VAL01-004-BE-01 |
| backend/libs/tenancy/src/policies/encrypted-password-protected-handling.policy.ts | `EncryptedPasswordProtectedHandlingPolicy`: the decision of each rule, no I/O | US-VAL01-004 | - | ST-VAL01-004-BE-02 |
| {blue}ai/libs/queues/encrypted_password_protected_handling_step.py{/blue} | {blue}`EncryptedPasswordProtectedHandlingStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-004 | - | ST-VAL01-004-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| EncryptedPasswordProtectedHandlingRules.checkFR013_1 | Apply requirement FR-013.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptedPasswordProtectedHandlingRules.checkFR013_2 | Apply requirement FR-013.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptedPasswordProtectedHandlingRules.checkFR013_3 | Apply requirement FR-013.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| EncryptedPasswordProtectedHandlingRules.checkFR013_4 | Apply requirement FR-013.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as EncryptedPasswordProtectedHandlingRules
  participant P as EncryptedPasswordProtectedHandlingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-VAL01-005 - Malware & active-content scan: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/malware-active-content-scan.rules.ts | `MalwareActiveContentScanRules`: one method per requirement of the story (see the steps table) | US-VAL01-005 | - | ST-VAL01-005-BE-01 |
| backend/libs/tenancy/src/policies/malware-active-content-scan.policy.ts | `MalwareActiveContentScanPolicy`: the decision of each rule, no I/O | US-VAL01-005 | - | ST-VAL01-005-BE-02 |
| {blue}ai/libs/validation/malware_active_content_scan_step.py{/blue} | {blue}`MalwareActiveContentScanStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-005 | - | ST-VAL01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| MalwareActiveContentScanRules.checkFR014_1 | Apply requirement FR-014.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MalwareActiveContentScanRules.checkFR014_2 | Apply requirement FR-014.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MalwareActiveContentScanRules.checkFR014_3 | Apply requirement FR-014.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MalwareActiveContentScanRules.checkFR014_4 | Apply requirement FR-014.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| MalwareActiveContentScanRules.checkFR014_5 | Apply requirement FR-014.5 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as MalwareActiveContentScanRules
  participant P as MalwareActiveContentScanPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-VAL01-006 - Document profiling: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/document-profiling.rules.ts | `DocumentProfilingRules`: one method per requirement of the story (see the steps table) | US-VAL01-006 | - | ST-VAL01-006-BE-01 |
| backend/libs/tenancy/src/policies/document-profiling.policy.ts | `DocumentProfilingPolicy`: the decision of each rule, no I/O | US-VAL01-006 | - | ST-VAL01-006-BE-02 |
| {blue}ai/libs/validation/document_profiling_step.py{/blue} | {blue}`DocumentProfilingStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-006 | - | ST-VAL01-006-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| DocumentProfilingRules.checkFR015_1 | Apply requirement FR-015.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentProfilingRules.checkFR015_2 | Apply requirement FR-015.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentProfilingRules.checkFR015_3 | Apply requirement FR-015.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| DocumentProfilingRules.checkFR015_4 | Apply requirement FR-015.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as DocumentProfilingRules
  participant P as DocumentProfilingPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-VAL01-007 - PDF standards conformance check: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/pdf-standards-conformance-check.rules.ts | `PDFStandardsConformanceCheckRules`: one method per requirement of the story (see the steps table) | US-VAL01-007 | - | ST-VAL01-007-BE-01 |
| backend/libs/tenancy/src/policies/pdf-standards-conformance-check.policy.ts | `PDFStandardsConformanceCheckPolicy`: the decision of each rule, no I/O | US-VAL01-007 | - | ST-VAL01-007-BE-02 |
| {blue}ai/libs/pdf_operations/pdf_standards_conformance_check_step.py{/blue} | {blue}`PDFStandardsConformanceCheckStep`: run() (works through platform_client; never touches the database){/blue} | US-VAL01-007 | - | ST-VAL01-007-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PDFStandardsConformanceCheckRules.checkFR016_1 | Apply requirement FR-016.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFStandardsConformanceCheckRules.checkFR016_2 | Apply requirement FR-016.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFStandardsConformanceCheckRules.checkFR016_3 | Apply requirement FR-016.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFStandardsConformanceCheckRules.checkFR016_4 | Apply requirement FR-016.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PDFStandardsConformanceCheckRules
  participant P as PDFStandardsConformanceCheckPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-VAL01-008 - Check access, input limits and audit of validation, preflight and security scanning end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/val/test_security.py | `VALSecurityPack`: runs the security cases against every operation of the epic | US-VAL01-008 | all of the epic | ST-VAL01-008-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| VALSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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

This epic owns no contract of the draft API: its stories are platform rules or shared components.

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-VAL01-008 | AccessGuard.canActivate | ST-VAL01-008-IN-01 | AC-SEC-VAL-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-VAL01-008 | RequestValidator.validate | ST-VAL01-008-IN-01 | AC-SEC-VAL-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-VAL01-008 | RateLimiter.check | ST-VAL01-008-IN-01 | AC-SEC-VAL-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-VAL01-008 | AuditWriter.write | ST-VAL01-008-IN-01 | AC-SEC-VAL-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |
| Malware scanning service (INT-13) | EXTERNAL-CONFIRMED | - | Scanner port; product open | Real service or the test-data scripts | Customer names the scanner |

**What other epics need from this one**

| Epic | Their dependency | Interface they expect |
|---|---|---|
| EPIC-DOC-01 | Ingestion and validation (INTERNAL-TBD-Future) | createDocument (API-DOC-01) |
| EPIC-ING-01 | Validation and scanning (INTERNAL-TBD-Future) | Check step before processing |
| EPIC-OCR-01 | Validation and extraction (INTERNAL-TBD-Future) | Step contract in the pipeline library |

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-VAL01-001 - File type & signature validation: platform rules | Platform rules, no route of its own |
| 2 | US-VAL01-002 - Size & page-count limits: platform rules | Platform rules, no route of its own |
| 3 | US-VAL01-003 - Corruption detection & repair: platform rules | Platform rules, no route of its own |
| 4 | US-VAL01-004 - Encrypted / password-protected handling: platform rules | Platform rules, no route of its own |
| 5 | US-VAL01-005 - Malware & active-content scan: platform rules | Platform rules, no route of its own |
| 6 | US-VAL01-006 - Document profiling: platform rules | Platform rules, no route of its own |
| 7 | US-VAL01-007 - PDF standards conformance check: platform rules | Platform rules, no route of its own |
| 8 | US-VAL01-008 - Check access, input limits and audit of validation, preflight and security scanning end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 30 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 30 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 0 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 4 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W3 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W3 | Assumed - confirm: default size and page limits are agreed with the customer before go-live. | Customer (KCHSL) |
| W3 | Assumed - confirm: who may release a quarantined document. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 13.1 Release R32, Sprint S62; 14 Dec 2026

Stories US-VAL01-001 and US-VAL01-002 added rules and a light PDF scan, run in the shared intake.

| Where | Added or decided | Why |
|---|---|---|
| validation/preflight-rules | Signature, size and page-count checks with limit, found and allowed | AC-VAL-01, AC-VAL-02, AC-VAL-05, AC-VAL-07 |
| validation/pdf-scan | PDF version and page estimate | AC-VAL-05 |
| Tenant setting max_pages | Page limit per tenant, default 2000 | AC-VAL-06, AC-VAL-08 |
| DocumentIntake | Runs the checks, records the outcome in the audit trail | AC-VAL-03 |
| Not built here | Python step classes, parser-based page count | Later |

### 13.2 Release R33, Sprint S63; 14 Dec 2026

Story US-VAL01-003 added damage rules, a repaired copy and two columns.

| Where | Added or decided | Why |
|---|---|---|
| validation/corruption-rules | Detect a cut file or wrong pointer, repair both, say what was not recovered | AC-VAL-09, AC-VAL-10, AC-VAL-11, AC-VAL-12 |
| Columns documents.repaired_storage_key and repair_note | The repaired copy beside the unchanged original and the note | AC-VAL-12, AC-VAL-13 |
| DocumentIntake | Keeps both files, writes the note into the first history entry, refuses what cannot be repaired | AC-VAL-10, AC-VAL-11, AC-VAL-12 |
| Not built here | Parser-based repair, Python step class | Later |

### 13.3 Release R33, Sprint S64; 14 Dec 2026

Story US-VAL01-004 added detection, an opener port and the password field.

| Where | Added or decided | Why |
|---|---|---|
| validation/pdf-scan isEncrypted | Detects the encryption entry | AC-VAL-14 |
| PdfOpenerPort | Opens a protected file with a password; real opener later, stand-in in tests | AC-VAL-15, AC-VAL-16 |
| DocumentIntake | Opens, keeps both copies, writes the note, refuses with a plain reason | AC-VAL-15, AC-VAL-16, AC-VAL-17 |
| Field password | Optional, 1 to 128 characters, never stored or logged | AC-VAL-17 |
| Not built here | Real decryption, Python step class | Later |

### 13.4 Release R34, Sprint S65; 14 Dec 2026

Story US-VAL01-005 added the active content scan, a scanner port, the Quarantined status and a migration.

| Where | Added or decided | Why |
|---|---|---|
| validation/active-content-rules | Find scripts, launch actions, embedded files, rich media; write the reasons | AC-VAL-18, AC-VAL-19 |
| MalwareScannerPort | Replaceable scanning engine | AC-VAL-18, AC-VAL-21 |
| Status Quarantined | Kept, not processed, reasons as status reason | AC-VAL-19, AC-VAL-20 |
| DocumentIntake | Saves as Quarantined, starts no job, writes document.quarantined | AC-VAL-19, AC-VAL-22 |
| Not built here | Release route, real engine, Python step class | Later |

### 13.5 Release R34, Sprint S66; 14 Dec 2026

Story US-VAL01-006 added profiling rules, three columns and the class on two existing routes.

| Where | Added or decided | Why |
|---|---|---|
| validation/profiling-rules | Page and file classes, extraction path | AC-VAL-23, AC-VAL-24, AC-VAL-25 |
| Columns classification, classification_source, page_classes | The class, how decided, per-page classes of a mixed file | AC-VAL-23, AC-VAL-25 |
| DocumentIntake | Classifies at intake and stores the class | AC-VAL-23 |
| Status and metadata routes | Show the class; override with classification | AC-VAL-26 |
| Not built here | Parser-based classification, Python step class | Later |

### 13.6 Release R35, Sprint S67; 14 Dec 2026

Story US-VAL01-007 added a list of standards, a stored report and two tenant settings.

| Where | Added or decided | Why |
|---|---|---|
| validation/conformance-rules | Standards as a list of named rules; report with pages; summary | AC-VAL-27, AC-VAL-28, AC-VAL-29 |
| Settings conformance_standards and conformance_block | Which standards, and whether a failure blocks | AC-VAL-29, AC-VAL-30 |
| Column documents.conformance | The stored report | AC-VAL-27, AC-VAL-28 |
| DocumentIntake and status route | Run, store, block when asked, show | AC-VAL-27, AC-VAL-30 |
| Not built here | Full validator, Python step class | Later |

### 13.8 Release R35, Sprint S68; 14 Dec 2026

Story US-VAL01-008 (security pack) added a test pack only; no product code changed.

| Where | Added or decided | Why |
|---|---|---|
| Security pack | Abuse cases on every operation of the epic | AC-SEC-VAL-01, AC-SEC-VAL-02, AC-SEC-VAL-03, AC-SEC-VAL-04 |
| Not built here | 429 rate limiting, environment controls, real scanner and parser | Later |
