# Sub-tasks - US-ADM01-001 Platform Dashboard screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-ADM01-001 - Platform Dashboard screen (Frontend) |
| Epic | EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings |
| Built from | Story set v0.1, LLD EPIC-ADM-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-ADM01-001-FE-01, ST-ADM01-001-FE-02, ST-ADM01-001-FE-03, ST-ADM01-001-FE-04) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-ADM-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| ADM01-001-A01 | AC-PADM-02-01: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: New tenant; then opens Tenants with the New tenant drawer. | TC-ADM01-001-J01 | TC-ADM01-001-E01 | ST-ADM01-001-FE-01 |
| ADM01-001-A02 | AC-PADM-02-02: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Refresh; then updates the 'updated' time and shows a toast. | TC-ADM01-001-J02 | TC-ADM01-001-E02 | ST-ADM01-001-FE-01 |
| ADM01-001-A03 | AC-PADM-02-03: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Active tenants tile / View all; then opens the Tenants list; ... | TC-ADM01-001-J03 | TC-ADM01-001-E03 | ST-ADM01-001-FE-01 |
| ADM01-001-A04 | AC-PADM-02-04: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Jobs running tile; then opens Jobs and Logs. | TC-ADM01-001-J04 | TC-ADM01-001-E04 | ST-ADM01-001-FE-01 |
| ADM01-001-A05 | AC-PADM-02-05: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Failed in 24 hours tile; then opens Jobs and Logs filtered to ... | TC-ADM01-001-J05 | TC-ADM01-001-E05 | ST-ADM01-001-FE-01 |
| ADM01-001-A06 | AC-PADM-02-06: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Documents processed tile; then opens Usage and Billing Export. | TC-ADM01-001-J06 | TC-ADM01-001-E06 | ST-ADM01-001-FE-01 |
| ADM01-001-A07 | AC-PADM-02-07: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Tenant row; then opens the configuration of that tenant. | TC-ADM01-001-J07 | TC-ADM01-001-E07 | ST-ADM01-001-FE-01 |
| ADM01-001-A08 | AC-PADM-02-08: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Service health Open / rows; then opens Health and Status (AI ... | TC-ADM01-001-J08 | TC-ADM01-001-E08 | ST-ADM01-001-FE-01 |
| ADM01-001-A09 | AC-PADM-02-09: Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Alerts View; then opens Health and Status. | TC-ADM01-001-J09 | TC-ADM01-001-E09 | ST-ADM01-001-FE-01 |
| ADM01-001-A10 | AC-PADM-02-10: Given the Platform Dashboard screen is open for an allowed role; then service health and alerts (Panel): Health of each service and open alerts; ... | TC-ADM01-001-J10 | TC-ADM01-001-E10 | ST-ADM01-001-FE-01 |
| ADM01-001-A11 | AC-SEC-PADM-02-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-ADM01-001-S01 (security suite) | - | ST-ADM01-001-FE-01 |
| ADM01-001-A12 | AC-SEC-PADM-02-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-ADM01-001-S02 (security suite) | - | ST-ADM01-001-FE-01 |

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-ADM01-001-FE-04 | own unit tests of the class | `PlatformDashboardSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-ADM01-001-FE-03 | own unit tests of the class | `PlatformDashboardService`: one method per contract used (none) |
| 3 | ST-ADM01-001-FE-02 | own unit tests of the class | `usePlatformDashboard`: load(), submit(), reset() |
| 4 | ST-ADM01-001-FE-01 | TC-ADM01-001-J01, TC-ADM01-001-J02, TC-ADM01-001-J03, TC-ADM01-001-J04 | `PlatformDashboardPage`: render(), handleActiveTenants(), handleJobs(), ... |

The last card, ST-ADM01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-ADM01-001-FE-04 - PlatformDashboardSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/schemas/platformdashboard.schema.ts |
| Classes and methods | `PlatformDashboardSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-02-platform-dashboard.html states: Normal, With an open alert, No tenants yet, Loading, Access denied; UX tests: UX-PADM-02-01, UX-PADM-02-02, UX-PADM-02-03, UX-PADM-02-04, UX-PADM-02-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/schemas/platformdashboard.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-001 and the contracts |

### ST-ADM01-001-FE-03 - PlatformDashboardService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/services/platformdashboard.service.ts |
| Classes and methods | `PlatformDashboardService`: one method per contract used (none) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-ADM01-001-FE-04 |
| HF reference | HF-PADM-02-platform-dashboard.html states: Normal, With an open alert, No tenants yet, Loading, Access denied; UX tests: UX-PADM-02-01, UX-PADM-02-02, UX-PADM-02-03, UX-PADM-02-04, UX-PADM-02-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/services/platformdashboard.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-001 and the contracts |

### ST-ADM01-001-FE-02 - usePlatformDashboard (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/hooks/usePlatformDashboard.ts |
| Classes and methods | `usePlatformDashboard`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-ADM01-001-FE-03 |
| HF reference | HF-PADM-02-platform-dashboard.html states: Normal, With an open alert, No tenants yet, Loading, Access denied; UX tests: UX-PADM-02-01, UX-PADM-02-02, UX-PADM-02-03, UX-PADM-02-04, UX-PADM-02-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/hooks/usePlatformDashboard.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-001 and the contracts |

### ST-ADM01-001-FE-01 - PlatformDashboardPage (page)

| Row | Content |
|---|---|
| Relative size | Medium |
| Files | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx |
| Classes and methods | `PlatformDashboardPage`: render(), handleActiveTenants(), handleJobs(), handleDocumentsProcessed(), handleServiceHealthAndAlerts(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-PADM-02-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (the shared control is built by ST-ADM01-005-BE-01 of US-ADM01-005; this card shows or applies it for this story); A01 · AC-SEC-PADM-02-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-ADM01-005-BE-01 of US-ADM01-005; this card shows or applies it for this story) |
| Depends on | ST-ADM01-001-FE-02 |
| HF reference | HF-PADM-02-platform-dashboard.html states: Normal, With an open alert, No tenants yet, Loading, Access denied; UX tests: UX-PADM-02-01, UX-PADM-02-02, UX-PADM-02-03, UX-PADM-02-04, UX-PADM-02-05 (this card owns the UX spec of the page) |
| Test first | TC-ADM01-001-J01/TC-ADM01-001-E01, TC-ADM01-001-J02/TC-ADM01-001-E02, TC-ADM01-001-J03/TC-ADM01-001-E03, TC-ADM01-001-J04/TC-ADM01-001-E04, TC-ADM01-001-J05/TC-ADM01-001-E05, TC-ADM01-001-J06/TC-ADM01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-ADM01-001-J01/TC-ADM01-001-E01, TC-ADM01-001-J02/TC-ADM01-001-E02, TC-ADM01-001-J03/TC-ADM01-001-E03, TC-ADM01-001-J04/TC-ADM01-001-E04, TC-ADM01-001-J05/TC-ADM01-001-E05, TC-ADM01-001-J06/TC-ADM01-001-E06 pass; the class is under its size limits; the trace tags name story US-ADM01-001 and the contracts; the security test TC-ADM01-001-S01 of AC-SEC-PADM-02-01 passes and `@owasp A01 AC-SEC-PADM-02-01` is in the class block of the pseudo-code; the security test TC-ADM01-001-S02 of AC-SEC-PADM-02-02 passes and `@owasp A01 AC-SEC-PADM-02-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-02-01 | TC-ADM01-001-J01, TC-ADM01-001-E01 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-02 | TC-ADM01-001-J02, TC-ADM01-001-E02 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-03 | TC-ADM01-001-J03, TC-ADM01-001-E03 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-04 | TC-ADM01-001-J04, TC-ADM01-001-E04 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-05 | TC-ADM01-001-J05, TC-ADM01-001-E05 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-06 | TC-ADM01-001-J06, TC-ADM01-001-E06 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-07 | TC-ADM01-001-J07, TC-ADM01-001-E07 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-08 | TC-ADM01-001-J08, TC-ADM01-001-E08 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-09 | TC-ADM01-001-J09, TC-ADM01-001-E09 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-PADM-02-10 | TC-ADM01-001-J10, TC-ADM01-001-E10 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-SEC-PADM-02-01 | TC-ADM01-001-S01 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |
| AC-SEC-PADM-02-02 | TC-ADM01-001-S02 | ST-ADM01-001-FE-01 | frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | LLD EPIC-ADM-01 section 6.1 |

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