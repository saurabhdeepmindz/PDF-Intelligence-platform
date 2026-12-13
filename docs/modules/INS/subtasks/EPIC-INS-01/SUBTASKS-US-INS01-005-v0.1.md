# Sub-tasks - US-INS01-005 Question answering over a document: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-INS01-005 - Question answering over a document: server rules (Backend) |
| Epic | EPIC-INS-01 AI understanding, answers and insights |
| Built from | Story set v0.1, LLD EPIC-INS-01 v0.1 section 6.5, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-INS01-005-BE-01, ST-INS01-005-BE-02, ST-INS01-005-BE-03, ST-INS01-005-BE-04, ST-INS01-005-BE-05) |
| Contracts | owns API-CNT-12; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-INS-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| INS01-005-A01 | AC-INS-19: Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses ... | TC-INS01-005-J01 | TC-INS01-005-P01 | ST-INS01-005-BE-02 |
| INS01-005-A02 | AC-INS-20: Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses ... | TC-INS01-005-J02 | TC-INS01-005-P02 | ST-INS01-005-BE-02 |
| INS01-005-A03 | AC-INS-21: Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses ... | TC-INS01-005-J03 | TC-INS01-005-P03 | ST-INS01-005-BE-02 |
| INS01-005-A04 | AC-INS-22: Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses ... | TC-INS01-005-J04 | TC-INS01-005-P04 | ST-INS01-005-BE-02 |
| INS01-005-A05 | AC-INS-23: Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses ... | TC-INS01-005-J05 | TC-INS01-005-P05 | ST-INS01-005-BE-02 |
| INS01-005-A06 | AC-SEC-INS-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-INS01-005-S01 (security suite) | - | ST-INS01-005-BE-02 |
| INS01-005-A07 | AC-SEC-INS-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-INS01-005-S02 (security suite) | - | ST-INS01-005-BE-02 |
| INS01-005-A08 | AC-SEC-INS-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-INS01-005-S03 (security suite) | - | ST-INS01-005-BE-02 |
| INS01-005-A09 | AC-SEC-INS-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-INS01-005-S04 (security suite) | - | ST-INS01-005-BE-02 |

Contract tests: TC-INS01-005-C12 (API-CNT-12, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-INS01-005-BE-01, ST-INS01-005-BE-02, ST-INS01-005-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-INS01-005-BE-01, ST-INS01-005-BE-02, ST-INS01-005-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-INS01-005-BE-01, ST-INS01-005-BE-02, ST-INS01-005-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-INS01-005-BE-04 | own unit tests of the class | `QuestionAnsweringOverADocumentDto`: one request and one response shape per contract |
| 2 | ST-INS01-005-BE-03 | own unit tests of the class | `QuestionAnsweringOverADocumentRepository`: find(), list(), save(), remove() (the only ... |
| 3 | ST-INS01-005-BE-02 | TC-INS01-005-J01, TC-INS01-005-J02, TC-INS01-005-J03, TC-INS01-005-J04 | `QuestionAnsweringOverADocumentService`: askDocument() |
| 4 | ST-INS01-005-BE-01 | own unit tests of the class | `QuestionAnsweringOverADocumentController`: askDocument() |
| 5 | ST-INS01-005-BE-05 | own unit tests of the class | `QuestionAnsweringOverADocumentStep`: run() (works through platform_client; never touches ... |

The last card, ST-INS01-005-BE-05, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-INS01-005-BE-04 - QuestionAnsweringOverADocumentDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/tenancy/question-answering-over-a-document.dto.ts |
| Classes and methods | `QuestionAnsweringOverADocumentDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/question-answering-over-a-document.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-INS01-005 and the contracts |

### ST-INS01-005-BE-03 - QuestionAnsweringOverADocumentRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/tenancy/src/repositories/question-answering-over-a-document/contract.ts, database.ts, index.ts |
| Classes and methods | `QuestionAnsweringOverADocumentRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-INS-01/pseudo-code/backend/libs/tenancy/src/repositories/question-answering-over-a-document/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-INS01-005 and the contracts |

### ST-INS01-005-BE-02 - QuestionAnsweringOverADocumentService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts |
| Classes and methods | `QuestionAnsweringOverADocumentService`: askDocument() |
| What to do | Write the use cases: askDocument: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-INS-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-INS01-001-BE-01 of US-INS01-001; this card shows or applies it for this story); A03 · AC-SEC-INS-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-INS01-001-BE-02 of US-INS01-001; this card shows or applies it for this story); A04 · AC-SEC-INS-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-INS01-001-BE-02 of US-INS01-001; this card shows or applies it for this story); A09 · AC-SEC-INS-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-INS01-001-BE-02 of US-INS01-001; this card shows or applies it for this story) |
| Depends on | ST-INS01-005-BE-03, ST-INS01-005-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-INS01-005-J01/TC-INS01-005-P01, TC-INS01-005-J02/TC-INS01-005-P02, TC-INS01-005-J03/TC-INS01-005-P03, TC-INS01-005-J04/TC-INS01-005-P04, TC-INS01-005-J05/TC-INS01-005-P05, TC-INS01-005-S01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-INS-01/pseudo-code/backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-INS01-005-J01/TC-INS01-005-P01, TC-INS01-005-J02/TC-INS01-005-P02, TC-INS01-005-J03/TC-INS01-005-P03, TC-INS01-005-J04/TC-INS01-005-P04, TC-INS01-005-J05/TC-INS01-005-P05, TC-INS01-005-S01 pass; the class is under its size limits; the trace tags name story US-INS01-005 and the contracts; the security test TC-INS01-005-S01 of AC-SEC-INS-01 passes and `@owasp A01 AC-SEC-INS-01` is in the class block of the pseudo-code; the security test TC-INS01-005-S02 of AC-SEC-INS-02 passes and `@owasp A03 AC-SEC-INS-02` is in the class block of the pseudo-code; the security test TC-INS01-005-S03 of AC-SEC-INS-03 passes and `@owasp A04 AC-SEC-INS-03` is in the class block of the pseudo-code; the security test TC-INS01-005-S04 of AC-SEC-INS-04 passes and `@owasp A09 AC-SEC-INS-04` is in the class block of the pseudo-code |

### ST-INS01-005-BE-01 - QuestionAnsweringOverADocumentController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/tenancy/question-answering-over-a-document.controller.ts |
| Classes and methods | `QuestionAnsweringOverADocumentController`: askDocument() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| Depends on | ST-INS01-005-BE-02, AccessGuard.canActivate, RequestValidator.validate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-INS-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/question-answering-over-a-document.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-INS01-005 and the contracts |

### ST-INS01-005-BE-05 - QuestionAnsweringOverADocumentStep (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | {blue}ai/libs/insights/question_answering_over_a_document_step.py{/blue} |
| Classes and methods | {blue}`QuestionAnsweringOverADocumentStep`: run() (works through platform_client; never touches the database){/blue} |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-INS-01/pseudo-code/ai/libs/insights/question_answering_over_a_document_step.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-INS01-005 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-INS-19 | TC-INS01-005-J01, TC-INS01-005-P01 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-INS-20 | TC-INS01-005-J02, TC-INS01-005-P02 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-INS-21 | TC-INS01-005-J03, TC-INS01-005-P03 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-INS-22 | TC-INS01-005-J04, TC-INS01-005-P04 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-INS-23 | TC-INS01-005-J05, TC-INS01-005-P05 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-SEC-INS-01 | TC-INS01-005-S01 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-SEC-INS-02 | TC-INS01-005-S02 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-SEC-INS-03 | TC-INS01-005-S03 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |
| AC-SEC-INS-04 | TC-INS01-005-S04 | ST-INS01-005-BE-02 | backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | LLD EPIC-INS-01 section 6.5 |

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