# Sub-tasks - US-IDN01-001 LGN-01 screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-IDN01-001 - LGN-01 screen (Frontend) |
| Epic | EPIC-IDN-01 Sign-in, users, roles, keys and security settings |
| Built from | Story set v0.1, LLD EPIC-IDN-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-IDN01-001-FE-01, ST-IDN01-001-FE-02, ST-IDN01-001-FE-03, ST-IDN01-001-FE-04) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-IDN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| IDN01-001-A01 | AC-SEC-LGN-01-01: Given a signed-in user whose role is not in the access list of this screen (A3 Platform administrator, A4 Tenant administrator, A1 Consuming ... | TC-IDN01-001-S01 (security suite) | - | ST-IDN01-001-FE-01 |
| IDN01-001-A02 | AC-SEC-LGN-01-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-IDN01-001-S02 (security suite) | - | ST-IDN01-001-FE-01 |

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-IDN01-001-FE-04 | own unit tests of the class | `LGN01Schema`: comfort checks of the fields (the server decides) |
| 2 | ST-IDN01-001-FE-03 | own unit tests of the class | `LGN01Service`: one method per contract used (none) |
| 3 | ST-IDN01-001-FE-02 | own unit tests of the class | `useLGN01`: load(), submit(), reset() |
| 4 | ST-IDN01-001-FE-01 | TC-IDN01-001-S01, TC-IDN01-001-S02 | `LGN01Page`: render(), render(), renderRefusal(), maskSecret(), showLockedState() |

The last card, ST-IDN01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-IDN01-001-FE-04 - LGN01Schema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/schemas/lgn01.schema.ts |
| Classes and methods | `LGN01Schema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-LGN-01-login.html states: Sign in, Sign-in failed, No access, Stronger sign-in needed, Session ended; UX tests: UX-LGN-01-01, UX-LGN-01-02, UX-LGN-01-03, UX-LGN-01-04, UX-LGN-01-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/schemas/lgn01.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-001 and the contracts |

### ST-IDN01-001-FE-03 - LGN01Service (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/services/lgn01.service.ts |
| Classes and methods | `LGN01Service`: one method per contract used (none) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-IDN01-001-FE-04 |
| HF reference | HF-LGN-01-login.html states: Sign in, Sign-in failed, No access, Stronger sign-in needed, Session ended; UX tests: UX-LGN-01-01, UX-LGN-01-02, UX-LGN-01-03, UX-LGN-01-04, UX-LGN-01-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/services/lgn01.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-001 and the contracts |

### ST-IDN01-001-FE-02 - useLGN01 (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/access/hooks/useLGN01.ts |
| Classes and methods | `useLGN01`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-IDN01-001-FE-03 |
| HF reference | HF-LGN-01-login.html states: Sign in, Sign-in failed, No access, Stronger sign-in needed, Session ended; UX tests: UX-LGN-01-01, UX-LGN-01-02, UX-LGN-01-03, UX-LGN-01-04, UX-LGN-01-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/hooks/useLGN01.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-IDN01-001 and the contracts |

### ST-IDN01-001-FE-01 - LGN01Page (page)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | frontend/src/features/access/components/LGN01Page/LGN01Page.tsx |
| Classes and methods | `LGN01Page`: render(), render(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-LGN-01-01 · Given a signed-in user whose role is not in the access list of this screen (A3 Platform administrator, A4 ... (the shared control is built by ST-IDN01-007-BE-01 of US-IDN01-007; this card shows or applies it for this story); A01 · AC-SEC-LGN-01-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-IDN01-007-BE-01 of US-IDN01-007; this card shows or applies it for this story) |
| Depends on | ST-IDN01-001-FE-02 |
| HF reference | HF-LGN-01-login.html states: Sign in, Sign-in failed, No access, Stronger sign-in needed, Session ended; UX tests: UX-LGN-01-01, UX-LGN-01-02, UX-LGN-01-03, UX-LGN-01-04, UX-LGN-01-05 (this card owns the UX spec of the page) |
| Test first | TC-IDN01-001-S01, TC-IDN01-001-S02 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-IDN-01/pseudo-code/frontend/src/features/access/components/LGN01Page/LGN01Page.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-IDN01-001-S01, TC-IDN01-001-S02 pass; the class is under its size limits; the trace tags name story US-IDN01-001 and the contracts; the security test TC-IDN01-001-S01 of AC-SEC-LGN-01-01 passes and `@owasp A01 AC-SEC-LGN-01-01` is in the class block of the pseudo-code; the security test TC-IDN01-001-S02 of AC-SEC-LGN-01-02 passes and `@owasp A01 AC-SEC-LGN-01-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-SEC-LGN-01-01 | TC-IDN01-001-S01 | ST-IDN01-001-FE-01 | frontend/src/features/access/components/LGN01Page/LGN01Page.tsx | LLD EPIC-IDN-01 section 6.1 |
| AC-SEC-LGN-01-02 | TC-IDN01-001-S02 | ST-IDN01-001-FE-01 | frontend/src/features/access/components/LGN01Page/LGN01Page.tsx | LLD EPIC-IDN-01 section 6.1 |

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