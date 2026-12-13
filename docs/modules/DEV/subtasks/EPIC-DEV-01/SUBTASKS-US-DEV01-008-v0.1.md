# Sub-tasks - US-DEV01-008 Developer portal & docs: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-DEV01-008 - Developer portal & docs: server rules (Backend) |
| Epic | EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients |
| Built from | Story set v0.1, LLD EPIC-DEV-01 v0.1 section 6.8, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03, ST-DEV01-008-BE-04) |
| Contracts | owns API-DEV-03, API-DEV-04; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-DEV-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| DEV01-008-A01 | AC-SEC-PADM-20-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-DEV01-008-S01 (security suite) | - | ST-DEV01-008-BE-01 |
| DEV01-008-A02 | AC-SEC-PADM-20-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-DEV01-008-S02 (security suite) | - | ST-DEV01-008-BE-01 |
| DEV01-008-A03 | AC-SEC-PADM-20-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-DEV01-008-S03 (security suite) | - | ST-DEV01-008-BE-02 |
| DEV01-008-A04 | AC-SEC-PADM-20-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-DEV01-008-S04 (security suite) | - | ST-DEV01-008-BE-02 |
| DEV01-008-A05 | AC-SEC-PADM-20-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-DEV01-008-S05 (security suite) | - | ST-DEV01-008-BE-02 |
| DEV01-008-A06 | AC-DEV-24: Given the pre-requisites of section 7 are met and the caller has the right to use Developer portal & docs (DEV-06); when the caller uses it, the ... | TC-DEV01-008-J01 | TC-DEV01-008-P01 | ST-DEV01-008-BE-02 |

Contract tests: TC-DEV01-008-C03 (API-DEV-03, pytest), TC-DEV01-008-C04 (API-DEV-04, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03 |
| IdempotencyInterceptor | ST-PLT00-006-BE-04 | ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03 |
| TenantScopeFilter | ST-PLT00-001-BE-04 | ST-DEV01-008-BE-01, ST-DEV01-008-BE-02, ST-DEV01-008-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-DEV01-008-BE-04 | own unit tests of the class | `DeveloperPortalDocsDto`: one request and one response shape per contract |
| 2 | ST-DEV01-008-BE-03 | own unit tests of the class | `DeveloperPortalDocsRepository`: find(), list(), save(), remove() (the only code that ... |
| 3 | ST-DEV01-008-BE-02 | TC-DEV01-008-S03, TC-DEV01-008-S04, TC-DEV01-008-S05, TC-DEV01-008-J01 | `DeveloperPortalDocsService`: listPortalContent(), updatePortalContent() |
| 4 | ST-DEV01-008-BE-01 | TC-DEV01-008-S01, TC-DEV01-008-S02 | `DeveloperPortalDocsController`: listPortalContent(), updatePortalContent() |

The last card, ST-DEV01-008-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-DEV01-008-BE-04 - DeveloperPortalDocsDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/developer/developer-portal-docs.dto.ts |
| Classes and methods | `DeveloperPortalDocsDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/dtos/developer/developer-portal-docs.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-008 and the contracts |

### ST-DEV01-008-BE-03 - DeveloperPortalDocsRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/developer/src/repositories/developer-portal-docs/contract.ts, database.ts, index.ts |
| Classes and methods | `DeveloperPortalDocsRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/repositories/developer-portal-docs/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-008 and the contracts |

### ST-DEV01-008-BE-02 - DeveloperPortalDocsService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/developer/src/services/developer-portal-docs.service.ts |
| Classes and methods | `DeveloperPortalDocsService`: listPortalContent(), updatePortalContent() |
| What to do | Write the use cases: listPortalContent: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; updatePortalContent: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A03 · AC-SEC-PADM-20-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A04 · AC-SEC-PADM-20-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A09 · AC-SEC-PADM-20-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it) |
| Depends on | ST-DEV01-008-BE-03, ST-DEV01-008-BE-04, AccessGuard.canActivate, AuditWriter.write, AuditWriter (Security Baseline epic), IdempotencyInterceptor (Security Baseline epic), RequestValidator (Security Baseline epic) |
| Test first | TC-DEV01-008-S03, TC-DEV01-008-S04, TC-DEV01-008-S05, TC-DEV01-008-J01/TC-DEV01-008-P01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/libs/developer/src/services/developer-portal-docs.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-DEV01-008-S03, TC-DEV01-008-S04, TC-DEV01-008-S05, TC-DEV01-008-J01/TC-DEV01-008-P01 pass; the class is under its size limits; the trace tags name story US-DEV01-008 and the contracts; the security test TC-DEV01-008-S03 of AC-SEC-PADM-20-03 passes and `@owasp A03 AC-SEC-PADM-20-03` is in the class block of the pseudo-code; the security test TC-DEV01-008-S05 of AC-SEC-PADM-20-05 passes and `@owasp A04 AC-SEC-PADM-20-05` is in the class block of the pseudo-code; the security test TC-DEV01-008-S04 of AC-SEC-PADM-20-04 passes and `@owasp A09 AC-SEC-PADM-20-04` is in the class block of the pseudo-code |

### ST-DEV01-008-BE-01 - DeveloperPortalDocsController (controller)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts |
| Classes and methods | `DeveloperPortalDocsController`: listPortalContent(), updatePortalContent() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-PADM-20-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (call the shared class, do not rebuild it); A01 · AC-SEC-PADM-20-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it) |
| Depends on | ST-DEV01-008-BE-02, AccessGuard.canActivate, RequestValidator.validate, AccessGuard (Security Baseline epic), TenantScopeFilter (Security Baseline epic) |
| Test first | TC-DEV01-008-S01, TC-DEV01-008-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-DEV01-008-S01, TC-DEV01-008-S02 pass; the class is under its size limits; the trace tags name story US-DEV01-008 and the contracts; the security test TC-DEV01-008-S01 of AC-SEC-PADM-20-01 passes and `@owasp A01 AC-SEC-PADM-20-01` is in the class block of the pseudo-code; the security test TC-DEV01-008-S02 of AC-SEC-PADM-20-02 passes and `@owasp A01 AC-SEC-PADM-20-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PADM-20-01 | TC-DEV01-008-S01 | ST-DEV01-008-BE-01 | backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts | LLD EPIC-DEV-01 section 6.8 |
| AC-SEC-PADM-20-02 | TC-DEV01-008-S02 | ST-DEV01-008-BE-01 | backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts | LLD EPIC-DEV-01 section 6.8 |
| AC-SEC-PADM-20-03 | TC-DEV01-008-S03 | ST-DEV01-008-BE-02 | backend/libs/developer/src/services/developer-portal-docs.service.ts | LLD EPIC-DEV-01 section 6.8 |
| AC-SEC-PADM-20-04 | TC-DEV01-008-S04 | ST-DEV01-008-BE-02 | backend/libs/developer/src/services/developer-portal-docs.service.ts | LLD EPIC-DEV-01 section 6.8 |
| AC-SEC-PADM-20-05 | TC-DEV01-008-S05 | ST-DEV01-008-BE-02 | backend/libs/developer/src/services/developer-portal-docs.service.ts | LLD EPIC-DEV-01 section 6.8 |
| AC-DEV-24 | TC-DEV01-008-J01, TC-DEV01-008-P01 | ST-DEV01-008-BE-02 | backend/libs/developer/src/services/developer-portal-docs.service.ts | LLD EPIC-DEV-01 section 6.8 |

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