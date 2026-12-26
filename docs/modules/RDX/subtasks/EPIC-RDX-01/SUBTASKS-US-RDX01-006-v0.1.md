# Sub-tasks - US-RDX01-006 Consent & data-protection controls: platform rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-RDX01-006 - Consent & data-protection controls: platform rules (Backend) |
| Epic | EPIC-RDX-01 Redaction, signatures and compliance |
| Built from | Story set v0.1, LLD EPIC-RDX-01 v0.1 section 6.6, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-RDX01-006-BE-01, ST-RDX01-006-BE-02, ST-RDX01-006-BE-03, ST-RDX01-006-BE-04, ST-RDX01-006-BE-05) |
| Contracts | owns API-DOC-53, API-DOC-54, API-DOC-55; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-RDX-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| RDX01-006-A01 | AC-RDX-24: Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses ... | TC-RDX01-006-J01 | TC-RDX01-006-P01 | ST-RDX01-006-BE-01 |
| RDX01-006-A02 | AC-RDX-25: Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses ... | TC-RDX01-006-J02 | TC-RDX01-006-P02 | ST-RDX01-006-BE-01 |
| RDX01-006-A03 | AC-RDX-26: Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses ... | TC-RDX01-006-J03 | TC-RDX01-006-P03 | ST-RDX01-006-BE-01 |
| RDX01-006-A04 | AC-RDX-27: Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses ... | TC-RDX01-006-J04 | TC-RDX01-006-P04 | ST-RDX01-006-BE-01 |
| RDX01-006-A05 | AC-RDX-28: Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses ... | TC-RDX01-006-J05 | TC-RDX01-006-P05 | ST-RDX01-006-BE-01 |

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-RDX01-006-BE-01, ST-RDX01-006-BE-02, ST-RDX01-006-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-RDX01-006-BE-01, ST-RDX01-006-BE-02, ST-RDX01-006-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-RDX01-006-BE-01, ST-RDX01-006-BE-02, ST-RDX01-006-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-RDX01-006-BE-04 | own unit tests of the class | `ConsentDataProtectionControlsDto`: one request and one response shape per contract |
| 2 | ST-RDX01-006-BE-03 | own unit tests of the class | `SubjectRequestsRepository`: save(), find(), list() |
| 3 | ST-RDX01-006-BE-02 | own unit tests of the class | `SubjectRequestModel`: the decision of each rule, no I/O |
| 4 | ST-RDX01-006-BE-01 | TC-RDX01-006-J01, TC-RDX01-006-J02, TC-RDX01-006-J03, TC-RDX01-006-J04 | `DataSubjectRequestsService`: create(), list(), read() and the controller |
| 5 | ST-RDX01-006-BE-05 | own unit tests of the class | `ConsentDataProtectionControlsStep`: run() (not built) |

The last card, ST-RDX01-006-BE-05, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-RDX01-006-BE-04 - ConsentDataProtectionControlsDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/redaction/consent-data-protection-controls.dto.ts |
| Classes and methods | `ConsentDataProtectionControlsDto`: toRequest() |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-RDX-01/pseudo-code/backend/apps/platform-api/src/dtos/redaction/consent-data-protection-controls.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-RDX01-006 and the contracts |

### ST-RDX01-006-BE-03 - SubjectRequestsRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/documents/src/repositories/data-subject-requests/contract.ts, database.ts, index.ts |
| Classes and methods | `SubjectRequestsRepository`: save(), find(), list() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. Every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/repositories/data-subject-requests/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-RDX01-006 and the contracts |

### ST-RDX01-006-BE-02 - SubjectRequestModel (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/documents/src/redaction/subject-request-model.ts |
| Classes and methods | `subjectRequest()`, `placesOf()`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/redaction/subject-request-model.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-RDX01-006 and the contracts |

### ST-RDX01-006-BE-01 - DataSubjectRequestsService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/documents/src/services/data-subject-requests.service.ts, backend/apps/platform-api/src/controllers/redaction/consent-data-protection-controls.controller.ts |
| Classes and methods | `DataSubjectRequestsService`: create(), list(), read(); `ConsentDataProtectionControlsController`: three thin routes |
| What to do | Write the use cases: Guard checks role and tenant; validate the request; look for the value in the documents of the tenant; write new versions for a correction or erasure; record the request (never the value); write the audit entry (numbers only). The controller adds the three thin routes. |
| Depends on | ST-RDX01-006-BE-02, ST-RDX01-006-BE-03, ST-RDX01-006-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-RDX01-006-J01/TC-RDX01-006-P01, TC-RDX01-006-J02/TC-RDX01-006-P02, TC-RDX01-006-J03/TC-RDX01-006-P03, TC-RDX01-006-J04/TC-RDX01-006-P04, TC-RDX01-006-J05/TC-RDX01-006-P05 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-RDX-01/pseudo-code/backend/libs/documents/src/services/data-subject-requests.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-RDX01-006-J01 and TC-RDX01-006-P01, TC-RDX01-006-J02 and TC-RDX01-006-P02, TC-RDX01-006-J03 and TC-RDX01-006-P03, TC-RDX01-006-J04 and TC-RDX01-006-P04, TC-RDX01-006-J05 and TC-RDX01-006-P05 pass; the class is under its size limits; the trace tags name story US-RDX01-006 and the contracts |

### ST-RDX01-006-BE-05 - ConsentDataProtectionControlsStep (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | {blue}ai/libs/model_gateway/consent_data_protection_controls_step.py{/blue} |
| Classes and methods | {blue}`ConsentDataProtectionControlsStep`: run() (not built: the request is carried out in the call){/blue} |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. Not built: the request is carried out in the call. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-RDX-01/pseudo-code/ai/libs/model_gateway/consent_data_protection_controls_step.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-RDX01-006 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-RDX-24 | TC-RDX01-006-J01, TC-RDX01-006-P01 | ST-RDX01-006-BE-01 | backend/libs/documents/src/services/data-subject-requests.service.ts | LLD EPIC-RDX-01 section 6.6 |
| AC-RDX-25 | TC-RDX01-006-J02, TC-RDX01-006-P02 | ST-RDX01-006-BE-01 | backend/libs/documents/src/services/data-subject-requests.service.ts | LLD EPIC-RDX-01 section 6.6 |
| AC-RDX-26 | TC-RDX01-006-J03, TC-RDX01-006-P03 | ST-RDX01-006-BE-01 | backend/libs/documents/src/services/data-subject-requests.service.ts | LLD EPIC-RDX-01 section 6.6 |
| AC-RDX-27 | TC-RDX01-006-J04, TC-RDX01-006-P04 | ST-RDX01-006-BE-01 | backend/libs/documents/src/services/data-subject-requests.service.ts | LLD EPIC-RDX-01 section 6.6 |
| AC-RDX-28 | TC-RDX01-006-J05, TC-RDX01-006-P05 | ST-RDX01-006-BE-01 | backend/libs/documents/src/services/data-subject-requests.service.ts | LLD EPIC-RDX-01 section 6.6 |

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