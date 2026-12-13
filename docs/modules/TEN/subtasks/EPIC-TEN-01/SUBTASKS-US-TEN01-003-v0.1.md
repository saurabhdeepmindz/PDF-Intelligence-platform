# Sub-tasks - US-TEN01-003 Isolation, Keys and Region screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-TEN01-003 - Isolation, Keys and Region screen (Frontend) |
| Epic | EPIC-TEN-01 Tenant management, isolation and regions |
| Built from | Story set v0.1, LLD EPIC-TEN-01 v0.1 section 6.3, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-TEN01-003-FE-01, ST-TEN01-003-FE-02, ST-TEN01-003-FE-03, ST-TEN01-003-FE-04) |
| Contracts | owns none; uses API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-TEN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| TEN01-003-A01 | AC-PADM-06-01: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Isolation tier cards; then show the current tier; ... | TC-TEN01-003-J01 | TC-TEN01-003-E01 | ST-TEN01-003-FE-01 |
| TEN01-003-A02 | AC-PADM-06-02: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Plan a move to another tier; then drawer; planned ... | TC-TEN01-003-J02 | TC-TEN01-003-E02 | ST-TEN01-003-FE-01 |
| TEN01-003-A03 | AC-PADM-06-03: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Add key; then drawer with validation; key shown ... | TC-TEN01-003-J03 | TC-TEN01-003-E03 | ST-TEN01-003-FE-01 |
| TEN01-003-A04 | AC-PADM-06-04: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Test / Withdraw / Supply again; then test toast; ... | TC-TEN01-003-J04 | TC-TEN01-003-E04 | ST-TEN01-003-FE-01 |
| TEN01-003-A05 | AC-PADM-06-05: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Region and Applies to; then region change asks to ... | TC-TEN01-003-J05 | TC-TEN01-003-E05 | ST-TEN01-003-FE-01 |
| TEN01-003-A06 | AC-PADM-06-06: Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Breadcrumb; then tenants and tenant name (WF-05). | TC-TEN01-003-J06 | TC-TEN01-003-E06 | ST-TEN01-003-FE-01 |
| TEN01-003-A07 | AC-PADM-06-07: Given the Isolation, Keys and Region screen is open for an allowed role; then keys (Table): Encryption and AI provider keys, shown only masked and ... | TC-TEN01-003-J07 | TC-TEN01-003-E07 | ST-TEN01-003-FE-01 |
| TEN01-003-A08 | AC-PADM-06-08: Given the Isolation, Keys and Region screen is open for an allowed role; then test and withdraw (Buttons): A key that fails its test is refused with ... | TC-TEN01-003-J08 | TC-TEN01-003-E08 | ST-TEN01-003-FE-01 |
| TEN01-003-A09 | AC-PADM-06-09: Given the Isolation, Keys and Region screen is open for an allowed role; then data region (Fields): Pins data and processing to a region; shows where ... | TC-TEN01-003-J09 | TC-TEN01-003-E09 | ST-TEN01-003-FE-01 |
| TEN01-003-A10 | AC-SEC-PADM-06-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-TEN01-003-S01 (security suite) | - | ST-TEN01-003-FE-01 |
| TEN01-003-A11 | AC-SEC-PADM-06-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-TEN01-003-S02 (security suite) | - | ST-TEN01-003-FE-01 |
| TEN01-003-A12 | AC-SEC-PADM-06-06: Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is ... | TC-TEN01-003-S03 (security suite) | - | ST-TEN01-003-FE-01 |

Contract tests: TC-TEN01-003-C09 (API-TEN-09, Playwright), TC-TEN01-003-C10 (API-TEN-10, Playwright), TC-TEN01-003-C18 (API-TEN-18, Playwright), TC-TEN01-003-C14 (API-TEN-14, Playwright), TC-TEN01-003-C15 (API-TEN-15, Playwright), TC-TEN01-003-C16 (API-TEN-16, Playwright), TC-TEN01-003-C17 (API-TEN-17, Playwright), TC-TEN01-003-C03 (API-TEN-03, Playwright), TC-TEN01-003-C04 (API-TEN-04, Playwright), TC-TEN01-003-C13 (API-TEN-13, Playwright), TC-TEN01-003-C12 (API-TEN-12, Playwright), TC-TEN01-003-C11 (API-TEN-11, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-TEN01-003-FE-04 | own unit tests of the class | `IsolationKeysAndRegionSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-TEN01-003-FE-03 | own unit tests of the class | `IsolationKeysAndRegionService`: one method per contract used (getCurrentTenant, ... |
| 3 | ST-TEN01-003-FE-02 | own unit tests of the class | `useIsolationKeysAndRegion`: load(), submit(), reset() |
| 4 | ST-TEN01-003-FE-01 | TC-TEN01-003-J01, TC-TEN01-003-J02, TC-TEN01-003-J03, TC-TEN01-003-J04 | `IsolationKeysAndRegionPage`: render(), handleIsolationTier(), handleKeys(), ... |

The last card, ST-TEN01-003-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-TEN01-003-FE-04 - IsolationKeysAndRegionSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/schemas/isolationkeysandregion.schema.ts |
| Classes and methods | `IsolationKeysAndRegionSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-06-isolation-keys-and-region.html states: Overview, Withdraw a key, Add a key, Key test failed, Plan a tier move, Change region; UX tests: UX-PADM-06-01, UX-PADM-06-02, UX-PADM-06-03, UX-PADM-06-04, UX-PADM-06-05, UX-PADM-06-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/schemas/isolationkeysandregion.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-003 and the contracts |

### ST-TEN01-003-FE-03 - IsolationKeysAndRegionService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/services/isolationkeysandregion.service.ts |
| Classes and methods | `IsolationKeysAndRegionService`: one method per contract used (getCurrentTenant, updateCurrentTenant, createTenantExport, listWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace, getTenant, updateTenant, setTenantKeys, setIsolationTier, setTenantRegion) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-TEN01-003-FE-04, API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-14, API-TEN-15, API-TEN-16, API-TEN-17, API-TEN-03, API-TEN-04, API-TEN-13, API-TEN-12, API-TEN-11 |
| HF reference | HF-PADM-06-isolation-keys-and-region.html states: Overview, Withdraw a key, Add a key, Key test failed, Plan a tier move, Change region; UX tests: UX-PADM-06-01, UX-PADM-06-02, UX-PADM-06-03, UX-PADM-06-04, UX-PADM-06-05, UX-PADM-06-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/services/isolationkeysandregion.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-003 and the contracts |

### ST-TEN01-003-FE-02 - useIsolationKeysAndRegion (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/hooks/useIsolationKeysAndRegion.ts |
| Classes and methods | `useIsolationKeysAndRegion`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-TEN01-003-FE-03 |
| HF reference | HF-PADM-06-isolation-keys-and-region.html states: Overview, Withdraw a key, Add a key, Key test failed, Plan a tier move, Change region; UX tests: UX-PADM-06-01, UX-PADM-06-02, UX-PADM-06-03, UX-PADM-06-04, UX-PADM-06-05, UX-PADM-06-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/hooks/useIsolationKeysAndRegion.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-003 and the contracts |

### ST-TEN01-003-FE-01 - IsolationKeysAndRegionPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx |
| Classes and methods | `IsolationKeysAndRegionPage`: render(), handleIsolationTier(), handleKeys(), handleTestAndWithdraw(), handleDataRegion(), handleWithdrawKeyConsequence(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A02 · AC-SEC-PADM-06-06 · Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then ...; A01 · AC-SEC-PADM-06-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (the shared control is built by ST-TEN01-008-BE-01 of US-TEN01-008; this card shows or applies it for this story); A01 · AC-SEC-PADM-06-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-TEN01-008-BE-01 of US-TEN01-008; this card shows or applies it for this story) |
| Depends on | ST-TEN01-003-FE-02 |
| HF reference | HF-PADM-06-isolation-keys-and-region.html states: Overview, Withdraw a key, Add a key, Key test failed, Plan a tier move, Change region; UX tests: UX-PADM-06-01, UX-PADM-06-02, UX-PADM-06-03, UX-PADM-06-04, UX-PADM-06-05, UX-PADM-06-06 (this card owns the UX spec of the page) |
| Test first | TC-TEN01-003-J01/TC-TEN01-003-E01, TC-TEN01-003-J02/TC-TEN01-003-E02, TC-TEN01-003-J03/TC-TEN01-003-E03, TC-TEN01-003-J04/TC-TEN01-003-E04, TC-TEN01-003-J05/TC-TEN01-003-E05, TC-TEN01-003-J06/TC-TEN01-003-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-TEN01-003-J01/TC-TEN01-003-E01, TC-TEN01-003-J02/TC-TEN01-003-E02, TC-TEN01-003-J03/TC-TEN01-003-E03, TC-TEN01-003-J04/TC-TEN01-003-E04, TC-TEN01-003-J05/TC-TEN01-003-E05, TC-TEN01-003-J06/TC-TEN01-003-E06 pass; the class is under its size limits; the trace tags name story US-TEN01-003 and the contracts; the security test TC-TEN01-003-S03 of AC-SEC-PADM-06-06 passes and `@owasp A02 AC-SEC-PADM-06-06` is in the class block of the pseudo-code; the security test TC-TEN01-003-S01 of AC-SEC-PADM-06-01 passes and `@owasp A01 AC-SEC-PADM-06-01` is in the class block of the pseudo-code; the security test TC-TEN01-003-S02 of AC-SEC-PADM-06-02 passes and `@owasp A01 AC-SEC-PADM-06-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-06-01 | TC-TEN01-003-J01, TC-TEN01-003-E01 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-02 | TC-TEN01-003-J02, TC-TEN01-003-E02 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-03 | TC-TEN01-003-J03, TC-TEN01-003-E03 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-04 | TC-TEN01-003-J04, TC-TEN01-003-E04 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-05 | TC-TEN01-003-J05, TC-TEN01-003-E05 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-06 | TC-TEN01-003-J06, TC-TEN01-003-E06 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-07 | TC-TEN01-003-J07, TC-TEN01-003-E07 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-08 | TC-TEN01-003-J08, TC-TEN01-003-E08 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-PADM-06-09 | TC-TEN01-003-J09, TC-TEN01-003-E09 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-SEC-PADM-06-01 | TC-TEN01-003-S01 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-SEC-PADM-06-02 | TC-TEN01-003-S02 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |
| AC-SEC-PADM-06-06 | TC-TEN01-003-S03 | ST-TEN01-003-FE-01 | frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | LLD EPIC-TEN-01 section 6.3 |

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