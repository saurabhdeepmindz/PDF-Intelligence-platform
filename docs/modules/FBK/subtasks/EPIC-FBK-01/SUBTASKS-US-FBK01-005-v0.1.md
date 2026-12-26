# Sub-tasks - US-FBK01-005 Threaded replies: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-FBK01-005 - Threaded replies: server rules (Backend) |
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Built from | Story set v0.1, LLD EPIC-FBK-01 v0.1 section 6.5, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-FBK01-005-BE-01, ST-FBK01-005-BE-02, ST-FBK01-005-BE-03, ST-FBK01-005-BE-04, ST-FBK01-005-BE-05) |
| Contracts | owns API-FBK-04, API-FBK-11; uses API-FBK-03 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-FBK-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| FBK01-005-A01 | AC-FBK-14: Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform ... | TC-FBK01-005-J01 | TC-FBK01-005-P01 | ST-FBK01-005-BE-02 |
| FBK01-005-A02 | AC-FBK-15: Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform ... | TC-FBK01-005-J02 | TC-FBK01-005-P02 | ST-FBK01-005-BE-02 |
| FBK01-005-A03 | AC-FBK-16: Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, a reply will ... | TC-FBK01-005-J03 | TC-FBK01-005-P03 | ST-FBK01-005-BE-02 |
| FBK01-005-A04 | AC-FBK-17: Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform ... | TC-FBK01-005-J04 | TC-FBK01-005-P04 | ST-FBK01-005-BE-02 |
| FBK01-005-A05 | AC-FBK-18: Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, a reply will not ... | TC-FBK01-005-J05 | TC-FBK01-005-P05 | ST-FBK01-005-BE-02 |
| FBK01-005-A06 | AC-SEC-FBK-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-FBK01-005-S01 (security suite) | - | ST-FBK01-005-BE-02 |
| FBK01-005-A07 | AC-SEC-FBK-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-FBK01-005-S02 (security suite) | - | ST-FBK01-005-BE-02 |
| FBK01-005-A08 | AC-SEC-FBK-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-FBK01-005-S03 (security suite) | - | ST-FBK01-005-BE-02 |
| FBK01-005-A09 | AC-SEC-FBK-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-005-S04 (security suite) | - | ST-FBK01-005-BE-02 |

Contract tests: TC-FBK01-005-C04 (API-FBK-04, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-FBK01-005-BE-01, ST-FBK01-005-BE-02, ST-FBK01-005-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-FBK01-005-BE-01, ST-FBK01-005-BE-02, ST-FBK01-005-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-FBK01-005-BE-01, ST-FBK01-005-BE-02, ST-FBK01-005-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-FBK01-005-BE-04 | own unit tests of the class | `ThreadedRepliesDto`: reply(), toReply() |
| 2 | ST-FBK01-005-BE-03 | own unit tests of the class | `FeedbackRepliesRepository`: insert(), find(), list(), edit() |
| 3 | ST-FBK01-005-BE-05 | own unit tests of the class | `replyRequest()`, `mayReply()`, `mayEdit()` |
| 4 | ST-FBK01-005-BE-02 | TC-FBK01-005-J01/TC-FBK01-005-P01, TC-FBK01-005-J02/TC-FBK01-005-P02 (written from the criterion before the code; supporting tests carry the same story ID) | `ThreadedRepliesService`: createFeedbackReply(), editFeedbackReply() |
| 5 | ST-FBK01-005-BE-01 | own unit tests of the class | `ThreadedRepliesController`: createFeedbackReply(), editFeedbackReply() |

The last card, ST-FBK01-005-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-FBK01-005-BE-04 - ThreadedRepliesDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts |
| Classes and methods | `ThreadedRepliesDto`: reply(), toReply() |
| What to do | Write the answer shape of a reply, with the context of its feedback. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-005 and the contracts |

### ST-FBK01-005-BE-03 - FeedbackRepliesRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/repositories/feedback-replies/contract.ts, database.ts, index.ts |
| Classes and methods | `FeedbackRepliesRepository`: insert(), find(), list(), edit() |
| What to do | Write the contract, the database implementation and the door. Every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/repositories/feedback-replies/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-005 and the contracts |

### ST-FBK01-005-BE-05 - ReplyModel (policy)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/feedback/src/reply-model.ts |
| Classes and methods | `replyRequest()`, `mayReply()`, `mayEdit()` |
| What to do | Write the decision of each rule as a pure function with no I/O: the text, who may reply, the window of editing. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/reply-model.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-005 and the contracts |

### ST-FBK01-005-BE-02 - ThreadedRepliesService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/feedback/src/services/threaded-replies.service.ts |
| Classes and methods | `ThreadedRepliesService`: createFeedbackReply(), editFeedbackReply() |
| What to do | Write the use case: Guard checks role and tenant; read the thread; validate; keep or change the reply; tell the author; write the audit entry. |
| OWASP | A03 · AC-SEC-FBK-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (call the shared class, do not rebuild it); A09 · AC-SEC-FBK-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (call the shared class, do not rebuild it) |
| Depends on | ST-FBK01-005-BE-03, ST-FBK01-005-BE-05, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-FBK01-005-J01/TC-FBK01-005-P01, TC-FBK01-005-J02/TC-FBK01-005-P02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/libs/feedback/src/services/threaded-replies.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-FBK01-005-J01, TC-FBK01-005-J02 and their P cases pass; the class is under its size limits; the trace tags name story US-FBK01-005 and the contracts; the security test of AC-SEC-FBK-02 passes and `@owasp A03 AC-SEC-FBK-02` is in the class block of the pseudo-code; the security test of AC-SEC-FBK-04 passes and `@owasp A09 AC-SEC-FBK-04` is in the class block of the pseudo-code |

### ST-FBK01-005-BE-01 - ThreadedRepliesController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/feedback/threaded-replies.controller.ts |
| Classes and methods | `ThreadedRepliesController`: createFeedbackReply(), editFeedbackReply() |
| What to do | Add the thin routes of the class: the guard, exactly one service call, the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-FBK-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (call the shared class, do not rebuild it) |
| Depends on | ST-FBK01-005-BE-02, AccessGuard.canActivate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/backend/apps/platform-api/src/controllers/feedback/threaded-replies.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the card); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-005 and the contracts; the security test of AC-SEC-FBK-01 passes and `@owasp A01 AC-SEC-FBK-01` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-FBK-14 | TC-FBK01-005-J01, TC-FBK01-005-P01 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-FBK-15 | TC-FBK01-005-J02, TC-FBK01-005-P02 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-FBK-16 | TC-FBK01-005-J03, TC-FBK01-005-P03 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-FBK-17 | TC-FBK01-005-J04, TC-FBK01-005-P04 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-FBK-18 | TC-FBK01-005-J05, TC-FBK01-005-P05 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-SEC-FBK-01 | TC-FBK01-005-S01 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-SEC-FBK-02 | TC-FBK01-005-S02 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-SEC-FBK-03 | TC-FBK01-005-S03 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |
| AC-SEC-FBK-04 | TC-FBK01-005-S04 | ST-FBK01-005-BE-02 | backend/libs/feedback/src/services/threaded-replies.service.ts | LLD EPIC-FBK-01 section 6.5 |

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