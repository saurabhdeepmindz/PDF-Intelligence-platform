# Sub-tasks - US-SRC01-001 Full-text search: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-SRC01-001 - Full-text search: server rules (Backend) |
| Epic | EPIC-SRC-01 Semantic search and knowledge base |
| Built from | Story set v0.1, LLD EPIC-SRC-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03, ST-SRC01-001-BE-04, ST-SRC01-001-BE-05) |
| Contracts | owns API-SRC-01; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-SRC-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| SRC01-001-A01 | AC-SRC-01: Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the platform ... | TC-SRC01-001-J01 | TC-SRC01-001-P01 | ST-SRC01-001-BE-02 |
| SRC01-001-A02 | AC-SRC-02: Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the platform ... | TC-SRC01-001-J02 | TC-SRC01-001-P02 | ST-SRC01-001-BE-02 |
| SRC01-001-A03 | AC-SRC-03: Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, each result ... | TC-SRC01-001-J03 | TC-SRC01-001-P03 | ST-SRC01-001-BE-02 |
| SRC01-001-A04 | AC-SRC-04: Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, results will ... | TC-SRC01-001-J04 | TC-SRC01-001-P04 | ST-SRC01-001-BE-02 |
| SRC01-001-A05 | AC-SRC-05: Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the number of ... | TC-SRC01-001-J05 | TC-SRC01-001-P05 | ST-SRC01-001-BE-02 |
| SRC01-001-A06 | AC-SEC-SRC-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-SRC01-001-S01 (security suite) | - | ST-SRC01-001-BE-01 |
| SRC01-001-A07 | AC-SEC-SRC-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-SRC01-001-S02 (security suite) | - | ST-SRC01-001-BE-02 |
| SRC01-001-A08 | AC-SEC-SRC-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-SRC01-001-S03 (security suite) | - | ST-SRC01-001-BE-02 |
| SRC01-001-A09 | AC-SEC-SRC-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-SRC01-001-S04 (security suite) | - | ST-SRC01-001-BE-02 |

Contract tests: TC-SRC01-001-C01 (API-SRC-01, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03 |
| RateLimiter | ST-PLT00-006-BE-05 | ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-SRC01-001-BE-01, ST-SRC01-001-BE-02, ST-SRC01-001-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-SRC01-001-BE-04 | own unit tests of the class | `FullTextSearchDto`: one request and one response shape per contract |
| 2 | ST-SRC01-001-BE-03 | own unit tests of the class | `FullTextSearchRepository`: find(), list(), save(), remove() (the only code that touches ... |
| 3 | ST-SRC01-001-BE-02 | TC-SRC01-001-J01, TC-SRC01-001-J02, TC-SRC01-001-J03, TC-SRC01-001-J04 | `FullTextSearchService`: searchDocuments() |
| 4 | ST-SRC01-001-BE-01 | TC-SRC01-001-S01 | `FullTextSearchController`: searchDocuments() |
| 5 | ST-SRC01-001-BE-05 | own unit tests of the class | `FullTextSearchStep`: run() (works through platform_client; never touches the ... |

The last card, ST-SRC01-001-BE-05, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-SRC01-001-BE-04 - FullTextSearchDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/tenancy/full-text-search.dto.ts |
| Classes and methods | `FullTextSearchDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/full-text-search.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-SRC01-001 and the contracts |

### ST-SRC01-001-BE-03 - FullTextSearchRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/tenancy/src/repositories/full-text-search/contract.ts, database.ts, index.ts |
| Classes and methods | `FullTextSearchRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-SRC-01/pseudo-code/backend/libs/tenancy/src/repositories/full-text-search/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-SRC01-001 and the contracts |

### ST-SRC01-001-BE-02 - FullTextSearchService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/tenancy/src/services/full-text-search.service.ts |
| Classes and methods | `FullTextSearchService`: searchDocuments() |
| What to do | Write the use cases: searchDocuments: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A03 · AC-SEC-SRC-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (call the shared class, do not rebuild it); A04 · AC-SEC-SRC-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (call the shared class, do not rebuild it); A09 · AC-SEC-SRC-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (call the shared class, do not rebuild it) |
| Depends on | ST-SRC01-001-BE-03, ST-SRC01-001-BE-04, AccessGuard.canActivate, AuditWriter.write, AuditWriter (Security Baseline epic), RateLimiter (Security Baseline epic), RequestValidator (Security Baseline epic) |
| Test first | TC-SRC01-001-J01/TC-SRC01-001-P01, TC-SRC01-001-J02/TC-SRC01-001-P02, TC-SRC01-001-J03/TC-SRC01-001-P03, TC-SRC01-001-J04/TC-SRC01-001-P04, TC-SRC01-001-J05/TC-SRC01-001-P05, TC-SRC01-001-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-SRC-01/pseudo-code/backend/libs/tenancy/src/services/full-text-search.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-SRC01-001-J01/TC-SRC01-001-P01, TC-SRC01-001-J02/TC-SRC01-001-P02, TC-SRC01-001-J03/TC-SRC01-001-P03, TC-SRC01-001-J04/TC-SRC01-001-P04, TC-SRC01-001-J05/TC-SRC01-001-P05, TC-SRC01-001-S02 pass; the class is under its size limits; the trace tags name story US-SRC01-001 and the contracts; the security test TC-SRC01-001-S02 of AC-SEC-SRC-02 passes and `@owasp A03 AC-SEC-SRC-02` is in the class block of the pseudo-code; the security test TC-SRC01-001-S03 of AC-SEC-SRC-03 passes and `@owasp A04 AC-SEC-SRC-03` is in the class block of the pseudo-code; the security test TC-SRC01-001-S04 of AC-SEC-SRC-04 passes and `@owasp A09 AC-SEC-SRC-04` is in the class block of the pseudo-code |

### ST-SRC01-001-BE-01 - FullTextSearchController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/tenancy/full-text-search.controller.ts |
| Classes and methods | `FullTextSearchController`: searchDocuments() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-SRC-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (call the shared class, do not rebuild it) |
| Depends on | ST-SRC01-001-BE-02, AccessGuard.canActivate, RequestValidator.validate, AccessGuard (Security Baseline epic) |
| Test first | TC-SRC01-001-S01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-SRC-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/full-text-search.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-SRC01-001-S01 pass; the class is under its size limits; the trace tags name story US-SRC01-001 and the contracts; the security test TC-SRC01-001-S01 of AC-SEC-SRC-01 passes and `@owasp A01 AC-SEC-SRC-01` is in the class block of the pseudo-code |

### ST-SRC01-001-BE-05 - FullTextSearchStep (platform)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | {blue}ai/libs/search/full_text_search_step.py{/blue} |
| Classes and methods | {blue}`FullTextSearchStep`: run() (works through platform_client; never touches the database){/blue} |
| What to do | Build the shared class as described in the LLD slice; reach it only through the library door. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-SRC-01/pseudo-code/ai/libs/search/full_text_search_step.py` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-SRC01-001 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SRC-01 | TC-SRC01-001-J01, TC-SRC01-001-P01 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SRC-02 | TC-SRC01-001-J02, TC-SRC01-001-P02 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SRC-03 | TC-SRC01-001-J03, TC-SRC01-001-P03 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SRC-04 | TC-SRC01-001-J04, TC-SRC01-001-P04 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SRC-05 | TC-SRC01-001-J05, TC-SRC01-001-P05 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SEC-SRC-01 | TC-SRC01-001-S01 | ST-SRC01-001-BE-01 | backend/apps/platform-api/src/controllers/tenancy/full-text-search.controller.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SEC-SRC-02 | TC-SRC01-001-S02 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SEC-SRC-03 | TC-SRC01-001-S03 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |
| AC-SEC-SRC-04 | TC-SRC01-001-S04 | ST-SRC01-001-BE-02 | backend/libs/tenancy/src/services/full-text-search.service.ts | LLD EPIC-SRC-01 section 6.1 |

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