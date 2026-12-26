# Sub-tasks - US-FBK01-002 Anchored feedback: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-FBK01-002 - Anchored feedback: server rules (Backend) |
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Built from | Story set v0.1, LLD EPIC-FBK-01 v0.1 section 6.2, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 6 (ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03, ST-FBK01-002-BE-04, ST-FBK01-002-BE-05, ST-FBK01-002-BE-06) |
| Contracts | owns API-FBK-01; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-FBK-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| FBK01-002-A01 | AC-FBK-01: Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform ... | TC-FBK01-002-J01 | TC-FBK01-002-P01 | ST-FBK01-002-BE-02 |
| FBK01-002-A02 | AC-FBK-02: Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform ... | TC-FBK01-002-J02 | TC-FBK01-002-P02 | ST-FBK01-002-BE-02 |
| FBK01-002-A03 | AC-FBK-03: Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, feedback will ... | TC-FBK01-002-J03 | TC-FBK01-002-P03 | ST-FBK01-002-BE-02 |
| FBK01-002-A04 | AC-FBK-04: Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform ... | TC-FBK01-002-J04 | TC-FBK01-002-P04 | ST-FBK01-002-BE-02 |
| FBK01-002-A05 | AC-FBK-05: Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the feedback ... | TC-FBK01-002-J05 | TC-FBK01-002-P05 | ST-FBK01-002-BE-02 |
| FBK01-002-A06 | AC-SEC-FBK-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-FBK01-002-S01 (security suite) | - | ST-FBK01-002-BE-01 |
| FBK01-002-A07 | AC-SEC-FBK-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-FBK01-002-S02 (security suite) | - | ST-FBK01-002-BE-02 |
| FBK01-002-A08 | AC-SEC-FBK-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-FBK01-002-S03 (security suite) | - | ST-FBK01-002-BE-02 |
| FBK01-002-A09 | AC-SEC-FBK-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-002-S04 (security suite) | - | ST-FBK01-002-BE-02 |

Contract tests: TC-FBK01-002-C01 (API-FBK-01, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03 |
| RateLimiter | ST-PLT00-006-BE-05 | ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-FBK01-002-BE-01, ST-FBK01-002-BE-02, ST-FBK01-002-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-FBK01-002-BE-04 | own unit tests of the class | `AnchoredFeedbackDto`: one answer shape per contract |
| 2 | ST-FBK01-002-BE-03 | own unit tests of the class | `FeedbackItemsRepository`: insert(), find() (the only code that touches PostgreSQL, rule B5) |
| 3 | ST-FBK01-002-BE-05 | own unit tests of the class | `feedbackRequest()`, `placeOf()`: the decision of each rule, no I/O |
| 4 | ST-FBK01-002-BE-06 | own unit tests of the class | `feedbackDocumentSource()`: gives feedback the documents of the tenant with their sections, text blocks and publication |
| 5 | ST-FBK01-002-BE-02 | TC-FBK01-002-J01/TC-FBK01-002-P01, TC-FBK01-002-J02/TC-FBK01-002-P02, TC-FBK01-002-J03/TC-FBK01-002-P03, TC-FBK01-002-J04/TC-FBK01-002-P04 (written from the criterion before the code; supporting tests carry the same story ID) | `AnchoredFeedbackService`: createFeedback() |
| 6 | ST-FBK01-002-BE-01 | own unit tests of the class | `AnchoredFeedbackController`: createFeedback() |

The last card, ST-FBK01-002-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-FBK01-002-BE-04 - AnchoredFeedbackDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts |
| Classes and methods | `AnchoredFeedbackDto`: one answer shape per contract |
| What to do | Write the answer shape of a piece of feedback, as the contract shows it. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts |

### ST-FBK01-002-BE-03 - FeedbackItemsRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/repositories/feedback-items/contract.ts, database.ts, index.ts |
| Classes and methods | `FeedbackItemsRepository`: insert(), find() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. Every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-items/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts |

### ST-FBK01-002-BE-05 - FeedbackModel (policy)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/feedback-model.ts |
| Classes and methods | `feedbackRequest()`, `placeOf()`: the decision of each rule, no I/O |
| What to do | Write the decision of each rule as a pure function with no I/O; test it with a table of cases. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/feedback-model.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts |

### ST-FBK01-002-BE-06 - FeedbackDocumentSource (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/documents/src/services/feedback-document-source.ts |
| Classes and methods | `feedbackDocumentSource()`: gives feedback the documents of the tenant with their sections, text blocks and publication |
| What to do | Read a document of the tenant that can be used, with its version, sections and text blocks, and whether it is published. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/documents/src/services/feedback-document-source.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts |

### ST-FBK01-002-BE-02 - AnchoredFeedbackService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/services/anchored-feedback.service.ts |
| Classes and methods | `AnchoredFeedbackService`: createFeedback() |
| What to do | Write the use case: Guard checks role and tenant; validate; read the document; check the place and the type; keep the feedback; write the audit entry. |
| OWASP | A03 · AC-SEC-FBK-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (call the shared class, do not rebuild it); A04 · AC-SEC-FBK-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (call the shared class, do not rebuild it); A09 · AC-SEC-FBK-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (call the shared class, do not rebuild it) |
| Depends on | ST-FBK01-002-BE-03, ST-FBK01-002-BE-04, ST-FBK01-002-BE-05, ST-FBK01-002-BE-06, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-FBK01-002-J01/TC-FBK01-002-P01, TC-FBK01-002-J02/TC-FBK01-002-P02, TC-FBK01-002-J03/TC-FBK01-002-P03, TC-FBK01-002-J04/TC-FBK01-002-P04 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/anchored-feedback.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-FBK01-002-J01 to TC-FBK01-002-J04 and their P cases pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts; the security test of AC-SEC-FBK-02 passes and `@owasp A03 AC-SEC-FBK-02` is in the class block of the pseudo-code; the security test of AC-SEC-FBK-03 passes and `@owasp A04 AC-SEC-FBK-03` is in the class block of the pseudo-code; the security test of AC-SEC-FBK-04 passes and `@owasp A09 AC-SEC-FBK-04` is in the class block of the pseudo-code |

### ST-FBK01-002-BE-01 - AnchoredFeedbackController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts |
| Classes and methods | `AnchoredFeedbackController`: createFeedback() |
| What to do | Add the thin route of the class: the guard, exactly one service call, the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-FBK-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (call the shared class, do not rebuild it) |
| Depends on | ST-FBK01-002-BE-02, AccessGuard.canActivate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-002 and the contracts; the security test of AC-SEC-FBK-01 passes and `@owasp A01 AC-SEC-FBK-01` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-FBK-01 | TC-FBK01-002-J01, TC-FBK01-002-P01 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-FBK-02 | TC-FBK01-002-J02, TC-FBK01-002-P02 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-FBK-03 | TC-FBK01-002-J03, TC-FBK01-002-P03 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-FBK-04 | TC-FBK01-002-J04, TC-FBK01-002-P04 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-FBK-05 | TC-FBK01-002-J05, TC-FBK01-002-P05 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-SEC-FBK-01 | TC-FBK01-002-S01 | ST-FBK01-002-BE-01 | backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-SEC-FBK-02 | TC-FBK01-002-S02 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-SEC-FBK-03 | TC-FBK01-002-S03 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |
| AC-SEC-FBK-04 | TC-FBK01-002-S04 | ST-FBK01-002-BE-02 | backend/libs/feedback/src/services/anchored-feedback.service.ts | LLD EPIC-FBK-01 section 6.2 |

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