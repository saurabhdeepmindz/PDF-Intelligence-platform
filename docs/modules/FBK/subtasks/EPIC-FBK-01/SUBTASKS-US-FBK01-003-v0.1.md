# Sub-tasks - US-FBK01-003 Feedback types: platform rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-FBK01-003 - Feedback types: platform rules (Backend) |
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Built from | Story set v0.1, LLD EPIC-FBK-01 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-FBK01-003-BE-01, ST-FBK01-003-BE-02, ST-FBK01-003-BE-03, ST-FBK01-003-BE-04) |
| Contracts | owns API-FBK-08, API-FBK-09, API-FBK-10; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-FBK-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| FBK01-003-A01 | AC-FBK-06: Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the platform will ... | TC-FBK01-003-J01 | TC-FBK01-003-P01 | ST-FBK01-003-BE-01 |
| FBK01-003-A02 | AC-FBK-07: Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the platform will ... | TC-FBK01-003-J02 | TC-FBK01-003-P02 | ST-FBK01-003-BE-01 |
| FBK01-003-A03 | AC-FBK-08: Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, a type that is no ... | TC-FBK01-003-J03 | TC-FBK01-003-P03 | ST-FBK01-003-BE-01 |
| FBK01-003-A04 | AC-FBK-09: Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the names of types ... | TC-FBK01-003-J04 | TC-FBK01-003-P04 | ST-FBK01-003-BE-01 |

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-FBK01-003-BE-01, ST-FBK01-003-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-FBK01-003-BE-01, ST-FBK01-003-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-FBK01-003-BE-01, ST-FBK01-003-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-FBK01-003-BE-04 | own unit tests of the class | `FeedbackTypesDto`: one answer shape per contract |
| 2 | ST-FBK01-003-BE-03 | own unit tests of the class | `FeedbackTypesRepository`: list(), find(), findByKey(), seed(), insert(), update() (the only code that touches PostgreSQL, rule B5) |
| 3 | ST-FBK01-003-BE-02 | own unit tests of the class | `typeRequest()`, `typeChange()`, `DEFAULT_TYPES`: the decision of each rule, no I/O |
| 4 | ST-FBK01-003-BE-01 | TC-FBK01-003-J01/TC-FBK01-003-P01, TC-FBK01-003-J02/TC-FBK01-003-P02, TC-FBK01-003-J03/TC-FBK01-003-P03, TC-FBK01-003-J04/TC-FBK01-003-P04 (written from the criterion before the code; supporting tests carry the same story ID) | `FeedbackTypesService`: create(), list(), update(), resolve(), defaultKey(); `FeedbackTypesController`: three thin routes |

The last card, ST-FBK01-003-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-FBK01-003-BE-04 - FeedbackTypesDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/feedback/feedback-types.dto.ts |
| Classes and methods | `FeedbackTypesDto`: one answer shape per contract |
| What to do | Write the answer shape of a type, as the contract shows it. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/feedback-types.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-003 and the contracts |

### ST-FBK01-003-BE-03 - FeedbackTypesRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/repositories/feedback-types/contract.ts, database.ts, index.ts |
| Classes and methods | `FeedbackTypesRepository`: list(), find(), findByKey(), seed(), insert(), update() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. Every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-types/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-003 and the contracts |

### ST-FBK01-003-BE-02 - FeedbackTypesModel (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/feedback/src/types-model.ts |
| Classes and methods | `typeRequest()`, `typeChange()`, `DEFAULT_TYPES`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/types-model.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-003 and the contracts |

### ST-FBK01-003-BE-01 - FeedbackTypesService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/services/feedback-types.service.ts, backend/apps/platform-api/src/controllers/feedback/feedback-types.controller.ts |
| Classes and methods | `FeedbackTypesService`: create(), list(), update(), resolve(), defaultKey(); `FeedbackTypesController`: three thin routes |
| What to do | Write the use cases: Guard checks role and tenant; validate; give the starting types; save; write the audit entry. The controller adds the three thin routes. |
| Depends on | ST-FBK01-003-BE-02, ST-FBK01-003-BE-03, ST-FBK01-003-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-FBK01-003-J01/TC-FBK01-003-P01, TC-FBK01-003-J02/TC-FBK01-003-P02, TC-FBK01-003-J03/TC-FBK01-003-P03, TC-FBK01-003-J04/TC-FBK01-003-P04 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/feedback-types.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-FBK01-003-J01 to TC-FBK01-003-J04 and their P cases pass; the class is under its size limits; the trace tags name story US-FBK01-003 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-FBK-06 | TC-FBK01-003-J01, TC-FBK01-003-P01 | ST-FBK01-003-BE-01 | backend/libs/feedback/src/services/feedback-types.service.ts | LLD EPIC-FBK-01 section 6.3 |
| AC-FBK-07 | TC-FBK01-003-J02, TC-FBK01-003-P02 | ST-FBK01-003-BE-01 | backend/libs/feedback/src/services/feedback-types.service.ts | LLD EPIC-FBK-01 section 6.3 |
| AC-FBK-08 | TC-FBK01-003-J03, TC-FBK01-003-P03 | ST-FBK01-003-BE-01 | backend/libs/feedback/src/services/feedback-types.service.ts | LLD EPIC-FBK-01 section 6.3 |
| AC-FBK-09 | TC-FBK01-003-J04, TC-FBK01-003-P04 | ST-FBK01-003-BE-01 | backend/libs/feedback/src/services/feedback-types.service.ts | LLD EPIC-FBK-01 section 6.3 |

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