# Sub-tasks - US-USG01-001 Plans and Quotas screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-USG01-001 - Plans and Quotas screen (Frontend) |
| Epic | EPIC-USG-01 Usage metering, plans, quotas and billing export |
| Built from | Story set v0.1, LLD EPIC-USG-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-USG01-001-FE-01, ST-USG01-001-FE-02, ST-USG01-001-FE-03, ST-USG01-001-FE-04) |
| Contracts | owns none; uses API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-USG-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| USG01-001-A01 | AC-PADM-15-01: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Tabs Plans / Limits of a tenant; then switches the tab. | TC-USG01-001-J01 | TC-USG01-001-E01 | ST-USG01-001-FE-01 |
| USG01-001-A02 | AC-PADM-15-02: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Edit (plan row); then drawer with validation (numbers or ... | TC-USG01-001-J02 | TC-USG01-001-E02 | ST-USG01-001-FE-01 |
| USG01-001-A03 | AC-PADM-15-03: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: New plan; then same drawer, creates a plan, audit row. | TC-USG01-001-J03 | TC-USG01-001-E03 | ST-USG01-001-FE-01 |
| USG01-001-A04 | AC-PADM-15-04: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Plan row menu > Show its tenants; then opens Tenants. | TC-USG01-001-J04 | TC-USG01-001-E04 | ST-USG01-001-FE-01 |
| USG01-001-A05 | AC-PADM-15-05: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Change tenant selector; then shows that tenant's plan and ... | TC-USG01-001-J05 | TC-USG01-001-E05 | ST-USG01-001-FE-01 |
| USG01-001-A06 | AC-PADM-15-06: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Limit Edit; then drawer; warn below stop, stop within plan ... | TC-USG01-001-J06 | TC-USG01-001-E06 | ST-USG01-001-FE-01 |
| USG01-001-A07 | AC-PADM-15-07: Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Save; then confirm, commits limits, audit row. | TC-USG01-001-J07 | TC-USG01-001-E07 | ST-USG01-001-FE-01 |
| USG01-001-A08 | AC-PADM-15-08: Given the Plans and Quotas screen is open for an allowed role; then modules on (Column): Which modules each plan switches on. | TC-USG01-001-J08 | TC-USG01-001-E08 | ST-USG01-001-FE-01 |
| USG01-001-A09 | AC-PADM-15-09: Given the Plans and Quotas screen is open for an allowed role; then tenant limits (Tab): Limits of one tenant and the amount used. | TC-USG01-001-J09 | TC-USG01-001-E09 | ST-USG01-001-FE-01 |
| USG01-001-A10 | AC-PADM-15-10: Given the Plans and Quotas screen is open for an allowed role; then warn at (Column): The share of a limit at which the tenant is warned; new work ... | TC-USG01-001-J10 | TC-USG01-001-E10 | ST-USG01-001-FE-01 |
| USG01-001-A11 | AC-PADM-15-11: Given the Plans and Quotas screen is open for an allowed role; then plan change (Note): A change takes effect at once or at the start of the next ... | TC-USG01-001-J11 | TC-USG01-001-E11 | ST-USG01-001-FE-01 |
| USG01-001-A12 | AC-SEC-PADM-15-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-USG01-001-S01 (security suite) | - | ST-USG01-001-FE-01 |
| USG01-001-A13 | AC-SEC-PADM-15-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-USG01-001-S02 (security suite) | - | ST-USG01-001-FE-01 |

Contract tests: TC-USG01-001-C09 (API-USG-09, Playwright), TC-USG01-001-C10 (API-USG-10, Playwright), TC-USG01-001-C01 (API-USG-01, Playwright), TC-USG01-001-C02 (API-USG-02, Playwright), TC-USG01-001-C03 (API-USG-03, Playwright), TC-USG01-001-C04 (API-USG-04, Playwright), TC-USG01-001-C05 (API-USG-05, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-USG01-001-FE-04 | own unit tests of the class | `PlansAndQuotasSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-USG01-001-FE-03 | own unit tests of the class | `PlansAndQuotasService`: one method per contract used (listLicences, activateLicence, ... |
| 3 | ST-USG01-001-FE-02 | own unit tests of the class | `usePlansAndQuotas`: load(), submit(), reset() |
| 4 | ST-USG01-001-FE-01 | TC-USG01-001-J01, TC-USG01-001-J02, TC-USG01-001-J03, TC-USG01-001-J04 | `PlansAndQuotasPage`: render(), handlePlans(), handleModulesOn(), handleTenantLimits(), ... |

The last card, ST-USG01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-USG01-001-FE-04 - PlansAndQuotasSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/usage/schemas/plansandquotas.schema.ts |
| Classes and methods | `PlansAndQuotasSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-15-plans-and-quotas.html states: Plans, Limits of a tenant, When a plan change applies, Limit below current use, Limit reached, Plan in use cannot be deleted; UX tests: UX-PADM-15-01, UX-PADM-15-02, UX-PADM-15-03, UX-PADM-15-04, UX-PADM-15-05, UX-PADM-15-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/frontend/src/features/usage/schemas/plansandquotas.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-001 and the contracts |

### ST-USG01-001-FE-03 - PlansAndQuotasService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/usage/services/plansandquotas.service.ts |
| Classes and methods | `PlansAndQuotasService`: one method per contract used (listLicences, activateLicence, listPlans, createPlan, updatePlan, getTenantQuota, setTenantQuota) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-USG01-001-FE-04, API-USG-09, API-USG-10, API-USG-01, API-USG-02, API-USG-03, API-USG-04, API-USG-05 |
| HF reference | HF-PADM-15-plans-and-quotas.html states: Plans, Limits of a tenant, When a plan change applies, Limit below current use, Limit reached, Plan in use cannot be deleted; UX tests: UX-PADM-15-01, UX-PADM-15-02, UX-PADM-15-03, UX-PADM-15-04, UX-PADM-15-05, UX-PADM-15-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/frontend/src/features/usage/services/plansandquotas.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-001 and the contracts |

### ST-USG01-001-FE-02 - usePlansAndQuotas (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/usage/hooks/usePlansAndQuotas.ts |
| Classes and methods | `usePlansAndQuotas`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-USG01-001-FE-03 |
| HF reference | HF-PADM-15-plans-and-quotas.html states: Plans, Limits of a tenant, When a plan change applies, Limit below current use, Limit reached, Plan in use cannot be deleted; UX tests: UX-PADM-15-01, UX-PADM-15-02, UX-PADM-15-03, UX-PADM-15-04, UX-PADM-15-05, UX-PADM-15-06 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/frontend/src/features/usage/hooks/usePlansAndQuotas.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-USG01-001 and the contracts |

### ST-USG01-001-FE-01 - PlansAndQuotasPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx |
| Classes and methods | `PlansAndQuotasPage`: render(), handlePlans(), handleModulesOn(), handleTenantLimits(), handleWarnAt(), handlePlanChange(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-PADM-15-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (the shared control is built by ST-USG01-006-BE-01 of US-USG01-006; this card shows or applies it for this story); A01 · AC-SEC-PADM-15-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-USG01-006-BE-01 of US-USG01-006; this card shows or applies it for this story) |
| Depends on | ST-USG01-001-FE-02 |
| HF reference | HF-PADM-15-plans-and-quotas.html states: Plans, Limits of a tenant, When a plan change applies, Limit below current use, Limit reached, Plan in use cannot be deleted; UX tests: UX-PADM-15-01, UX-PADM-15-02, UX-PADM-15-03, UX-PADM-15-04, UX-PADM-15-05, UX-PADM-15-06 (this card owns the UX spec of the page) |
| Test first | TC-USG01-001-J01/TC-USG01-001-E01, TC-USG01-001-J02/TC-USG01-001-E02, TC-USG01-001-J03/TC-USG01-001-E03, TC-USG01-001-J04/TC-USG01-001-E04, TC-USG01-001-J05/TC-USG01-001-E05, TC-USG01-001-J06/TC-USG01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-USG-01/pseudo-code/frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-USG01-001-J01/TC-USG01-001-E01, TC-USG01-001-J02/TC-USG01-001-E02, TC-USG01-001-J03/TC-USG01-001-E03, TC-USG01-001-J04/TC-USG01-001-E04, TC-USG01-001-J05/TC-USG01-001-E05, TC-USG01-001-J06/TC-USG01-001-E06 pass; the class is under its size limits; the trace tags name story US-USG01-001 and the contracts; the security test TC-USG01-001-S01 of AC-SEC-PADM-15-01 passes and `@owasp A01 AC-SEC-PADM-15-01` is in the class block of the pseudo-code; the security test TC-USG01-001-S02 of AC-SEC-PADM-15-02 passes and `@owasp A01 AC-SEC-PADM-15-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-15-01 | TC-USG01-001-J01, TC-USG01-001-E01 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-02 | TC-USG01-001-J02, TC-USG01-001-E02 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-03 | TC-USG01-001-J03, TC-USG01-001-E03 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-04 | TC-USG01-001-J04, TC-USG01-001-E04 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-05 | TC-USG01-001-J05, TC-USG01-001-E05 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-06 | TC-USG01-001-J06, TC-USG01-001-E06 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-07 | TC-USG01-001-J07, TC-USG01-001-E07 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-08 | TC-USG01-001-J08, TC-USG01-001-E08 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-09 | TC-USG01-001-J09, TC-USG01-001-E09 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-10 | TC-USG01-001-J10, TC-USG01-001-E10 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-PADM-15-11 | TC-USG01-001-J11, TC-USG01-001-E11 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-SEC-PADM-15-01 | TC-USG01-001-S01 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |
| AC-SEC-PADM-15-02 | TC-USG01-001-S02 | ST-USG01-001-FE-01 | frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | LLD EPIC-USG-01 section 6.1 |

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