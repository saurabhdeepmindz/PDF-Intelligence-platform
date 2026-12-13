# Sub-tasks - US-IDN01-002 Users and Roles screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-IDN01-002 - Users and Roles screen (Frontend) |
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Built from | Story set v0.1, LLD EPIC-IDN-01 v0.1 section 6.2, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 5 (ST-IDN01-002-FE-01, ST-IDN01-002-FE-02, ST-IDN01-002-FE-03, ST-IDN01-002-FE-04, ST-IDN01-002-FE-05) |
| Contracts | owns none; uses API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-IDN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| IDN01-002-A01 | AC-PADM-07-01: Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Add user; then side panel with ... | TC-IDN01-002-J01 | TC-IDN01-002-E01 | ST-IDN01-002-FE-01 |
| IDN01-002-A02 | AC-PADM-07-02: Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Change role / Suspend access / Send ... | TC-IDN01-002-J02 | TC-IDN01-002-E02 | ST-IDN01-002-FE-01 |
| IDN01-002-A03 | AC-PADM-07-03: Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Roles tab: New custom role; then ... | TC-IDN01-002-J03 | TC-IDN01-002-E03 | ST-IDN01-002-FE-01 |
| IDN01-002-A04 | AC-PADM-07-04: Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Search, Role and Status filters, ... | TC-IDN01-002-J04 | TC-IDN01-002-E04 | ST-IDN01-002-FE-01 |
| IDN01-002-A05 | AC-PADM-07-05: Given the Users and Roles screen is open for an allowed role; then host role mapping (Tab): Maps each role of the consuming application to platform ... | TC-IDN01-002-J05 | TC-IDN01-002-E05 | ST-IDN01-002-FE-01 |
| IDN01-002-A06 | AC-PADM-07-06: Given the Users and Roles screen is open for an allowed role; then tenant picker (Selector): Platform administrator only: chooses which tenant's ... | TC-IDN01-002-J06 | TC-IDN01-002-E06 | ST-IDN01-002-FE-01 |
| IDN01-002-A07 | AC-PADM-07-07: Given the Users and Roles screen is open for an allowed role; then unmapped roles (Note): An unmapped host role gets only the minimum rights; a ... | TC-IDN01-002-J07 | TC-IDN01-002-E07 | ST-IDN01-002-FE-01 |
| IDN01-002-A08 | AC-SEC-PADM-07-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ... | TC-IDN01-002-S01 (security suite) | - | ST-IDN01-002-FE-01 |
| IDN01-002-A09 | AC-SEC-PADM-07-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-002-S02 (security suite) | - | ST-IDN01-002-FE-01 |
| IDN01-002-A10 | AC-SEC-PADM-07-06: Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, ... | TC-IDN01-002-S03 (security suite) | - | ST-IDN01-002-FE-01 |
| IDN01-002-A11 | AC-PADM-07-08: Given the Users and Roles screen is open for an allowed role; then session notice (Note): The confirm dialog for Change role and Suspend access says that t... | TC-IDN01-002-J08 | TC-IDN01-002-E08 | ST-IDN01-002-FE-05 |

Contract tests: TC-IDN01-002-C13 (API-ACC-13, Playwright), TC-IDN01-002-C14 (API-ACC-14, Playwright), TC-IDN01-002-C01 (API-ACC-01, Playwright), TC-IDN01-002-C02 (API-ACC-02, Playwright), TC-IDN01-002-C03 (API-ACC-03, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-IDN01-002-FE-04 | own unit tests of the class | `UsersAndRolesSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-IDN01-002-FE-03 | own unit tests of the class | `UsersAndRolesService`: one method per contract used (getHostRoleMap, setHostRoleMap, ... |
| 3 | ST-IDN01-002-FE-02 | own unit tests of the class | `useUsersAndRoles`: load(), submit(), reset() |
| 4 | ST-IDN01-002-FE-05 | TC-IDN01-002-J08, TC-IDN01-002-E08 | `UsersAndRolesPage`: showSessionEndNotice() - In the confirm dialog of Change role and Suspend access, say that the user's open sessions... |
| 5 | ST-IDN01-002-FE-01 | TC-IDN01-002-J01, TC-IDN01-002-J02, TC-IDN01-002-J03, TC-IDN01-002-J04 | `UsersAndRolesPage`: render(), handleUsers(), handleRoles(), handleHostRoleMapping(), ... |

The last card, ST-IDN01-002-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-IDN01-002-FE-04 - UsersAndRolesSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/schemas/usersandroles.schema.ts |
| Classes and methods | `UsersAndRolesSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-07-users-and-roles.html states: Users, Platform (own staff), Roles, Edit a custom role, Host role mapping, Add a user, Change a role, Remove a user, Right refused, No users yet, Tenant suspended; UX tests: UX-PADM-07-01, UX-PADM-07-02, UX-PADM-07-03, UX-PADM-07-04, UX-PADM-07-05, UX-PADM-07-06, UX-PADM-07-07, UX-PADM-07-08, UX-PADM-07-09, UX-PADM-07-10, UX-PADM-07-11 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/schemas/usersandroles.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-002 and the contracts |

### ST-IDN01-002-FE-03 - UsersAndRolesService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/services/usersandroles.service.ts |
| Classes and methods | `UsersAndRolesService`: one method per contract used (getHostRoleMap, setHostRoleMap, listUsers, getUser, setUserRoles) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-IDN01-002-FE-04, API-ACC-13, API-ACC-14, API-ACC-01, API-ACC-02, API-ACC-03 |
| HF reference | HF-PADM-07-users-and-roles.html states: Users, Platform (own staff), Roles, Edit a custom role, Host role mapping, Add a user, Change a role, Remove a user, Right refused, No users yet, Tenant suspended; UX tests: UX-PADM-07-01, UX-PADM-07-02, UX-PADM-07-03, UX-PADM-07-04, UX-PADM-07-05, UX-PADM-07-06, UX-PADM-07-07, UX-PADM-07-08, UX-PADM-07-09, UX-PADM-07-10, UX-PADM-07-11 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/services/usersandroles.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-002 and the contracts |

### ST-IDN01-002-FE-02 - useUsersAndRoles (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/hooks/useUsersAndRoles.ts |
| Classes and methods | `useUsersAndRoles`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-IDN01-002-FE-03 |
| HF reference | HF-PADM-07-users-and-roles.html states: Users, Platform (own staff), Roles, Edit a custom role, Host role mapping, Add a user, Change a role, Remove a user, Right refused, No users yet, Tenant suspended; UX tests: UX-PADM-07-01, UX-PADM-07-02, UX-PADM-07-03, UX-PADM-07-04, UX-PADM-07-05, UX-PADM-07-06, UX-PADM-07-07, UX-PADM-07-08, UX-PADM-07-09, UX-PADM-07-10, UX-PADM-07-11 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/hooks/useUsersAndRoles.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-002 and the contracts |

### ST-IDN01-002-FE-05 - UsersAndRolesPage (page)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx |
| Classes and methods | `UsersAndRolesPage`: showSessionEndNotice() (new step in an existing class) |
| What to do | In the confirm dialog of Change role and Suspend access, say that the user's open sessions end immediately (AC-PADM-07-08). Keep each method under 30 lines and the class under 250. |
| OWASP | A07 · AC-PADM-07-08 · the dialog tells the administrator that the user's open sessions end immediately (the shared control is built by SessionEndService.end of EPIC-PLT-00, AC-SEC-PLT-60; this card only shows the notice) |
| Depends on | ST-IDN01-002-FE-02 |
| HF reference | HF-PADM-07-users-and-roles.html state: Change a role (the notice sits in the confirm dialog of the existing states Change a role and Remove a user); no new UX test; the page's UX spec stays with ST-IDN01-002-FE-01 |
| Test first | TC-IDN01-002-J08, TC-IDN01-002-E08 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx` (status pseudo; edited 13 Dec 2026). Keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (the dialog has no code, password or e-mail field); Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-002-J08, TC-IDN01-002-E08 pass; the class is under its size limits; the trace tags name story US-IDN01-002 and criterion AC-PADM-07-08 |

### ST-IDN01-002-FE-01 - UsersAndRolesPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx |
| Classes and methods | `UsersAndRolesPage`: render(), handleUsers(), handleRoles(), handleHostRoleMapping(), handleTenantPicker(), handleCustomRoleRights(), handleUnmappedRoles(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A07 · AC-SEC-PADM-07-06 · Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account ...; A01 · AC-SEC-PADM-07-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), ... (the shared control is built by ST-IDN01-009-BE-01 of US-IDN01-009; this card shows or applies it for this story); A01 · AC-SEC-PADM-07-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-IDN01-009-BE-01 of US-IDN01-009; this card shows or applies it for this story) |
| Depends on | ST-IDN01-002-FE-02 |
| HF reference | HF-PADM-07-users-and-roles.html states: Users, Platform (own staff), Roles, Edit a custom role, Host role mapping, Add a user, Change a role, Remove a user, Right refused, No users yet, Tenant suspended; UX tests: UX-PADM-07-01, UX-PADM-07-02, UX-PADM-07-03, UX-PADM-07-04, UX-PADM-07-05, UX-PADM-07-06, UX-PADM-07-07, UX-PADM-07-08, UX-PADM-07-09, UX-PADM-07-10, UX-PADM-07-11 (this card owns the UX spec of the page) |
| Test first | TC-IDN01-002-J01/TC-IDN01-002-E01, TC-IDN01-002-J02/TC-IDN01-002-E02, TC-IDN01-002-J03/TC-IDN01-002-E03, TC-IDN01-002-J04/TC-IDN01-002-E04, TC-IDN01-002-J05/TC-IDN01-002-E05, TC-IDN01-002-J06/TC-IDN01-002-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-002-J01/TC-IDN01-002-E01, TC-IDN01-002-J02/TC-IDN01-002-E02, TC-IDN01-002-J03/TC-IDN01-002-E03, TC-IDN01-002-J04/TC-IDN01-002-E04, TC-IDN01-002-J05/TC-IDN01-002-E05, TC-IDN01-002-J06/TC-IDN01-002-E06 pass; the class is under its size limits; the trace tags name story US-IDN01-002 and the contracts; the security test TC-IDN01-002-S03 of AC-SEC-PADM-07-06 passes and `@owasp A07 AC-SEC-PADM-07-06` is in the class block of the pseudo-code; the security test TC-IDN01-002-S01 of AC-SEC-PADM-07-01 passes and `@owasp A01 AC-SEC-PADM-07-01` is in the class block of the pseudo-code; the security test TC-IDN01-002-S02 of AC-SEC-PADM-07-02 passes and `@owasp A01 AC-SEC-PADM-07-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-07-01 | TC-IDN01-002-J01, TC-IDN01-002-E01 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-02 | TC-IDN01-002-J02, TC-IDN01-002-E02 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-03 | TC-IDN01-002-J03, TC-IDN01-002-E03 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-04 | TC-IDN01-002-J04, TC-IDN01-002-E04 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-05 | TC-IDN01-002-J05, TC-IDN01-002-E05 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-06 | TC-IDN01-002-J06, TC-IDN01-002-E06 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-07 | TC-IDN01-002-J07, TC-IDN01-002-E07 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-SEC-PADM-07-01 | TC-IDN01-002-S01 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-SEC-PADM-07-02 | TC-IDN01-002-S02 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-SEC-PADM-07-06 | TC-IDN01-002-S03 | ST-IDN01-002-FE-01 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |
| AC-PADM-07-08 | TC-IDN01-002-J08, TC-IDN01-002-E08 | ST-IDN01-002-FE-05 | frontend/src/features/access/components/UsersAndRolesPage/UsersAndRolesPage.tsx | LLD EPIC-IDN-01 section 6.2 |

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
| HF fidelity | The full inventory of what the HF page shows (check-hf-fidelity) is not run; the cards name the HF file and states. | {blue}Run it before the sprint{/blue} | Open |

## 9. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the story, the LLD slice and the control table; for review |
| 0.1 | 13 Dec 2026 | Session-end change (no version change): ST-IDN01-002-FE-05 added for AC-PADM-07-08 |
