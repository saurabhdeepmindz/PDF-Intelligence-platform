# Sub-tasks - US-TEN01-004 Tenant onboarding: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-TEN01-004 - Tenant onboarding: server rules (Backend) |
| Epic | EPIC-TEN-01 Tenant management, isolation and regions |
| Built from | Story set v0.1, LLD EPIC-TEN-01 v0.1 section 6.4, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03, ST-TEN01-004-BE-04) |
| Contracts | owns API-TEN-01, API-TEN-02, API-TEN-03, API-TEN-07, API-TEN-08, API-TEN-06, API-TEN-05; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-TEN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| TEN01-004-A01 | AC-SEC-PADM-04-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-TEN01-004-S01 (security suite) | - | ST-TEN01-004-BE-01 |
| TEN01-004-A02 | AC-SEC-PADM-04-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-TEN01-004-S02 (security suite) | - | ST-TEN01-004-BE-01 |
| TEN01-004-A03 | AC-SEC-PADM-04-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-TEN01-004-S03 (security suite) | - | ST-TEN01-004-BE-02 |
| TEN01-004-A04 | AC-SEC-PADM-04-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-TEN01-004-S04 (security suite) | - | ST-TEN01-004-BE-02 |
| TEN01-004-A05 | AC-SEC-PADM-04-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-TEN01-004-S05 (security suite) | - | ST-TEN01-004-BE-02 |
| TEN01-004-A06 | AC-SEC-PADM-04-06: Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web ... | TC-TEN01-004-S06 (security suite) | - | ST-TEN01-004-BE-02 |
| TEN01-004-A07 | AC-SEC-PADM-04-07: Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing ... | TC-TEN01-004-S07 (security suite) | - | ST-TEN01-004-BE-02 |
| TEN01-004-A08 | AC-TEN-01: Given the pre-requisites of section 7 are met and the caller has the right to use Tenant onboarding (TEN-01); when the caller uses it, the platform ... | TC-TEN01-004-J01 | TC-TEN01-004-P01 | ST-TEN01-004-BE-02 |
| TEN01-004-A09 | AC-TEN-02: Given the pre-requisites of section 7 are met and the caller has the right to use Tenant onboarding (TEN-01); when the caller uses it, deleting a ... | TC-TEN01-004-J02 | TC-TEN01-004-P02 | ST-TEN01-004-BE-02 |

Contract tests: TC-TEN01-004-C01 (API-TEN-01, pytest), TC-TEN01-004-C02 (API-TEN-02, pytest), TC-TEN01-004-C03 (API-TEN-03, pytest), TC-TEN01-004-C07 (API-TEN-07, pytest), TC-TEN01-004-C08 (API-TEN-08, pytest), TC-TEN01-004-C06 (API-TEN-06, pytest), TC-TEN01-004-C05 (API-TEN-05, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| FileInspector | ST-PLT00-005-BE-05 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| IdempotencyInterceptor | ST-PLT00-006-BE-04 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| OutboundClient | ST-PLT00-005-BE-06 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |
| TenantScopeFilter | ST-PLT00-001-BE-04 | ST-TEN01-004-BE-01, ST-TEN01-004-BE-02, ST-TEN01-004-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-TEN01-004-BE-04 | own unit tests of the class | `TenantOnboardingDto`: one request and one response shape per contract |
| 2 | ST-TEN01-004-BE-03 | own unit tests of the class | `TenantOnboardingRepository`: find(), list(), save(), remove() (the only code that ... |
| 3 | ST-TEN01-004-BE-02 | TC-TEN01-004-S03, TC-TEN01-004-S04, TC-TEN01-004-S05, TC-TEN01-004-S06 | `TenantOnboardingService`: createTenant(), listTenants(), getTenant(), ... |
| 4 | ST-TEN01-004-BE-01 | TC-TEN01-004-S01, TC-TEN01-004-S02 | `TenantOnboardingController`: createTenant(), listTenants(), getTenant(), ... |

The last card, ST-TEN01-004-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-TEN01-004-BE-04 - TenantOnboardingDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts |
| Classes and methods | `TenantOnboardingDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-004 and the contracts |

### ST-TEN01-004-BE-03 - TenantOnboardingRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/tenancy/src/repositories/tenant-onboarding/contract.ts, database.ts, index.ts |
| Classes and methods | `TenantOnboardingRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-004 and the contracts |

### ST-TEN01-004-BE-02 - TenantOnboardingService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/tenancy/src/services/tenant-onboarding.service.ts |
| Classes and methods | `TenantOnboardingService`: createTenant(), listTenants(), getTenant(), requestTenantDeletion(), cancelTenantDeletion(), reactivateTenant(), suspendTenant() |
| What to do | Write the use cases: createTenant: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; listTenants: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; getTenant: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; requestTenantDeletion: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; cancelTenantDeletion: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; reactivateTenant: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry. Keep each method under 30 lines and the class under 250. |
| OWASP | A03 · AC-SEC-PADM-04-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A04 · AC-SEC-PADM-04-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A08 · AC-SEC-PADM-04-06 · Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by ... (call the shared class, do not rebuild it); A09 · AC-SEC-PADM-04-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it); A10 · AC-SEC-PADM-04-07 · Given an address, key or setting for an outside system, when the platform calls it, then the call times out, ... (call the shared class, do not rebuild it) |
| Depends on | ST-TEN01-004-BE-03, ST-TEN01-004-BE-04, AccessGuard.canActivate, AuditWriter.write, AuditWriter (Security Baseline epic), FileInspector (Security Baseline epic), IdempotencyInterceptor (Security Baseline epic), OutboundClient (Security Baseline epic), RequestValidator (Security Baseline epic) |
| Test first | TC-TEN01-004-S03, TC-TEN01-004-S04, TC-TEN01-004-S05, TC-TEN01-004-S06, TC-TEN01-004-S07, TC-TEN01-004-J01/TC-TEN01-004-P01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/tenant-onboarding.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-TEN01-004-S03, TC-TEN01-004-S04, TC-TEN01-004-S05, TC-TEN01-004-S06, TC-TEN01-004-S07, TC-TEN01-004-J01/TC-TEN01-004-P01 pass; the class is under its size limits; the trace tags name story US-TEN01-004 and the contracts; the security test TC-TEN01-004-S03 of AC-SEC-PADM-04-03 passes and `@owasp A03 AC-SEC-PADM-04-03` is in the class block of the pseudo-code; the security test TC-TEN01-004-S05 of AC-SEC-PADM-04-05 passes and `@owasp A04 AC-SEC-PADM-04-05` is in the class block of the pseudo-code; the security test TC-TEN01-004-S06 of AC-SEC-PADM-04-06 passes and `@owasp A08 AC-SEC-PADM-04-06` is in the class block of the pseudo-code; the security test TC-TEN01-004-S04 of AC-SEC-PADM-04-04 passes and `@owasp A09 AC-SEC-PADM-04-04` is in the class block of the pseudo-code; the security test TC-TEN01-004-S07 of AC-SEC-PADM-04-07 passes and `@owasp A10 AC-SEC-PADM-04-07` is in the class block of the pseudo-code |

### ST-TEN01-004-BE-01 - TenantOnboardingController (controller)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts |
| Classes and methods | `TenantOnboardingController`: createTenant(), listTenants(), getTenant(), requestTenantDeletion(), cancelTenantDeletion(), reactivateTenant(), suspendTenant() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-PADM-04-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (call the shared class, do not rebuild it); A01 · AC-SEC-PADM-04-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it) |
| Depends on | ST-TEN01-004-BE-02, AccessGuard.canActivate, RequestValidator.validate, AccessGuard (Security Baseline epic), TenantScopeFilter (Security Baseline epic) |
| Test first | TC-TEN01-004-S01, TC-TEN01-004-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-TEN01-004-S01, TC-TEN01-004-S02 pass; the class is under its size limits; the trace tags name story US-TEN01-004 and the contracts; the security test TC-TEN01-004-S01 of AC-SEC-PADM-04-01 passes and `@owasp A01 AC-SEC-PADM-04-01` is in the class block of the pseudo-code; the security test TC-TEN01-004-S02 of AC-SEC-PADM-04-02 passes and `@owasp A01 AC-SEC-PADM-04-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PADM-04-01 | TC-TEN01-004-S01 | ST-TEN01-004-BE-01 | backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-02 | TC-TEN01-004-S02 | ST-TEN01-004-BE-01 | backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-03 | TC-TEN01-004-S03 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-04 | TC-TEN01-004-S04 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-05 | TC-TEN01-004-S05 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-06 | TC-TEN01-004-S06 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-SEC-PADM-04-07 | TC-TEN01-004-S07 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-TEN-01 | TC-TEN01-004-J01, TC-TEN01-004-P01 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |
| AC-TEN-02 | TC-TEN01-004-J02, TC-TEN01-004-P02 | ST-TEN01-004-BE-02 | backend/libs/tenancy/src/services/tenant-onboarding.service.ts | LLD EPIC-TEN-01 section 6.4 |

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