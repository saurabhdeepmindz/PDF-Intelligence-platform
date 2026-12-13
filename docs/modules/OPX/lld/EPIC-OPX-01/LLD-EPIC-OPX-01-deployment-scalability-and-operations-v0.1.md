# LLD - EPIC-OPX-01 Deployment, scalability and operations

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-OPX-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-OPX-01 Deployment, scalability and operations |
| Module | M026 Deployment, Scalability & Operations |
| Stories | 8 (0 Frontend, 7 Backend, 1 Integration) |
| Contracts owned | 2 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 19 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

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
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/.../` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/...`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract.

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
| US-OPX01-001 | No table of its own; reads the records of the modules it works on | none | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-002 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-003 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-004 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-005 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-006 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-007 | No table of its own; reads the records of the modules it works on | No table of its own; reads the records of the modules it works on | Every row carries the tenant identifier; changes in one transaction |
| US-OPX01-008 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-OPX01-001 - Cloud deployment: server rules (Backend)

Contracts: owns API-SYS-01, API-SYS-02; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/cloud-deployment.controller.ts | `CloudDeploymentController`: getLiveness(), getReadiness() | US-OPX01-001 | API-SYS-01, API-SYS-02 | ST-OPX01-001-BE-01 |
| backend/libs/tenancy/src/services/cloud-deployment.service.ts | `CloudDeploymentService`: getLiveness(), getReadiness() | US-OPX01-001 | API-SYS-01, API-SYS-02 | ST-OPX01-001-BE-02 |
| backend/libs/tenancy/src/repositories/cloud-deployment/contract.ts, database.ts, index.ts | `CloudDeploymentRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) | US-OPX01-001 | - | ST-OPX01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/cloud-deployment.dto.ts | `CloudDeploymentDto`: one request and one response shape per contract | US-OPX01-001 | API-SYS-01, API-SYS-02 | ST-OPX01-001-BE-04 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| CloudDeploymentService.getLiveness | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, CloudDeploymentRepository.list |
| CloudDeploymentService.getReadiness | Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result | AccessGuard.canActivate, RequestValidator.validate, CloudDeploymentRepository.list |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as CloudDeploymentController
  participant G as AccessGuard
  participant S as CloudDeploymentService
  participant R as CloudDeploymentRepository
  participant A as AuditWriter
  C->>K: GET /health/live
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: getLiveness
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-OPX01-002 - On-premise deployment: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/on-premise-deployment.rules.ts | `OnPremiseDeploymentRules`: one method per requirement of the story (see the steps table) | US-OPX01-002 | - | ST-OPX01-002-BE-01 |
| backend/libs/tenancy/src/policies/on-premise-deployment.policy.ts | `OnPremiseDeploymentPolicy`: the decision of each rule, no I/O | US-OPX01-002 | - | ST-OPX01-002-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OnPremiseDeploymentRules.checkFR192_1 | Apply requirement FR-192.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremiseDeploymentRules.checkFR192_2 | Apply requirement FR-192.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremiseDeploymentRules.checkFR192_3 | Apply requirement FR-192.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| OnPremiseDeploymentRules.checkFR192_4 | Apply requirement FR-192.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as OnPremiseDeploymentRules
  participant P as OnPremiseDeploymentPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-OPX01-003 - Air-gapped mode: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/air-gapped-mode.rules.ts | `AirGappedModeRules`: one method per requirement of the story (see the steps table) | US-OPX01-003 | - | ST-OPX01-003-BE-01 |
| backend/libs/tenancy/src/policies/air-gapped-mode.policy.ts | `AirGappedModePolicy`: the decision of each rule, no I/O | US-OPX01-003 | - | ST-OPX01-003-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| AirGappedModeRules.checkFR193_1 | Apply requirement FR-193.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AirGappedModeRules.checkFR193_2 | Apply requirement FR-193.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AirGappedModeRules.checkFR193_3 | Apply requirement FR-193.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| AirGappedModeRules.checkFR193_4 | Apply requirement FR-193.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as AirGappedModeRules
  participant P as AirGappedModePolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.4 US-OPX01-004 - Horizontal scalability: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/horizontal-scalability.rules.ts | `HorizontalScalabilityRules`: one method per requirement of the story (see the steps table) | US-OPX01-004 | - | ST-OPX01-004-BE-01 |
| backend/libs/tenancy/src/policies/horizontal-scalability.policy.ts | `HorizontalScalabilityPolicy`: the decision of each rule, no I/O | US-OPX01-004 | - | ST-OPX01-004-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HorizontalScalabilityRules.checkFR194_1 | Apply requirement FR-194.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HorizontalScalabilityRules.checkFR194_2 | Apply requirement FR-194.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HorizontalScalabilityRules.checkFR194_3 | Apply requirement FR-194.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HorizontalScalabilityRules.checkFR194_4 | Apply requirement FR-194.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HorizontalScalabilityRules
  participant P as HorizontalScalabilityPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.5 US-OPX01-005 - High availability & disaster recovery: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/high-availability-disaster-recovery.rules.ts | `HighAvailabilityDisasterRecoveryRules`: one method per requirement of the story (see the steps table) | US-OPX01-005 | - | ST-OPX01-005-BE-01 |
| backend/libs/tenancy/src/policies/high-availability-disaster-recovery.policy.ts | `HighAvailabilityDisasterRecoveryPolicy`: the decision of each rule, no I/O | US-OPX01-005 | - | ST-OPX01-005-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| HighAvailabilityDisasterRecoveryRules.checkFR195_1 | Apply requirement FR-195.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighAvailabilityDisasterRecoveryRules.checkFR195_2 | Apply requirement FR-195.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighAvailabilityDisasterRecoveryRules.checkFR195_3 | Apply requirement FR-195.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| HighAvailabilityDisasterRecoveryRules.checkFR195_4 | Apply requirement FR-195.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as HighAvailabilityDisasterRecoveryRules
  participant P as HighAvailabilityDisasterRecoveryPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-OPX01-006 - Zero-downtime upgrades: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/zero-downtime-upgrades.rules.ts | `ZeroDowntimeUpgradesRules`: one method per requirement of the story (see the steps table) | US-OPX01-006 | - | ST-OPX01-006-BE-01 |
| backend/libs/tenancy/src/policies/zero-downtime-upgrades.policy.ts | `ZeroDowntimeUpgradesPolicy`: the decision of each rule, no I/O | US-OPX01-006 | - | ST-OPX01-006-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ZeroDowntimeUpgradesRules.checkFR196_1 | Apply requirement FR-196.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ZeroDowntimeUpgradesRules.checkFR196_2 | Apply requirement FR-196.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ZeroDowntimeUpgradesRules.checkFR196_3 | Apply requirement FR-196.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ZeroDowntimeUpgradesRules.checkFR196_4 | Apply requirement FR-196.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ZeroDowntimeUpgradesRules
  participant P as ZeroDowntimeUpgradesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.7 US-OPX01-007 - Configurable sizing profiles: platform rules (Backend)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/tenancy/src/services/configurable-sizing-profiles.rules.ts | `ConfigurableSizingProfilesRules`: one method per requirement of the story (see the steps table) | US-OPX01-007 | - | ST-OPX01-007-BE-01 |
| backend/libs/tenancy/src/policies/configurable-sizing-profiles.policy.ts | `ConfigurableSizingProfilesPolicy`: the decision of each rule, no I/O | US-OPX01-007 | - | ST-OPX01-007-BE-02 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ConfigurableSizingProfilesRules.checkFR197_1 | Apply requirement FR-197.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurableSizingProfilesRules.checkFR197_2 | Apply requirement FR-197.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurableSizingProfilesRules.checkFR197_3 | Apply requirement FR-197.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ConfigurableSizingProfilesRules.checkFR197_4 | Apply requirement FR-197.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ConfigurableSizingProfilesRules
  participant P as ConfigurableSizingProfilesPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.8 US-OPX01-008 - Check access, input limits and audit of deployment, scalability and operations end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/opx/test_security.py | `OPXSecurityPack`: runs the security cases against every operation of the epic | US-OPX01-008 | all of the epic | ST-OPX01-008-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OPXSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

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
| API-SYS-01 | getLiveness | GET /health/live | US-OPX01-001 | consuming applications and SDK |
| API-SYS-02 | getReadiness | GET /health/ready | US-OPX01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-OPX01-001 · API-SYS-01, API-SYS-02 | AccessGuard.canActivate | ST-OPX01-001-BE-01 | AC-SEC-OPX-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-OPX01-001 · API-SYS-01, API-SYS-02 | RequestValidator.validate | ST-OPX01-001-BE-02 | AC-SEC-OPX-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-OPX01-001 · API-SYS-01, API-SYS-02 | RateLimiter.check | ST-OPX01-001-BE-02 | AC-SEC-OPX-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-OPX01-001 · API-SYS-01, API-SYS-02 | AuditWriter.write | ST-OPX01-001-BE-02 | AC-SEC-OPX-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Hosting (cloud, private cloud, on-premise, air-gapped) | EXTERNAL-CONFIRMED | - | Four hosting forms; target not yet chosen (HLD section 7) | Real service or the test-data scripts | Customer chooses the hosting form |
| Platform services that are installed | INTERNAL-CONFIRMED | EPIC-ADM-01 | Health and status reads | Built before this epic in the build order | Administration consoles epic merged |
| Database, search, broker and storage services | EXTERNAL-CONFIRMED | - | PostgreSQL, OpenSearch, Redis and S3-compatible storage | Real service or the test-data scripts | Sizing profiles agreed |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-OPX01-001 - Cloud deployment: server rules | Owns the contracts the screens use |
| 2 | US-OPX01-002 - On-premise deployment: platform rules | Platform rules, no route of its own |
| 3 | US-OPX01-003 - Air-gapped mode: platform rules | Platform rules, no route of its own |
| 4 | US-OPX01-004 - Horizontal scalability: platform rules | Platform rules, no route of its own |
| 5 | US-OPX01-005 - High availability & disaster recovery: platform rules | Platform rules, no route of its own |
| 6 | US-OPX01-006 - Zero-downtime upgrades: platform rules | Platform rules, no route of its own |
| 7 | US-OPX01-007 - Configurable sizing profiles: platform rules | Platform rules, no route of its own |
| 8 | US-OPX01-008 - Check access, input limits and audit of deployment, scalability and operations end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 28 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 28 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 2 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 8 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W32 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W32 | Assumed - confirm: installation and update are done by the solution provider's operator or the customer's team; the customer has not yet said which for each site. | Customer (KCHSL) |
| W32 | Assumed - confirm: the length of the compatibility period for the previous version is an agreed value. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |