# Sub-tasks - US-DEV01-011 Idempotency & rate-limit headers: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-DEV01-011 - Idempotency & rate-limit headers: server rules (Backend) |
| Epic | EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients |
| Built from | Story set v0.1, LLD EPIC-DEV-01 v0.1 section 6.11, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-DEV01-011-BE-01, ST-DEV01-011-BE-02, ST-DEV01-011-BE-03, ST-DEV01-011-BE-04) |
| Contracts | owns API-DEV-02; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-DEV-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| DEV01-011-A01 | AC-DEV-31: Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, ... | TC-DEV01-011-J01 | TC-DEV01-011-P01 | ST-DEV01-011-BE-02 |
| DEV01-011-A02 | AC-DEV-32: Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, ... | TC-DEV01-011-J02 | TC-DEV01-011-P02 | ST-DEV01-011-BE-02 |
| DEV01-011-A03 | AC-DEV-33: Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, ... | TC-DEV01-011-J03 | TC-DEV01-011-P03 | ST-DEV01-011-BE-02 |
| DEV01-011-A04 | AC-SEC-DEV-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-DEV01-011-S01 (security suite) | - | ST-DEV01-011-BE-02 |
| DEV01-011-A05 | AC-SEC-DEV-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-DEV01-011-S02 (security suite) | - | ST-DEV01-011-BE-02 |
| DEV01-011-A06 | AC-SEC-DEV-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-DEV01-011-S03 (security suite) | - | ST-DEV01-011-BE-02 |
| DEV01-011-A07 | AC-SEC-DEV-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DEV01-011-S04 (security suite) | - | ST-DEV01-011-BE-02 |

Contract tests: TC-DEV01-011-C02 (API-DEV-02, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-DEV01-011-BE-01, ST-DEV01-011-BE-02, ST-DEV01-011-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-DEV01-011-BE-01, ST-DEV01-011-BE-02, ST-DEV01-011-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-DEV01-011-BE-01, ST-DEV01-011-BE-02, ST-DEV01-011-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-DEV01-011-BE-04 | own unit tests of the class | `IdempotencyRateLimitHeadersDto`: one request and one response shape per contract |
| 2 | ST-DEV01-011-BE-03 | own unit tests of the class | `IdempotencyRateLimitHeadersRepository`: find(), list(), save(), remove() (the only code ... |
| 3 | ST-DEV01-011-BE-02 | TC-DEV01-011-J01, TC-DEV01-011-J02, TC-DEV01-011-J03, TC-DEV01-011-S01 | `IdempotencyRateLimitHeadersService`: getRateLimits() |
| 4 | ST-DEV01-011-BE-01 | own unit tests of the class | `IdempotencyRateLimitHeadersController`: getRateLimits() |

The last card, ST-DEV01-011-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-DEV01-011-BE-04 - IdempotencyRateLimitHeadersDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/developer/idempotency-rate-limit-headers.dto.ts |
| Classes and methods | `IdempotencyRateLimitHeadersDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/idempotency-rate-limit-headers.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-011 and the contracts |

### ST-DEV01-011-BE-03 - IdempotencyRateLimitHeadersRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/developer/src/repositories/idempotency-rate-limit-headers/contract.ts, database.ts, index.ts |
| Classes and methods | `IdempotencyRateLimitHeadersRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/idempotency-rate-limit-headers/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-011 and the contracts |

### ST-DEV01-011-BE-02 - IdempotencyRateLimitHeadersService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts |
| Classes and methods | `IdempotencyRateLimitHeadersService`: getRateLimits() |
| What to do | Write the use cases: getRateLimits: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-DEV-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-DEV01-007-BE-01 of US-DEV01-007; this card shows or applies it for this story); A03 · AC-SEC-DEV-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-DEV01-007-BE-02 of US-DEV01-007; this card shows or applies it for this story); A04 · AC-SEC-DEV-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-DEV01-007-BE-02 of US-DEV01-007; this card shows or applies it for this story); A09 · AC-SEC-DEV-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-DEV01-007-BE-02 of US-DEV01-007; this card shows or applies it for this story) |
| Depends on | ST-DEV01-011-BE-03, ST-DEV01-011-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-DEV01-011-J01/TC-DEV01-011-P01, TC-DEV01-011-J02/TC-DEV01-011-P02, TC-DEV01-011-J03/TC-DEV01-011-P03, TC-DEV01-011-S01, TC-DEV01-011-S02, TC-DEV01-011-S03 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-DEV01-011-J01/TC-DEV01-011-P01, TC-DEV01-011-J02/TC-DEV01-011-P02, TC-DEV01-011-J03/TC-DEV01-011-P03, TC-DEV01-011-S01, TC-DEV01-011-S02, TC-DEV01-011-S03 pass; the class is under its size limits; the trace tags name story US-DEV01-011 and the contracts; the security test TC-DEV01-011-S01 of AC-SEC-DEV-01 passes and `@owasp A01 AC-SEC-DEV-01` is in the class block of the pseudo-code; the security test TC-DEV01-011-S02 of AC-SEC-DEV-02 passes and `@owasp A03 AC-SEC-DEV-02` is in the class block of the pseudo-code; the security test TC-DEV01-011-S03 of AC-SEC-DEV-03 passes and `@owasp A04 AC-SEC-DEV-03` is in the class block of the pseudo-code; the security test TC-DEV01-011-S04 of AC-SEC-DEV-04 passes and `@owasp A09 AC-SEC-DEV-04` is in the class block of the pseudo-code |

### ST-DEV01-011-BE-01 - IdempotencyRateLimitHeadersController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/developer/idempotency-rate-limit-headers.controller.ts |
| Classes and methods | `IdempotencyRateLimitHeadersController`: getRateLimits() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| Depends on | ST-DEV01-011-BE-02, AccessGuard.canActivate, RequestValidator.validate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/idempotency-rate-limit-headers.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-011 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-DEV-31 | TC-DEV01-011-J01, TC-DEV01-011-P01 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-DEV-32 | TC-DEV01-011-J02, TC-DEV01-011-P02 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-DEV-33 | TC-DEV01-011-J03, TC-DEV01-011-P03 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-SEC-DEV-01 | TC-DEV01-011-S01 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-SEC-DEV-02 | TC-DEV01-011-S02 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-SEC-DEV-03 | TC-DEV01-011-S03 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |
| AC-SEC-DEV-04 | TC-DEV01-011-S04 | ST-DEV01-011-BE-02 | backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | LLD EPIC-DEV-01 section 6.11 |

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