# Sub-tasks - US-IDN01-003 Sign-in and Application Keys screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-IDN01-003 - Sign-in and Application Keys screen (Frontend) |
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Built from | Story set v0.1, LLD EPIC-IDN-01 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-IDN01-003-FE-01, ST-IDN01-003-FE-02, ST-IDN01-003-FE-03, ST-IDN01-003-FE-04) |
| Contracts | owns none; uses API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-IDN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| IDN01-003-A01 | AC-PADM-08-01: Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Tabs Application keys ... | TC-IDN01-003-J01 | TC-IDN01-003-E01 | ST-IDN01-003-FE-01 |
| IDN01-003-A02 | AC-PADM-08-02: Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: New key; then drawer ... | TC-IDN01-003-J02 | TC-IDN01-003-E02 | ST-IDN01-003-FE-01 |
| IDN01-003-A03 | AC-PADM-08-03: Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Cancel key; then ... | TC-IDN01-003-J03 | TC-IDN01-003-E03 | ST-IDN01-003-FE-01 |
| IDN01-003-A04 | AC-PADM-08-04: Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Single sign-in Save / ... | TC-IDN01-003-J04 | TC-IDN01-003-E04 | ST-IDN01-003-FE-01 |
| IDN01-003-A05 | AC-PADM-08-05: Given the Sign-in and Application Keys screen is open for an allowed role; then last used (Column): Shows when each key was last used. | TC-IDN01-003-J05 | TC-IDN01-003-E05 | ST-IDN01-003-FE-01 |
| IDN01-003-A06 | AC-PADM-08-06: Given the Sign-in and Application Keys screen is open for an allowed role; then application name (Field): Keys are issued per tenant and per ... | TC-IDN01-003-J06 | TC-IDN01-003-E06 | ST-IDN01-003-FE-01 |
| IDN01-003-A07 | AC-PADM-08-07: Given the Sign-in and Application Keys screen is open for an allowed role; then method (Choice): Access key, client credential or signed request. | TC-IDN01-003-J07 | TC-IDN01-003-E07 | ST-IDN01-003-FE-01 |
| IDN01-003-A08 | AC-PADM-08-08: Given the Sign-in and Application Keys screen is open for an allowed role; then allowed operations and expiry (Fields): Optional list of operations ... | TC-IDN01-003-J08 | TC-IDN01-003-E08 | ST-IDN01-003-FE-01 |
| IDN01-003-A09 | AC-SEC-PADM-08-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ... | TC-IDN01-003-S01 (security suite) | - | ST-IDN01-003-FE-01 |
| IDN01-003-A10 | AC-SEC-PADM-08-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-003-S02 (security suite) | - | ST-IDN01-003-FE-01 |
| IDN01-003-A11 | AC-SEC-PADM-08-06: Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | TC-IDN01-003-S03 (security suite) | - | ST-IDN01-003-FE-01 |
| IDN01-003-A12 | AC-SEC-PADM-08-08: Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, ... | TC-IDN01-003-S04 (security suite) | - | ST-IDN01-003-FE-01 |

Contract tests: TC-IDN01-003-C08 (API-ACC-08, Playwright), TC-IDN01-003-C04 (API-ACC-04, Playwright), TC-IDN01-003-C05 (API-ACC-05, Playwright), TC-IDN01-003-C06 (API-ACC-06, Playwright), TC-IDN01-003-C07 (API-ACC-07, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-IDN01-003-FE-04 | own unit tests of the class | `SignInAndApplicationKeysSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-IDN01-003-FE-03 | own unit tests of the class | `SignInAndApplicationKeysService`: one method per contract used (listPermissions, ... |
| 3 | ST-IDN01-003-FE-02 | own unit tests of the class | `useSignInAndApplicationKeys`: load(), submit(), reset() |
| 4 | ST-IDN01-003-FE-01 | TC-IDN01-003-J01, TC-IDN01-003-J02, TC-IDN01-003-J03, TC-IDN01-003-J04 | `SignInAndApplicationKeysPage`: render(), handleApplicationKeys(), handleSingleSignIn(), ... |

The last card, ST-IDN01-003-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-IDN01-003-FE-04 - SignInAndApplicationKeysSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/schemas/signinandapplicationkeys.schema.ts |
| Classes and methods | `SignInAndApplicationKeysSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key, No keys yet, Sign-in test failed; UX tests: UX-PADM-08-01, UX-PADM-08-02, UX-PADM-08-03, UX-PADM-08-04, UX-PADM-08-05, UX-PADM-08-06, UX-PADM-08-07, UX-PADM-08-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/schemas/signinandapplicationkeys.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: a call that arrives after the user ended the session is refused |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-003 and the contracts |

### ST-IDN01-003-FE-03 - SignInAndApplicationKeysService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/services/signinandapplicationkeys.service.ts |
| Classes and methods | `SignInAndApplicationKeysService`: one method per contract used (listPermissions, listRoles, createRole, updateRole, deleteRole) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-IDN01-003-FE-04, API-ACC-08, API-ACC-04, API-ACC-05, API-ACC-06, API-ACC-07 |
| HF reference | HF-PADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key, No keys yet, Sign-in test failed; UX tests: UX-PADM-08-01, UX-PADM-08-02, UX-PADM-08-03, UX-PADM-08-04, UX-PADM-08-05, UX-PADM-08-06, UX-PADM-08-07, UX-PADM-08-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/services/signinandapplicationkeys.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: a call that arrives after the user ended the session is refused |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-003 and the contracts |

### ST-IDN01-003-FE-02 - useSignInAndApplicationKeys (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/hooks/useSignInAndApplicationKeys.ts |
| Classes and methods | `useSignInAndApplicationKeys`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-IDN01-003-FE-03 |
| HF reference | HF-PADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key, No keys yet, Sign-in test failed; UX tests: UX-PADM-08-01, UX-PADM-08-02, UX-PADM-08-03, UX-PADM-08-04, UX-PADM-08-05, UX-PADM-08-06, UX-PADM-08-07, UX-PADM-08-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/hooks/useSignInAndApplicationKeys.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: a call that arrives after the user ended the session is refused |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-003 and the contracts |

### ST-IDN01-003-FE-01 - SignInAndApplicationKeysPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx |
| Classes and methods | `SignInAndApplicationKeysPage`: render(), handleApplicationKeys(), handleSingleSignIn(), handleLastUsed(), handleApplicationName(), handleMethod(), handleAllowedOperationsAndExpiry(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A02 · AC-SEC-PADM-08-06 · Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then ...; A07 · AC-SEC-PADM-08-08 · Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account ...; A01 · AC-SEC-PADM-08-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), ... (the shared control is built by ST-IDN01-008-BE-01 of US-IDN01-008; this card shows or applies it for this story); A01 · AC-SEC-PADM-08-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-IDN01-008-BE-01 of US-IDN01-008; this card shows or applies it for this story) |
| Depends on | ST-IDN01-003-FE-02 |
| HF reference | HF-PADM-08-sign-in-and-application-keys.html states: Application keys, New key, Key created, Single sign-in, Cancel a key, Expired key, No keys yet, Sign-in test failed; UX tests: UX-PADM-08-01, UX-PADM-08-02, UX-PADM-08-03, UX-PADM-08-04, UX-PADM-08-05, UX-PADM-08-06, UX-PADM-08-07, UX-PADM-08-08 (this card owns the UX spec of the page) |
| Test first | TC-IDN01-003-J01/TC-IDN01-003-E01, TC-IDN01-003-J02/TC-IDN01-003-E02, TC-IDN01-003-J03/TC-IDN01-003-E03, TC-IDN01-003-J04/TC-IDN01-003-E04, TC-IDN01-003-J05/TC-IDN01-003-E05, TC-IDN01-003-J06/TC-IDN01-003-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: a call that arrives after the user ended the session is refused |
| Done when | TC-IDN01-003-J01/TC-IDN01-003-E01, TC-IDN01-003-J02/TC-IDN01-003-E02, TC-IDN01-003-J03/TC-IDN01-003-E03, TC-IDN01-003-J04/TC-IDN01-003-E04, TC-IDN01-003-J05/TC-IDN01-003-E05, TC-IDN01-003-J06/TC-IDN01-003-E06 pass; the class is under its size limits; the trace tags name story US-IDN01-003 and the contracts; the security test TC-IDN01-003-S03 of AC-SEC-PADM-08-06 passes and `@owasp A02 AC-SEC-PADM-08-06` is in the class block of the pseudo-code; the security test TC-IDN01-003-S04 of AC-SEC-PADM-08-08 passes and `@owasp A07 AC-SEC-PADM-08-08` is in the class block of the pseudo-code; the security test TC-IDN01-003-S01 of AC-SEC-PADM-08-01 passes and `@owasp A01 AC-SEC-PADM-08-01` is in the class block of the pseudo-code; the security test TC-IDN01-003-S02 of AC-SEC-PADM-08-02 passes and `@owasp A01 AC-SEC-PADM-08-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-08-01 | TC-IDN01-003-J01, TC-IDN01-003-E01 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-02 | TC-IDN01-003-J02, TC-IDN01-003-E02 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-03 | TC-IDN01-003-J03, TC-IDN01-003-E03 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-04 | TC-IDN01-003-J04, TC-IDN01-003-E04 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-05 | TC-IDN01-003-J05, TC-IDN01-003-E05 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-06 | TC-IDN01-003-J06, TC-IDN01-003-E06 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-07 | TC-IDN01-003-J07, TC-IDN01-003-E07 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-PADM-08-08 | TC-IDN01-003-J08, TC-IDN01-003-E08 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-SEC-PADM-08-01 | TC-IDN01-003-S01 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-SEC-PADM-08-02 | TC-IDN01-003-S02 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-SEC-PADM-08-06 | TC-IDN01-003-S03 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |
| AC-SEC-PADM-08-08 | TC-IDN01-003-S04 | ST-IDN01-003-FE-01 | frontend/src/features/access/components/SignInAndApplicationKeysPage/SignInAndApplicationKeysPage.tsx | LLD EPIC-IDN-01 section 6.3 |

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