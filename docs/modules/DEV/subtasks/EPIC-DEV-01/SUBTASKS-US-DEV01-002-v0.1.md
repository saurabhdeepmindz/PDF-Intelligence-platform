# Sub-tasks - US-DEV01-002 API Versions and Limits screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-DEV01-002 - API Versions and Limits screen (Frontend) |
| Epic | EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients |
| Built from | Story set v0.1, LLD EPIC-DEV-01 v0.1 section 6.2, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-DEV01-002-FE-01, ST-DEV01-002-FE-02, ST-DEV01-002-FE-03, ST-DEV01-002-FE-04) |
| Contracts | owns none; uses API-DEV-03, API-DEV-04 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-DEV-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| DEV01-002-A01 | AC-PADM-21-01: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Tabs Versions / Rate limits; then switch tab. | TC-DEV01-002-J01 | TC-DEV01-002-E01 | ST-DEV01-002-FE-01 |
| DEV01-002-A02 | AC-PADM-21-02: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Add a version; then drawer with version name (format and ... | TC-DEV01-002-J02 | TC-DEV01-002-E02 | ST-DEV01-002-FE-01 |
| DEV01-002-A03 | AC-PADM-21-03: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Change log; then drawer with sample change-log entries. | TC-DEV01-002-J03 | TC-DEV01-002-E03 | ST-DEV01-002-FE-01 |
| DEV01-002-A04 | AC-PADM-21-04: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Row menu > Deprecate this version; then confirm, then ... | TC-DEV01-002-J04 | TC-DEV01-002-E04 | ST-DEV01-002-FE-01 |
| DEV01-002-A05 | AC-PADM-21-05: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Minimum support period; then dropdown; saved with toast. | TC-DEV01-002-J05 | TC-DEV01-002-E05 | ST-DEV01-002-FE-01 |
| DEV01-002-A06 | AC-PADM-21-06: Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Rate limits > Edit; then drawer with per-minute and ... | TC-DEV01-002-J06 | TC-DEV01-002-E06 | ST-DEV01-002-FE-01 |
| DEV01-002-A07 | AC-PADM-21-07: Given the API Versions and Limits screen is open for an allowed role; then ends (Column): The end date of a deprecated version. | TC-DEV01-002-J07 | TC-DEV01-002-E07 | ST-DEV01-002-FE-01 |
| DEV01-002-A08 | AC-PADM-21-08: Given the API Versions and Limits screen is open for an allowed role; then deprecation policy (Field): How long an old version is supported. | TC-DEV01-002-J08 | TC-DEV01-002-E08 | ST-DEV01-002-FE-01 |
| DEV01-002-A09 | AC-PADM-21-09: Given the API Versions and Limits screen is open for an allowed role; then headers and repeats (Note): Every response shows the limit and what is ... | TC-DEV01-002-J09 | TC-DEV01-002-E09 | ST-DEV01-002-FE-01 |
| DEV01-002-A10 | AC-SEC-PADM-21-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-DEV01-002-S01 (security suite) | - | ST-DEV01-002-FE-01 |
| DEV01-002-A11 | AC-SEC-PADM-21-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-DEV01-002-S02 (security suite) | - | ST-DEV01-002-FE-01 |

Contract tests: TC-DEV01-002-C03 (API-DEV-03, Playwright), TC-DEV01-002-C04 (API-DEV-04, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-DEV01-002-FE-04 | own unit tests of the class | `APIVersionsAndLimitsSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-DEV01-002-FE-03 | own unit tests of the class | `APIVersionsAndLimitsService`: one method per contract used (listPortalContent, ... |
| 3 | ST-DEV01-002-FE-02 | own unit tests of the class | `useAPIVersionsAndLimits`: load(), submit(), reset() |
| 4 | ST-DEV01-002-FE-01 | TC-DEV01-002-J01, TC-DEV01-002-J02, TC-DEV01-002-J03, TC-DEV01-002-J04 | `APIVersionsAndLimitsPage`: render(), handleVersions(), handleEnds(), handleRateLimits(), ... |

The last card, ST-DEV01-002-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-DEV01-002-FE-04 - APIVersionsAndLimitsSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/developer/schemas/apiversionsandlimits.schema.ts |
| Classes and methods | `APIVersionsAndLimitsSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-21-api-versions-and-limits.html states: Versions, Rate limits, Version ending soon; UX tests: UX-PADM-21-01, UX-PADM-21-02, UX-PADM-21-03 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/frontend/src/features/developer/schemas/apiversionsandlimits.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-002 and the contracts |

### ST-DEV01-002-FE-03 - APIVersionsAndLimitsService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/developer/services/apiversionsandlimits.service.ts |
| Classes and methods | `APIVersionsAndLimitsService`: one method per contract used (listPortalContent, updatePortalContent) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-DEV01-002-FE-04, API-DEV-03, API-DEV-04 |
| HF reference | HF-PADM-21-api-versions-and-limits.html states: Versions, Rate limits, Version ending soon; UX tests: UX-PADM-21-01, UX-PADM-21-02, UX-PADM-21-03 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/frontend/src/features/developer/services/apiversionsandlimits.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-002 and the contracts |

### ST-DEV01-002-FE-02 - useAPIVersionsAndLimits (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/developer/hooks/useAPIVersionsAndLimits.ts |
| Classes and methods | `useAPIVersionsAndLimits`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-DEV01-002-FE-03 |
| HF reference | HF-PADM-21-api-versions-and-limits.html states: Versions, Rate limits, Version ending soon; UX tests: UX-PADM-21-01, UX-PADM-21-02, UX-PADM-21-03 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/frontend/src/features/developer/hooks/useAPIVersionsAndLimits.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DEV01-002 and the contracts |

### ST-DEV01-002-FE-01 - APIVersionsAndLimitsPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx |
| Classes and methods | `APIVersionsAndLimitsPage`: render(), handleVersions(), handleEnds(), handleRateLimits(), handleDeprecationPolicy(), handleHeadersAndRepeats(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-PADM-21-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (the shared control is built by ST-DEV01-009-BE-01 of US-DEV01-009; this card shows or applies it for this story); A01 · AC-SEC-PADM-21-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-DEV01-009-BE-01 of US-DEV01-009; this card shows or applies it for this story) |
| Depends on | ST-DEV01-002-FE-02 |
| HF reference | HF-PADM-21-api-versions-and-limits.html states: Versions, Rate limits, Version ending soon; UX tests: UX-PADM-21-01, UX-PADM-21-02, UX-PADM-21-03 (this card owns the UX spec of the page) |
| Test first | TC-DEV01-002-J01/TC-DEV01-002-E01, TC-DEV01-002-J02/TC-DEV01-002-E02, TC-DEV01-002-J03/TC-DEV01-002-E03, TC-DEV01-002-J04/TC-DEV01-002-E04, TC-DEV01-002-J05/TC-DEV01-002-E05, TC-DEV01-002-J06/TC-DEV01-002-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DEV-01/pseudo-code/frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-DEV01-002-J01/TC-DEV01-002-E01, TC-DEV01-002-J02/TC-DEV01-002-E02, TC-DEV01-002-J03/TC-DEV01-002-E03, TC-DEV01-002-J04/TC-DEV01-002-E04, TC-DEV01-002-J05/TC-DEV01-002-E05, TC-DEV01-002-J06/TC-DEV01-002-E06 pass; the class is under its size limits; the trace tags name story US-DEV01-002 and the contracts; the security test TC-DEV01-002-S01 of AC-SEC-PADM-21-01 passes and `@owasp A01 AC-SEC-PADM-21-01` is in the class block of the pseudo-code; the security test TC-DEV01-002-S02 of AC-SEC-PADM-21-02 passes and `@owasp A01 AC-SEC-PADM-21-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-21-01 | TC-DEV01-002-J01, TC-DEV01-002-E01 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-02 | TC-DEV01-002-J02, TC-DEV01-002-E02 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-03 | TC-DEV01-002-J03, TC-DEV01-002-E03 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-04 | TC-DEV01-002-J04, TC-DEV01-002-E04 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-05 | TC-DEV01-002-J05, TC-DEV01-002-E05 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-06 | TC-DEV01-002-J06, TC-DEV01-002-E06 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-07 | TC-DEV01-002-J07, TC-DEV01-002-E07 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-08 | TC-DEV01-002-J08, TC-DEV01-002-E08 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-PADM-21-09 | TC-DEV01-002-J09, TC-DEV01-002-E09 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-SEC-PADM-21-01 | TC-DEV01-002-S01 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |
| AC-SEC-PADM-21-02 | TC-DEV01-002-S02 | ST-DEV01-002-FE-01 | frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | LLD EPIC-DEV-01 section 6.2 |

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