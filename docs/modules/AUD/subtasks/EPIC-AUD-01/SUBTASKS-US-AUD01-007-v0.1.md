# Sub-tasks - US-AUD01-007 Engagement analytics: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-AUD01-007 - Engagement analytics: server rules (Backend) |
| Epic | EPIC-AUD-01 Audit trail, analytics and operational exports |
| Built from | Story set v0.1, LLD EPIC-AUD-01 v0.1 section 6.7, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-AUD01-007-BE-01, ST-AUD01-007-BE-02, ST-AUD01-007-BE-03, ST-AUD01-007-BE-04) |
| Contracts | owns API-AUD-05; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-AUD-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| AUD01-007-A01 | AC-AUD-06: Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, figures ... | TC-AUD01-007-J01 | TC-AUD01-007-P01 | ST-AUD01-007-BE-02 |
| AUD01-007-A02 | AC-AUD-07: Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, counts of ... | TC-AUD01-007-J02 | TC-AUD01-007-P02 | ST-AUD01-007-BE-02 |
| AUD01-007-A03 | AC-AUD-08: Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, the ... | TC-AUD01-007-J03 | TC-AUD01-007-P03 | ST-AUD01-007-BE-02 |
| AUD01-007-A04 | AC-SEC-AUD-01: Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | TC-AUD01-007-S01 (security suite) | - | ST-AUD01-007-BE-02 |
| AUD01-007-A05 | AC-SEC-AUD-02: Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server ... | TC-AUD01-007-S02 (security suite) | - | ST-AUD01-007-BE-02 |
| AUD01-007-A06 | AC-SEC-AUD-03: Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused ... | TC-AUD01-007-S03 (security suite) | - | ST-AUD01-007-BE-02 |
| AUD01-007-A07 | AC-SEC-AUD-04: Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AUD01-007-S04 (security suite) | - | ST-AUD01-007-BE-02 |

Contract tests: TC-AUD01-007-C05 (API-AUD-05, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-AUD01-007-BE-01, ST-AUD01-007-BE-02, ST-AUD01-007-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-AUD01-007-BE-01, ST-AUD01-007-BE-02, ST-AUD01-007-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-AUD01-007-BE-01, ST-AUD01-007-BE-02, ST-AUD01-007-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-AUD01-007-BE-04 | own unit tests of the class | `EngagementAnalyticsDto`: one request and one response shape per contract |
| 2 | ST-AUD01-007-BE-03 | own unit tests of the class | `EngagementAnalyticsRepository`: find(), list(), save(), remove() (the only code that ... |
| 3 | ST-AUD01-007-BE-02 | TC-AUD01-007-J01, TC-AUD01-007-J02, TC-AUD01-007-J03, TC-AUD01-007-S01 | `EngagementAnalyticsService`: getEngagementAnalytics() |
| 4 | ST-AUD01-007-BE-01 | own unit tests of the class | `EngagementAnalyticsController`: getEngagementAnalytics() |

The last card, ST-AUD01-007-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-AUD01-007-BE-04 - EngagementAnalyticsDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/audit-analytics/engagement-analytics.dto.ts |
| Classes and methods | `EngagementAnalyticsDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/dtos/audit-analytics/engagement-analytics.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-AUD01-007 and the contracts |

### ST-AUD01-007-BE-03 - EngagementAnalyticsRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/audit-analytics/src/repositories/engagement-analytics/contract.ts, database.ts, index.ts |
| Classes and methods | `EngagementAnalyticsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/repositories/engagement-analytics/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-AUD01-007 and the contracts |

### ST-AUD01-007-BE-02 - EngagementAnalyticsService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts |
| Classes and methods | `EngagementAnalyticsService`: getEngagementAnalytics() |
| What to do | Write the use cases: getEngagementAnalytics: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result. Keep each method under 30 lines and the class under 250. |
| OWASP | A01 · AC-SEC-AUD-01 · Given a caller without the permission for an operation of this epic, when it calls the operation, then the ... (the shared control is built by ST-AUD01-006-BE-01 of US-AUD01-006; this card shows or applies it for this story); A03 · AC-SEC-AUD-02 · Given any request body or query of this epic, when it contains a field outside the contract (type, length, ... (the shared control is built by ST-AUD01-006-BE-02 of US-AUD01-006; this card shows or applies it for this story); A04 · AC-SEC-AUD-03 · Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit ... (the shared control is built by ST-AUD01-006-BE-02 of US-AUD01-006; this card shows or applies it for this story); A09 · AC-SEC-AUD-04 · Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail ... (the shared control is built by ST-AUD01-006-BE-02 of US-AUD01-006; this card shows or applies it for this story) |
| Depends on | ST-AUD01-007-BE-03, ST-AUD01-007-BE-04, AccessGuard.canActivate, AuditWriter.write |
| Test first | TC-AUD01-007-J01/TC-AUD01-007-P01, TC-AUD01-007-J02/TC-AUD01-007-P02, TC-AUD01-007-J03/TC-AUD01-007-P03, TC-AUD01-007-S01, TC-AUD01-007-S02, TC-AUD01-007-S03 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-AUD-01/pseudo-code/backend/libs/audit-analytics/src/services/engagement-analytics.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-AUD01-007-J01/TC-AUD01-007-P01, TC-AUD01-007-J02/TC-AUD01-007-P02, TC-AUD01-007-J03/TC-AUD01-007-P03, TC-AUD01-007-S01, TC-AUD01-007-S02, TC-AUD01-007-S03 pass; the class is under its size limits; the trace tags name story US-AUD01-007 and the contracts; the security test TC-AUD01-007-S01 of AC-SEC-AUD-01 passes and `@owasp A01 AC-SEC-AUD-01` is in the class block of the pseudo-code; the security test TC-AUD01-007-S02 of AC-SEC-AUD-02 passes and `@owasp A03 AC-SEC-AUD-02` is in the class block of the pseudo-code; the security test TC-AUD01-007-S03 of AC-SEC-AUD-03 passes and `@owasp A04 AC-SEC-AUD-03` is in the class block of the pseudo-code; the security test TC-AUD01-007-S04 of AC-SEC-AUD-04 passes and `@owasp A09 AC-SEC-AUD-04` is in the class block of the pseudo-code |

### ST-AUD01-007-BE-01 - EngagementAnalyticsController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/audit-analytics/engagement-analytics.controller.ts |
| Classes and methods | `EngagementAnalyticsController`: getEngagementAnalytics() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| Depends on | ST-AUD01-007-BE-02, AccessGuard.canActivate, RequestValidator.validate |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/controllers/audit-analytics/engagement-analytics.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-AUD01-007 and the contracts |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-AUD-06 | TC-AUD01-007-J01, TC-AUD01-007-P01 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-AUD-07 | TC-AUD01-007-J02, TC-AUD01-007-P02 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-AUD-08 | TC-AUD01-007-J03, TC-AUD01-007-P03 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-SEC-AUD-01 | TC-AUD01-007-S01 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-SEC-AUD-02 | TC-AUD01-007-S02 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-SEC-AUD-03 | TC-AUD01-007-S03 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |
| AC-SEC-AUD-04 | TC-AUD01-007-S04 | ST-AUD01-007-BE-02 | backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | LLD EPIC-AUD-01 section 6.7 |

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