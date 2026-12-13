# Sub-tasks - US-PIP01-001 Pipelines and Profiles screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-PIP01-001 - Pipelines and Profiles screen (Frontend) |
| Epic | EPIC-PIP-01 Pipelines, profiles, jobs and processing logs |
| Built from | Story set v0.1, LLD EPIC-PIP-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-PIP01-001-FE-01, ST-PIP01-001-FE-02, ST-PIP01-001-FE-03, ST-PIP01-001-FE-04) |
| Contracts | owns none; uses API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-PIP-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| PIP01-001-A01 | AC-PADM-13-01: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: View / Edit (ready-made); ... | TC-PIP01-001-J01 | TC-PIP01-001-E01 | ST-PIP01-001-FE-01 |
| PIP01-001-A02 | AC-PADM-13-02: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Copy; then copies a ... | TC-PIP01-001-J02 | TC-PIP01-001-E02 | ST-PIP01-001-FE-01 |
| PIP01-001-A03 | AC-PADM-13-03: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New pipeline; then name ... | TC-PIP01-001-J03 | TC-PIP01-001-E03 | ST-PIP01-001-FE-01 |
| PIP01-001-A04 | AC-PADM-13-04: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Step toggle / Up / Down / ... | TC-PIP01-001-J04 | TC-PIP01-001-E04 | ST-PIP01-001-FE-01 |
| PIP01-001-A05 | AC-PADM-13-05: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Save as new version; then ... | TC-PIP01-001-J05 | TC-PIP01-001-E05 | ST-PIP01-001-FE-01 |
| PIP01-001-A06 | AC-PADM-13-06: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Discard changes / Delete; ... | TC-PIP01-001-J06 | TC-PIP01-001-E06 | ST-PIP01-001-FE-01 |
| PIP01-001-A07 | AC-PADM-13-07: Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New rule / Edit / Delete / ... | TC-PIP01-001-J07 | TC-PIP01-001-E07 | ST-PIP01-001-FE-01 |
| PIP01-001-A08 | AC-PADM-13-08: Given the Pipelines and Profiles screen is open for an allowed role; then my pipelines (Tab): Enable, disable, reorder and set options of steps; ... | TC-PIP01-001-J08 | TC-PIP01-001-E08 | ST-PIP01-001-FE-01 |
| PIP01-001-A09 | AC-PADM-13-09: Given the Pipelines and Profiles screen is open for an allowed role; then invalid pipeline (Message): Refuses a pipeline whose steps cannot work ... | TC-PIP01-001-J09 | TC-PIP01-001-E09 | ST-PIP01-001-FE-01 |
| PIP01-001-A10 | AC-PADM-13-10: Given the Pipelines and Profiles screen is open for an allowed role; then routing rules (Tab): A condition and an action, testable before use; low ... | TC-PIP01-001-J10 | TC-PIP01-001-E10 | ST-PIP01-001-FE-01 |
| PIP01-001-A11 | AC-SEC-PADM-13-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they ... | TC-PIP01-001-S01 (security suite) | - | ST-PIP01-001-FE-01 |
| PIP01-001-A12 | AC-SEC-PADM-13-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-PIP01-001-S02 (security suite) | - | ST-PIP01-001-FE-01 |

Contract tests: TC-PIP01-001-C01 (API-PIP-01, Playwright), TC-PIP01-001-C02 (API-PIP-02, Playwright), TC-PIP01-001-C04 (API-PIP-04, Playwright), TC-PIP01-001-C03 (API-PIP-03, Playwright), TC-PIP01-001-C07 (API-PIP-07, Playwright), TC-PIP01-001-C08 (API-PIP-08, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-PIP01-001-FE-04 | own unit tests of the class | `PipelinesAndProfilesSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-PIP01-001-FE-03 | own unit tests of the class | `PipelinesAndProfilesService`: one method per contract used (listPipelines, getPipeline, ... |
| 3 | ST-PIP01-001-FE-02 | own unit tests of the class | `usePipelinesAndProfiles`: load(), submit(), reset() |
| 4 | ST-PIP01-001-FE-01 | TC-PIP01-001-J01, TC-PIP01-001-J02, TC-PIP01-001-J03, TC-PIP01-001-J04 | `PipelinesAndProfilesPage`: render(), handleReadyMadePipelines(), handleMyPipelines(), ... |

The last card, ST-PIP01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-PIP01-001-FE-04 - PipelinesAndProfilesSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/pipelines/schemas/pipelinesandprofiles.schema.ts |
| Classes and methods | `PipelinesAndProfilesSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-13-pipelines-and-profiles.html states: Ready-made, Edit a ready-made pipeline, My pipeline (tenant, read only), Invalid pipeline, Routing rules, Step options, Version history, No pipelines yet; UX tests: UX-PADM-13-01, UX-PADM-13-02, UX-PADM-13-03, UX-PADM-13-04, UX-PADM-13-05, UX-PADM-13-06, UX-PADM-13-07, UX-PADM-13-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PIP-01/pseudo-code/frontend/src/features/pipelines/schemas/pipelinesandprofiles.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-PIP01-001 and the contracts |

### ST-PIP01-001-FE-03 - PipelinesAndProfilesService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/pipelines/services/pipelinesandprofiles.service.ts |
| Classes and methods | `PipelinesAndProfilesService`: one method per contract used (listPipelines, getPipeline, configurePipeline, copyPipeline, getRoutingRules, setRoutingRules) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-PIP01-001-FE-04, API-PIP-01, API-PIP-02, API-PIP-04, API-PIP-03, API-PIP-07, API-PIP-08 |
| HF reference | HF-PADM-13-pipelines-and-profiles.html states: Ready-made, Edit a ready-made pipeline, My pipeline (tenant, read only), Invalid pipeline, Routing rules, Step options, Version history, No pipelines yet; UX tests: UX-PADM-13-01, UX-PADM-13-02, UX-PADM-13-03, UX-PADM-13-04, UX-PADM-13-05, UX-PADM-13-06, UX-PADM-13-07, UX-PADM-13-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PIP-01/pseudo-code/frontend/src/features/pipelines/services/pipelinesandprofiles.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-PIP01-001 and the contracts |

### ST-PIP01-001-FE-02 - usePipelinesAndProfiles (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/pipelines/hooks/usePipelinesAndProfiles.ts |
| Classes and methods | `usePipelinesAndProfiles`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-PIP01-001-FE-03 |
| HF reference | HF-PADM-13-pipelines-and-profiles.html states: Ready-made, Edit a ready-made pipeline, My pipeline (tenant, read only), Invalid pipeline, Routing rules, Step options, Version history, No pipelines yet; UX tests: UX-PADM-13-01, UX-PADM-13-02, UX-PADM-13-03, UX-PADM-13-04, UX-PADM-13-05, UX-PADM-13-06, UX-PADM-13-07, UX-PADM-13-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PIP-01/pseudo-code/frontend/src/features/pipelines/hooks/usePipelinesAndProfiles.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-PIP01-001 and the contracts |

### ST-PIP01-001-FE-01 - PipelinesAndProfilesPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx |
| Classes and methods | `PipelinesAndProfilesPage`: render(), handleReadyMadePipelines(), handleMyPipelines(), handleAddAStep(), handleInvalidPipeline(), handleRoutingRules(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-PADM-13-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), ... (the shared control is built by ST-PIP01-005-BE-01 of US-PIP01-005; this card shows or applies it for this story); A01 · AC-SEC-PADM-13-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-PIP01-005-BE-01 of US-PIP01-005; this card shows or applies it for this story) |
| Depends on | ST-PIP01-001-FE-02 |
| HF reference | HF-PADM-13-pipelines-and-profiles.html states: Ready-made, Edit a ready-made pipeline, My pipeline (tenant, read only), Invalid pipeline, Routing rules, Step options, Version history, No pipelines yet; UX tests: UX-PADM-13-01, UX-PADM-13-02, UX-PADM-13-03, UX-PADM-13-04, UX-PADM-13-05, UX-PADM-13-06, UX-PADM-13-07, UX-PADM-13-08 (this card owns the UX spec of the page) |
| Test first | TC-PIP01-001-J01/TC-PIP01-001-E01, TC-PIP01-001-J02/TC-PIP01-001-E02, TC-PIP01-001-J03/TC-PIP01-001-E03, TC-PIP01-001-J04/TC-PIP01-001-E04, TC-PIP01-001-J05/TC-PIP01-001-E05, TC-PIP01-001-J06/TC-PIP01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-PIP-01/pseudo-code/frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-PIP01-001-J01/TC-PIP01-001-E01, TC-PIP01-001-J02/TC-PIP01-001-E02, TC-PIP01-001-J03/TC-PIP01-001-E03, TC-PIP01-001-J04/TC-PIP01-001-E04, TC-PIP01-001-J05/TC-PIP01-001-E05, TC-PIP01-001-J06/TC-PIP01-001-E06 pass; the class is under its size limits; the trace tags name story US-PIP01-001 and the contracts; the security test TC-PIP01-001-S01 of AC-SEC-PADM-13-01 passes and `@owasp A01 AC-SEC-PADM-13-01` is in the class block of the pseudo-code; the security test TC-PIP01-001-S02 of AC-SEC-PADM-13-02 passes and `@owasp A01 AC-SEC-PADM-13-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-13-01 | TC-PIP01-001-J01, TC-PIP01-001-E01 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-02 | TC-PIP01-001-J02, TC-PIP01-001-E02 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-03 | TC-PIP01-001-J03, TC-PIP01-001-E03 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-04 | TC-PIP01-001-J04, TC-PIP01-001-E04 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-05 | TC-PIP01-001-J05, TC-PIP01-001-E05 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-06 | TC-PIP01-001-J06, TC-PIP01-001-E06 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-07 | TC-PIP01-001-J07, TC-PIP01-001-E07 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-08 | TC-PIP01-001-J08, TC-PIP01-001-E08 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-09 | TC-PIP01-001-J09, TC-PIP01-001-E09 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-PADM-13-10 | TC-PIP01-001-J10, TC-PIP01-001-E10 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-SEC-PADM-13-01 | TC-PIP01-001-S01 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |
| AC-SEC-PADM-13-02 | TC-PIP01-001-S02 | ST-PIP01-001-FE-01 | frontend/src/features/pipelines/components/PipelinesAndProfilesPage/PipelinesAndProfilesPage.tsx | LLD EPIC-PIP-01 section 6.1 |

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