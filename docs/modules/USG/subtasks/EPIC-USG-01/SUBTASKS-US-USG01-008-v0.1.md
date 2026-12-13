# Sub-tasks - US-USG01-008 Licence management (on-premise): server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-USG01-008 - Licence management (on-premise): server rules (Backend) |
| Epic | EPIC-USG-01 Usage metering, plans, quotas and billing export |
| Built from | Story set v0.1, LLD EPIC-USG-01 v0.1 section 6.8, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-USG01-008-BE-01, ST-USG01-008-BE-02, ST-USG01-008-BE-03, ST-USG01-008-BE-04) |
| Contracts | owns API-USG-09, API-USG-10; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-USG-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| USG01-008-A01 | AC-USG-08: Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, ... | TC-USG01-008-J01 | TC-USG01-008-P01 | ST-USG01-008-BE-02 |
| USG01-008-A02 | AC-USG-09: Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, ... | TC-USG01-008-J02 | TC-USG01-008-P02 | ST-USG01-008-BE-02 |
| USG01-008-A03 | AC-USG-10: Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, ... | TC-USG01-008-J03 | TC-USG01-008-P03 | ST-USG01-008-BE-02 |
| USG01-008-A04 | AC-SEC-USG-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-USG01-008-S01 (security suite) | - | ST-USG01-008-BE-02 |
| USG01-008-A05 | AC-SEC-USG-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-USG01-008-S02 (security suite) | - | ST-USG01-008-BE-02 |
| USG01-008-A06 | AC-SEC-USG-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-USG01-008-S03 (security suite) | - | ST-USG01-008-BE-02 |
| USG01-008-A07 | AC-SEC-USG-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-USG01-008-S04 (security suite) | - | ST-USG01-008-BE-02 |

Contract tests: TC-USG01-008-C09 (API-USG-09, pytest), TC-USG01-008-C10 (API-USG-10, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-USG01-008-BE-01, ST-USG01-008-BE-02, ST-USG01-008-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-USG01-008-BE-01, ST-USG01-008-BE-02, ST-USG01-008-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-USG01-008-BE-01, ST-USG01-008-BE-02, ST-USG01-008-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-USG01-008-BE-04 | own unit tests of the class | `LicenceManagementOnPremiseDto`: one request and one response shape per contract |
| 2 | ST-USG01-008-BE-03 | own unit tests of the class | `LicenceManagementOnPremiseRepository`: find(), list(), save(), remove() (the only code ... |
| 3 | ST-USG01-008-BE-02 | TC-USG01-008-J01, TC-USG01-008-J02, TC-USG01-008-J03, TC-USG01-008-S01 | `LicenceManagementOnPremiseService`: listLicences(), activateLicence() |
| 4 | ST-USG01-008-BE-01 | own unit tests of the class | `LicenceManagementOnPremiseController`: listLicences(), activateLicence() |

The last card, ST-USG01-008-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-USG01-008-BE-04 - LicenceManagementOnPremiseDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts |
| Classes and methods | `LicenceManagementOnPremiseDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-008 and the contracts |

### ST-USG01-008-BE-03 - LicenceManagementOnPremiseRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/plans-usage/src/repositories/licence-management-on-premise/contract.ts, database.ts, index.ts |
| Classes and methods | `LicenceManagementOnPremiseRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/licence-management-on-premise/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-008 and the contracts |

### ST-USG01-008-BE-02 - LicenceManagementOnPremiseService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts |
| Classes and methods | `LicenceManagementOnPremiseService`: listLicences(), activateLicence() |
| What to do | Write the use cases: listLicences: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; activateLicence: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-USG-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-USG01-005-BE-01 of US-USG01-005; this card shows or applies it for this story); A03 · AC-SEC-USG-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-USG01-005-BE-02 of US-USG01-005; this card shows or applies it for this story); A04 · AC-SEC-USG-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-USG01-005-BE-02 of US-USG01-005; this card shows or applies it for this story); A09 · AC-SEC-USG-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-USG01-005-BE-02 of US-USG01-005; this card shows or applies it for this story) |
| Depends on | ST-USG01-008-BE-03, ST-USG01-008-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-USG01-008-J01/TC-USG01-008-P01, TC-USG01-008-J02/TC-USG01-008-P02, TC-USG01-008-J03/TC-USG01-008-P03, TC-USG01-008-S01, TC-USG01-008-S02, TC-USG01-008-S03 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-USG01-008-J01/TC-USG01-008-P01, TC-USG01-008-J02/TC-USG01-008-P02, TC-USG01-008-J03/TC-USG01-008-P03, TC-USG01-008-S01, TC-USG01-008-S02, TC-USG01-008-S03 pass; the class is under its size limits; the trace tags name story US-USG01-008 and the contracts; the security test TC-USG01-008-S01 of AC-SEC-USG-01 passes and `@owasp A01 AC-SEC-USG-01` is in the class block of the pseudo-code; the security test TC-USG01-008-S02 of AC-SEC-USG-02 passes and `@owasp A03 AC-SEC-USG-02` is in the class block of the pseudo-code; the security test TC-USG01-008-S03 of AC-SEC-USG-03 passes and `@owasp A04 AC-SEC-USG-03` is in the class block of the pseudo-code; the security test TC-USG01-008-S04 of AC-SEC-USG-04 passes and `@owasp A09 AC-SEC-USG-04` is in the class block of the pseudo-code |

### ST-USG01-008-BE-01 - LicenceManagementOnPremiseController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/plans-usage/licence-management-on-premise.controller.ts |
| Classes and methods | `LicenceManagementOnPremiseController`: listLicences(), activateLicence() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| Depends on | ST-USG01-008-BE-02, AccessGuard.canActivate, RequestValidator.validate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/controllers/plans-usage/licence-management-on-premise.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-008 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-USG-08 | TC-USG01-008-J01, TC-USG01-008-P01 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-USG-09 | TC-USG01-008-J02, TC-USG01-008-P02 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-USG-10 | TC-USG01-008-J03, TC-USG01-008-P03 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-SEC-USG-01 | TC-USG01-008-S01 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-SEC-USG-02 | TC-USG01-008-S02 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-SEC-USG-03 | TC-USG01-008-S03 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |
| AC-SEC-USG-04 | TC-USG01-008-S04 | ST-USG01-008-BE-02 | backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LLD EPIC-USG-01 section 6.8 |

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