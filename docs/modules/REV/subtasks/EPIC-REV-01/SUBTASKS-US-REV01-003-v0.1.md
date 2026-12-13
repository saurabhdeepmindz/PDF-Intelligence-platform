# Sub-tasks - US-REV01-003 Add, remove, reorder, merge, split nodes: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-REV01-003 - Add, remove, reorder, merge, split nodes: server rules (Backend) |
| Epic | EPIC-REV-01 Human review and editing (APIs) |
| Built from | Story set v0.1, LLD EPIC-REV-01 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-REV01-003-BE-01, ST-REV01-003-BE-02, ST-REV01-003-BE-03, ST-REV01-003-BE-04) |
| Contracts | owns API-REV-04; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-REV-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| REV01-003-A01 | AC-REV-11: Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller ... | TC-REV01-003-J01 | TC-REV01-003-P01 | ST-REV01-003-BE-02 |
| REV01-003-A02 | AC-REV-12: Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller ... | TC-REV01-003-J02 | TC-REV01-003-P02 | ST-REV01-003-BE-02 |
| REV01-003-A03 | AC-REV-13: Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller ... | TC-REV01-003-J03 | TC-REV01-003-P03 | ST-REV01-003-BE-02 |
| REV01-003-A04 | AC-REV-14: Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller ... | TC-REV01-003-J04 | TC-REV01-003-P04 | ST-REV01-003-BE-02 |
| REV01-003-A05 | AC-REV-15: Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller ... | TC-REV01-003-J05 | TC-REV01-003-P05 | ST-REV01-003-BE-02 |
| REV01-003-A06 | AC-SEC-REV-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-REV01-003-S01 (security suite) | - | ST-REV01-003-BE-02 |
| REV01-003-A07 | AC-SEC-REV-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-REV01-003-S02 (security suite) | - | ST-REV01-003-BE-02 |
| REV01-003-A08 | AC-SEC-REV-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-REV01-003-S03 (security suite) | - | ST-REV01-003-BE-02 |
| REV01-003-A09 | AC-SEC-REV-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-003-S04 (security suite) | - | ST-REV01-003-BE-02 |

Contract tests: TC-REV01-003-C04 (API-REV-04, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-REV01-003-BE-01, ST-REV01-003-BE-02, ST-REV01-003-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-REV01-003-BE-01, ST-REV01-003-BE-02, ST-REV01-003-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-REV01-003-BE-01, ST-REV01-003-BE-02, ST-REV01-003-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-REV01-003-BE-04 | own unit tests of the class | `AddRemoveReorderMergeSplitNodesDto`: one request and one response shape per contract |
| 2 | ST-REV01-003-BE-03 | own unit tests of the class | `AddRemoveReorderMergeSplitNodesRepository`: find(), list(), save(), remove() (the only ... |
| 3 | ST-REV01-003-BE-02 | TC-REV01-003-J01, TC-REV01-003-J02, TC-REV01-003-J03, TC-REV01-003-J04 | `AddRemoveReorderMergeSplitNodesService`: applyNodeOperation() |
| 4 | ST-REV01-003-BE-01 | own unit tests of the class | `AddRemoveReorderMergeSplitNodesController`: applyNodeOperation() |

The last card, ST-REV01-003-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-REV01-003-BE-04 - AddRemoveReorderMergeSplitNodesDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/review/add-remove-reorder-merge-split-nodes.dto.ts |
| Classes and methods | `AddRemoveReorderMergeSplitNodesDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-REV-01/pseudo-code/backend/apps/platform-api/src/dtos/review/add-remove-reorder-merge-split-nodes.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-REV01-003 and the contracts |

### ST-REV01-003-BE-03 - AddRemoveReorderMergeSplitNodesRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/contract.ts, database.ts, index.ts |
| Classes and methods | `AddRemoveReorderMergeSplitNodesRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-REV-01/pseudo-code/backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-REV01-003 and the contracts |

### ST-REV01-003-BE-02 - AddRemoveReorderMergeSplitNodesService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts |
| Classes and methods | `AddRemoveReorderMergeSplitNodesService`: applyNodeOperation() |
| What to do | Write the use cases: applyNodeOperation: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-REV-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-REV01-001-BE-01 of US-REV01-001; this card shows or applies it for this story); A03 · AC-SEC-REV-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-REV01-001-BE-02 of US-REV01-001; this card shows or applies it for this story); A04 · AC-SEC-REV-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-REV01-001-BE-02 of US-REV01-001; this card shows or applies it for this story); A09 · AC-SEC-REV-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-REV01-001-BE-02 of US-REV01-001; this card shows or applies it for this story) |
| Depends on | ST-REV01-003-BE-03, ST-REV01-003-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-REV01-003-J01/TC-REV01-003-P01, TC-REV01-003-J02/TC-REV01-003-P02, TC-REV01-003-J03/TC-REV01-003-P03, TC-REV01-003-J04/TC-REV01-003-P04, TC-REV01-003-J05/TC-REV01-003-P05, TC-REV01-003-S01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-REV-01/pseudo-code/backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-REV01-003-J01/TC-REV01-003-P01, TC-REV01-003-J02/TC-REV01-003-P02, TC-REV01-003-J03/TC-REV01-003-P03, TC-REV01-003-J04/TC-REV01-003-P04, TC-REV01-003-J05/TC-REV01-003-P05, TC-REV01-003-S01 pass; the class is under its size limits; the trace tags name story US-REV01-003 and the contracts; the security test TC-REV01-003-S01 of AC-SEC-REV-01 passes and `@owasp A01 AC-SEC-REV-01` is in the class block of the pseudo-code; the security test TC-REV01-003-S02 of AC-SEC-REV-02 passes and `@owasp A03 AC-SEC-REV-02` is in the class block of the pseudo-code; the security test TC-REV01-003-S03 of AC-SEC-REV-03 passes and `@owasp A04 AC-SEC-REV-03` is in the class block of the pseudo-code; the security test TC-REV01-003-S04 of AC-SEC-REV-04 passes and `@owasp A09 AC-SEC-REV-04` is in the class block of the pseudo-code |

### ST-REV01-003-BE-01 - AddRemoveReorderMergeSplitNodesController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/review/add-remove-reorder-merge-split-nodes.controller.ts |
| Classes and methods | `AddRemoveReorderMergeSplitNodesController`: applyNodeOperation() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| Depends on | ST-REV01-003-BE-02, AccessGuard.canActivate, RequestValidator.validate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-REV-01/pseudo-code/backend/apps/platform-api/src/controllers/review/add-remove-reorder-merge-split-nodes.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-REV01-003 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-REV-11 | TC-REV01-003-J01, TC-REV01-003-P01 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-REV-12 | TC-REV01-003-J02, TC-REV01-003-P02 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-REV-13 | TC-REV01-003-J03, TC-REV01-003-P03 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-REV-14 | TC-REV01-003-J04, TC-REV01-003-P04 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-REV-15 | TC-REV01-003-J05, TC-REV01-003-P05 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-SEC-REV-01 | TC-REV01-003-S01 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-SEC-REV-02 | TC-REV01-003-S02 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-SEC-REV-03 | TC-REV01-003-S03 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |
| AC-SEC-REV-04 | TC-REV01-003-S04 | ST-REV01-003-BE-02 | backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | LLD EPIC-REV-01 section 6.3 |

## 7. Rules for the developer

1. Start from the copied pseudo-code when it exists; until then start from the LLD file table.
2. Write the test first, from the criterion; watch it fail; then write the code.
3. When the code differs from the LLD, update the LLD in the same piece of work and raise its version.
4. Status values of a class: `pseudo`, `elaborated`, `built`. A class that carries a security control is not `built` until its security test passes.
5. No secrets, keys, passwords or personal data in logs, tests or screenshots; use the synthetic test data of the project.
6. Keep to the class limits (250 lines a class, 30 lines a method) and call shared classes through their library door.

## 8. Open points

| Where | Point | Suggested answer | Decision made |
|---|---|---|---|
| Test-pack card | The LLD reserves no separate test-pack sub-task for this story. Suggested: the last card above closes the tests; add a `-TS` card in LLD v0.2 if the team prefers a separate one. | {blue}Last card closes the tests{/blue} | Open |
| Pseudo-code | Resolved 11 Dec 2026: the pseudo-code is written (LLD Pass 2); cards name their files. | Bodies are TODO steps; `/prd` elaborates them | Closed |

## 9. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the story, the LLD slice and the control table; for review |