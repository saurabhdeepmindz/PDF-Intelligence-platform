# Sub-tasks - US-IDN01-009 Role-based access control: server rules

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-IDN01-009 - Role-based access control: server rules (Backend) |
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Built from | Story set v0.1, LLD EPIC-IDN-01 v0.1 section 6.9, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03, ST-IDN01-009-BE-04, ST-IDN01-009-BE-05) |
| Contracts | owns API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07, API-ACC-01, API-ACC-02, API-ACC-03; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-IDN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Jest case | pytest case | Made to pass by |
|---|---|---|---|---|
| IDN01-009-A01 | AC-SEC-PADM-07-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ... | TC-IDN01-009-S01 (security suite) | - | ST-IDN01-009-BE-01 |
| IDN01-009-A02 | AC-SEC-PADM-07-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-009-S02 (security suite) | - | ST-IDN01-009-BE-01 |
| IDN01-009-A03 | AC-SEC-PADM-07-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-IDN01-009-S03 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A04 | AC-SEC-PADM-07-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-IDN01-009-S04 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A05 | AC-SEC-PADM-07-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-IDN01-009-S05 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A06 | AC-SEC-TADM-07-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ... | TC-IDN01-009-S06 (security suite) | - | ST-IDN01-009-BE-01 |
| IDN01-009-A07 | AC-SEC-TADM-07-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-009-S07 (security suite) | - | ST-IDN01-009-BE-01 |
| IDN01-009-A08 | AC-SEC-TADM-07-03: Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or ... | TC-IDN01-009-S08 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A09 | AC-SEC-TADM-07-04: Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is ... | TC-IDN01-009-S09 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A10 | AC-SEC-TADM-07-05: Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the ... | TC-IDN01-009-S10 (security suite) | - | ST-IDN01-009-BE-02 |
| IDN01-009-A11 | AC-IDN-06: Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, the ... | TC-IDN01-009-J01 | TC-IDN01-009-P01 | ST-IDN01-009-BE-02 |
| IDN01-009-A12 | AC-IDN-07: Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, a ... | TC-IDN01-009-J02 | TC-IDN01-009-P02 | ST-IDN01-009-BE-02 |
| IDN01-009-A13 | AC-IDN-08: Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, ... | TC-IDN01-009-J03 | TC-IDN01-009-P03 | ST-IDN01-009-BE-02 |
| IDN01-009-A14 | AC-SEC-IDN-05: Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when a role is removed or changed, or acc... | TC-IDN01-009-S11 (security suite) | - | ST-IDN01-009-BE-05 |

Contract tests: TC-IDN01-009-C04 (API-ACC-04, pytest), TC-IDN01-009-C05 (API-ACC-05, pytest), TC-IDN01-009-C06 (API-ACC-06, pytest), TC-IDN01-009-C07 (API-ACC-07, pytest), TC-IDN01-009-C01 (API-ACC-01, pytest), TC-IDN01-009-C02 (API-ACC-02, pytest), TC-IDN01-009-C03 (API-ACC-03, pytest).

## 3. What must exist first

Shared classes from the Security Baseline epic. The cards call them and do not rebuild them. Until they exist, a stand-in with the same method keeps the work moving.

| Class | Built by sub-task | Used by cards |
|---|---|---|
| AccessGuard | ST-PLT00-001-BE-03 | ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03 |
| AuditWriter | ST-PLT00-004-BE-03 | ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03 |
| IdempotencyInterceptor | ST-PLT00-006-BE-04 | ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03 |
| RequestValidator | ST-PLT00-002-BE-03 | ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03 |
| TenantScopeFilter | ST-PLT00-001-BE-04 | ST-IDN01-009-BE-01, ST-IDN01-009-BE-02, ST-IDN01-009-BE-03 |

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-IDN01-009-BE-04 | own unit tests of the class | `RoleBasedAccessControlDto`: one request and one response shape per contract |
| 2 | ST-IDN01-009-BE-03 | own unit tests of the class | `RoleBasedAccessControlRepository`: find(), list(), save(), remove() (the only code that ... |
| 3 | ST-IDN01-009-BE-02 | TC-IDN01-009-S03, TC-IDN01-009-S04, TC-IDN01-009-S05, TC-IDN01-009-S08 | `RoleBasedAccessControlService`: listRoles(), createRole(), updateRole(), deleteRole(), ... |
| 4 | ST-IDN01-009-BE-05 | TC-IDN01-009-S11 | `RoleBasedAccessControlService`: setUserRoles(), deleteRole() - After the commit of a role change, role removal or suspension, end the user's open session... |
| 5 | ST-IDN01-009-BE-01 | TC-IDN01-009-S01, TC-IDN01-009-S02, TC-IDN01-009-S06, TC-IDN01-009-S07 | `RoleBasedAccessControlController`: listRoles(), createRole(), updateRole(), ... |

The last card, ST-IDN01-009-BE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-IDN01-009-BE-04 - RoleBasedAccessControlDto (dto)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/apps/platform-api/src/dtos/identity/role-based-access-control.dto.ts |
| Classes and methods | `RoleBasedAccessControlDto`: one request and one response shape per contract |
| What to do | Write one request and one response shape per contract, with the validation rules of the contract (type, length, format, unknown fields refused). |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/dtos/identity/role-based-access-control.dto.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-009 and the contracts |

### ST-IDN01-009-BE-03 - RoleBasedAccessControlRepository (repo)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/identity/src/repositories/role-based-access-control/contract.ts, database.ts, index.ts |
| Classes and methods | `RoleBasedAccessControlRepository`: find(), list(), save(), remove() (the only code that touches PostgreSQL, rule B5) |
| What to do | Write the contract, the database implementation and the door. This is the only code that touches PostgreSQL; every query carries the tenant identifier; use parameters, never text joined into a statement. |
| Depends on | none inside this story |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/repositories/role-based-access-control/contract.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-009 and the contracts |

### ST-IDN01-009-BE-02 - RoleBasedAccessControlService (service)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/libs/identity/src/services/role-based-access-control.service.ts |
| Classes and methods | `RoleBasedAccessControlService`: listRoles(), createRole(), updateRole(), deleteRole(), listUsers(), getUser(), setUserRoles() |
| What to do | Write the use cases: listRoles: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; createRole: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; updateRole: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; deleteRole: Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry; listUsers: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result; getUser: Guard checks role and tenant; validator checks every field; apply the rules of the story; read only this tenant's rows and page the result. Keep each method under 30 lines and the class under 250. |
| OWASP | A03 · AC-SEC-PADM-07-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A03 · AC-SEC-TADM-07-03 · Given any field or search box on this screen, when text with quotes, comment marks, statement separators or ... (call the shared class, do not rebuild it); A04 · AC-SEC-PADM-07-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A04 · AC-SEC-TADM-07-05 · Given the same create or change request sent twice (double click or retry), when the second request arrives, ... (call the shared class, do not rebuild it); A09 · AC-SEC-PADM-07-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it); A09 · AC-SEC-TADM-07-04 · Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this ... (call the shared class, do not rebuild it) |
| Depends on | ST-IDN01-009-BE-03, ST-IDN01-009-BE-04, AccessGuard.canActivate, AuditWriter.write, AuditWriter (Security Baseline epic), IdempotencyInterceptor (Security Baseline epic), RequestValidator (Security Baseline epic) |
| Test first | TC-IDN01-009-S03, TC-IDN01-009-S04, TC-IDN01-009-S05, TC-IDN01-009-S08, TC-IDN01-009-S09, TC-IDN01-009-S10 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/role-based-access-control.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: make the second write fail and show the first is undone; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-009-S03, TC-IDN01-009-S04, TC-IDN01-009-S05, TC-IDN01-009-S08, TC-IDN01-009-S09, TC-IDN01-009-S10 pass; the class is under its size limits; the trace tags name story US-IDN01-009 and the contracts; the security test TC-IDN01-009-S03 of AC-SEC-PADM-07-03 passes and `@owasp A03 AC-SEC-PADM-07-03` is in the class block of the pseudo-code; the security test TC-IDN01-009-S08 of AC-SEC-TADM-07-03 passes and `@owasp A03 AC-SEC-TADM-07-03` is in the class block of the pseudo-code; the security test TC-IDN01-009-S05 of AC-SEC-PADM-07-05 passes and `@owasp A04 AC-SEC-PADM-07-05` is in the class block of the pseudo-code; the security test TC-IDN01-009-S10 of AC-SEC-TADM-07-05 passes and `@owasp A04 AC-SEC-TADM-07-05` is in the class block of the pseudo-code; the security test TC-IDN01-009-S04 of AC-SEC-PADM-07-04 passes and `@owasp A09 AC-SEC-PADM-07-04` is in the class block of the pseudo-code; the security test TC-IDN01-009-S09 of AC-SEC-TADM-07-04 passes and `@owasp A09 AC-SEC-TADM-07-04` is in the class block of the pseudo-code |

### ST-IDN01-009-BE-05 - RoleBasedAccessControlService (service)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | backend/libs/identity/src/services/role-based-access-control.service.ts |
| Classes and methods | `RoleBasedAccessControlService`: setUserRoles(), deleteRole() (new step in an existing class) |
| What to do | After the commit of a role change, role removal or suspension, end the user's open sessions through SessionEndService.end, published by AfterCommitPublisher.publish (AC-SEC-IDN-05). Keep each method under 30 lines and the class under 250. |
| OWASP | A07 · AC-SEC-IDN-05 · Given a role removed from a user, a changed role set or a suspended access, when the change is saved, then every open session of the user ends at once (when a role is removed or changed, or access is suspended, every open session of the user ends at once (the shared control is built by SessionEndService.end of EPIC-PLT-00, AC-SEC-PLT-60; this card calls it, do not rebuild it)) |
| Depends on | ST-IDN01-009-BE-02, SessionEndService.end (Security Baseline epic), AfterCommitPublisher.publish (Security Baseline epic) |
| Test first | TC-IDN01-009-S11 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/libs/identity/src/services/role-based-access-control.service.ts` (status pseudo; edited 13 Dec 2026). Keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (no identifier in a path in this card); Rollback test: force a rollback of the role change and show no session was ended; Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: a call that arrives after the session already ended is refused and writes no second audit entry |
| Done when | TC-IDN01-009-S11 pass; the class is under its size limits; the trace tags name story US-IDN01-009 and criterion AC-SEC-IDN-05 |

### ST-IDN01-009-BE-01 - RoleBasedAccessControlController (controller)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts |
| Classes and methods | `RoleBasedAccessControlController`: listRoles(), createRole(), updateRole(), deleteRole(), listUsers(), getUser(), setUserRoles() |
| What to do | Add the thin routes of the class: for each route use the guard, the request shape (DTO) and exactly one service call; map service errors to the standard error; no rule or query here. |
| OWASP | A01 · AC-SEC-PADM-07-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), ... (call the shared class, do not rebuild it); A01 · AC-SEC-PADM-07-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it); A01 · AC-SEC-TADM-07-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), ... (call the shared class, do not rebuild it); A01 · AC-SEC-TADM-07-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (call the shared class, do not rebuild it) |
| Depends on | ST-IDN01-009-BE-02, AccessGuard.canActivate, RequestValidator.validate, AccessGuard (Security Baseline epic), TenantScopeFilter (Security Baseline epic) |
| Test first | TC-IDN01-009-S01, TC-IDN01-009-S02, TC-IDN01-009-S06, TC-IDN01-009-S07 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: the shared pipe refuses a bad identifier; the route is added to the hostile-input sweep and the company-scope manifest; Rollback test: not applicable (no multi-row write in this card); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-009-S01, TC-IDN01-009-S02, TC-IDN01-009-S06, TC-IDN01-009-S07 pass; the class is under its size limits; the trace tags name story US-IDN01-009 and the contracts; the security test TC-IDN01-009-S01 of AC-SEC-PADM-07-01 passes and `@owasp A01 AC-SEC-PADM-07-01` is in the class block of the pseudo-code; the security test TC-IDN01-009-S02 of AC-SEC-PADM-07-02 passes and `@owasp A01 AC-SEC-PADM-07-02` is in the class block of the pseudo-code; the security test TC-IDN01-009-S06 of AC-SEC-TADM-07-01 passes and `@owasp A01 AC-SEC-TADM-07-01` is in the class block of the pseudo-code; the security test TC-IDN01-009-S07 of AC-SEC-TADM-07-02 passes and `@owasp A01 AC-SEC-TADM-07-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-PADM-07-01 | TC-IDN01-009-S01 | ST-IDN01-009-BE-01 | backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-PADM-07-02 | TC-IDN01-009-S02 | ST-IDN01-009-BE-01 | backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-PADM-07-03 | TC-IDN01-009-S03 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-PADM-07-04 | TC-IDN01-009-S04 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-PADM-07-05 | TC-IDN01-009-S05 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-TADM-07-01 | TC-IDN01-009-S06 | ST-IDN01-009-BE-01 | backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-TADM-07-02 | TC-IDN01-009-S07 | ST-IDN01-009-BE-01 | backend/apps/platform-api/src/controllers/identity/role-based-access-control.controller.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-TADM-07-03 | TC-IDN01-009-S08 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-TADM-07-04 | TC-IDN01-009-S09 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-TADM-07-05 | TC-IDN01-009-S10 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-IDN-06 | TC-IDN01-009-J01, TC-IDN01-009-P01 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-IDN-07 | TC-IDN01-009-J02, TC-IDN01-009-P02 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-IDN-08 | TC-IDN01-009-J03, TC-IDN01-009-P03 | ST-IDN01-009-BE-02 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |
| AC-SEC-IDN-05 | TC-IDN01-009-S11 | ST-IDN01-009-BE-05 | backend/libs/identity/src/services/role-based-access-control.service.ts | LLD EPIC-IDN-01 section 6.9 |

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
| 0.1 | 13 Dec 2026 | Session-end change (no version change): ST-IDN01-009-BE-05 added for AC-SEC-IDN-05 |
