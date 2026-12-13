# Sub-tasks - US-TEN01-002 Tenant Configuration screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-TEN01-002 - Tenant Configuration screen (Frontend) |
| Epic | EPIC-TEN-01 Tenant management, isolation and regions |
| Built from | Story set v0.1, LLD EPIC-TEN-01 v0.1 section 6.2, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-TEN01-002-FE-01, ST-TEN01-002-FE-02, ST-TEN01-002-FE-03, ST-TEN01-002-FE-04) |
| Contracts | owns none; uses API-TEN-01 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-TEN-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| TEN01-002-A01 | AC-PADM-05-01: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Limits, modules, pipeline, AI model set, retention, ... | TC-TEN01-002-J01 | TC-TEN01-002-E01 | ST-TEN01-002-FE-01 |
| TEN01-002-A02 | AC-PADM-05-02: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Change history / Back to settings; then switches between ... | TC-TEN01-002-J02 | TC-TEN01-002-E02 | ST-TEN01-002-FE-01 |
| TEN01-002-A03 | AC-PADM-05-03: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Semantic search toggle; then toast: not on this plan. | TC-TEN01-002-J03 | TC-TEN01-002-E03 | ST-TEN01-002-FE-01 |
| TEN01-002-A04 | AC-PADM-05-04: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: See the plan and quotas; then opens Plans and Quotas. | TC-TEN01-002-J04 | TC-TEN01-002-E04 | ST-TEN01-002-FE-01 |
| TEN01-002-A05 | AC-PADM-05-05: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Open Pipelines and Profiles / Open AI Providers; then opens ... | TC-TEN01-002-J05 | TC-TEN01-002-E05 | ST-TEN01-002-FE-01 |
| TEN01-002-A06 | AC-PADM-05-06: Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Breadcrumb Tenants; then back to the tenants list. | TC-TEN01-002-J06 | TC-TEN01-002-E06 | ST-TEN01-002-FE-01 |
| TEN01-002-A07 | AC-PADM-05-07: Given the Tenant Configuration screen is open for an allowed role; then platform default (Tag + note): Shows which settings are still the platform ... | TC-TEN01-002-J07 | TC-TEN01-002-E07 | ST-TEN01-002-FE-01 |
| TEN01-002-A08 | AC-PADM-05-08: Given the Tenant Configuration screen is open for an allowed role; then who may change what (Switches): Chooses the settings the tenant administrator ... | TC-TEN01-002-J08 | TC-TEN01-002-E08 | ST-TEN01-002-FE-01 |
| TEN01-002-A09 | AC-SEC-PADM-05-01: Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the ... | TC-TEN01-002-S01 (security suite) | - | ST-TEN01-002-FE-01 |
| TEN01-002-A10 | AC-SEC-PADM-05-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-TEN01-002-S02 (security suite) | - | ST-TEN01-002-FE-01 |

Contract tests: TC-TEN01-002-C01 (API-TEN-01, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-TEN01-002-FE-04 | own unit tests of the class | `TenantConfigurationSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-TEN01-002-FE-03 | own unit tests of the class | `TenantConfigurationService`: one method per contract used (createTenant) |
| 3 | ST-TEN01-002-FE-02 | own unit tests of the class | `useTenantConfiguration`: load(), submit(), reset() |
| 4 | ST-TEN01-002-FE-01 | TC-TEN01-002-J01, TC-TEN01-002-J02, TC-TEN01-002-J03, TC-TEN01-002-J04 | `TenantConfigurationPage`: render(), handleLimits(), handleEnabledModules(), ... |

The last card, ST-TEN01-002-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-TEN01-002-FE-04 - TenantConfigurationSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/schemas/tenantconfiguration.schema.ts |
| Classes and methods | `TenantConfigurationSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-PADM-05-tenant-configuration.html states: Settings, Change history, Unsaved changes, Values need a correction, Tenant being deleted (read only); UX tests: UX-PADM-05-01, UX-PADM-05-02, UX-PADM-05-03, UX-PADM-05-04, UX-PADM-05-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/schemas/tenantconfiguration.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-002 and the contracts |

### ST-TEN01-002-FE-03 - TenantConfigurationService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/services/tenantconfiguration.service.ts |
| Classes and methods | `TenantConfigurationService`: one method per contract used (createTenant) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-TEN01-002-FE-04, API-TEN-01 |
| HF reference | HF-PADM-05-tenant-configuration.html states: Settings, Change history, Unsaved changes, Values need a correction, Tenant being deleted (read only); UX tests: UX-PADM-05-01, UX-PADM-05-02, UX-PADM-05-03, UX-PADM-05-04, UX-PADM-05-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/services/tenantconfiguration.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-002 and the contracts |

### ST-TEN01-002-FE-02 - useTenantConfiguration (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/tenants/hooks/useTenantConfiguration.ts |
| Classes and methods | `useTenantConfiguration`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-TEN01-002-FE-03 |
| HF reference | HF-PADM-05-tenant-configuration.html states: Settings, Change history, Unsaved changes, Values need a correction, Tenant being deleted (read only); UX tests: UX-PADM-05-01, UX-PADM-05-02, UX-PADM-05-03, UX-PADM-05-04, UX-PADM-05-05 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/hooks/useTenantConfiguration.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-TEN01-002 and the contracts |

### ST-TEN01-002-FE-01 - TenantConfigurationPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx |
| Classes and methods | `TenantConfigurationPage`: render(), handleLimits(), handleEnabledModules(), handlePlatformDefault(), handleRetentionAndBranding(), handleChangeHistory(), handleWhoMayChangeWhat(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-PADM-05-01 · Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), ... (the shared control is built by ST-TEN01-006-BE-01 of US-TEN01-006; this card shows or applies it for this story); A01 · AC-SEC-PADM-05-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-TEN01-006-BE-01 of US-TEN01-006; this card shows or applies it for this story) |
| Depends on | ST-TEN01-002-FE-02 |
| HF reference | HF-PADM-05-tenant-configuration.html states: Settings, Change history, Unsaved changes, Values need a correction, Tenant being deleted (read only); UX tests: UX-PADM-05-01, UX-PADM-05-02, UX-PADM-05-03, UX-PADM-05-04, UX-PADM-05-05 (this card owns the UX spec of the page) |
| Test first | TC-TEN01-002-J01/TC-TEN01-002-E01, TC-TEN01-002-J02/TC-TEN01-002-E02, TC-TEN01-002-J03/TC-TEN01-002-E03, TC-TEN01-002-J04/TC-TEN01-002-E04, TC-TEN01-002-J05/TC-TEN01-002-E05, TC-TEN01-002-J06/TC-TEN01-002-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-TEN-01/pseudo-code/frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-TEN01-002-J01/TC-TEN01-002-E01, TC-TEN01-002-J02/TC-TEN01-002-E02, TC-TEN01-002-J03/TC-TEN01-002-E03, TC-TEN01-002-J04/TC-TEN01-002-E04, TC-TEN01-002-J05/TC-TEN01-002-E05, TC-TEN01-002-J06/TC-TEN01-002-E06 pass; the class is under its size limits; the trace tags name story US-TEN01-002 and the contracts; the security test TC-TEN01-002-S01 of AC-SEC-PADM-05-01 passes and `@owasp A01 AC-SEC-PADM-05-01` is in the class block of the pseudo-code; the security test TC-TEN01-002-S02 of AC-SEC-PADM-05-02 passes and `@owasp A01 AC-SEC-PADM-05-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-PADM-05-01 | TC-TEN01-002-J01, TC-TEN01-002-E01 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-02 | TC-TEN01-002-J02, TC-TEN01-002-E02 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-03 | TC-TEN01-002-J03, TC-TEN01-002-E03 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-04 | TC-TEN01-002-J04, TC-TEN01-002-E04 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-05 | TC-TEN01-002-J05, TC-TEN01-002-E05 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-06 | TC-TEN01-002-J06, TC-TEN01-002-E06 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-07 | TC-TEN01-002-J07, TC-TEN01-002-E07 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-PADM-05-08 | TC-TEN01-002-J08, TC-TEN01-002-E08 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-SEC-PADM-05-01 | TC-TEN01-002-S01 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |
| AC-SEC-PADM-05-02 | TC-TEN01-002-S02 | ST-TEN01-002-FE-01 | frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | LLD EPIC-TEN-01 section 6.2 |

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