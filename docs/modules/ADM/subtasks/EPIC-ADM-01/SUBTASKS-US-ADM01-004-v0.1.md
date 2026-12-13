# Sub-tasks - US-ADM01-004 Tenant Settings and Branding screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-ADM01-004 - Tenant Settings and Branding screen (Frontend) |
| Epic | EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings |
| Built from | Story set v0.1, LLD EPIC-ADM-01 v0.1 section 6.4, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-ADM01-004-FE-01, ST-ADM01-004-FE-02, ST-ADM01-004-FE-03, ST-ADM01-004-FE-04) |
| Contracts | owns none; uses none |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-ADM-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| ADM01-004-A01 | AC-TADM-23-01: Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Branding fields; then product name, logo, colour with ... | TC-ADM01-004-J01 | TC-ADM01-004-E01 | ST-ADM01-004-FE-01 |
| ADM01-004-A02 | AC-TADM-23-02: Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Limits; then editable only up to the plan maximum; ... | TC-ADM01-004-J02 | TC-ADM01-004-E02 | ST-ADM01-004-FE-01 |
| ADM01-004-A03 | AC-TADM-23-03: Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Feedback types; then add, rename, retire (confirm), ... | TC-ADM01-004-J03 | TC-ADM01-004-E03 | ST-ADM01-004-FE-01 |
| ADM01-004-A04 | AC-TADM-23-04: Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Feedback statuses; then add and edit in a drawer. | TC-ADM01-004-J04 | TC-ADM01-004-E04 | ST-ADM01-004-FE-01 |
| ADM01-004-A05 | AC-TADM-23-05: Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Save changes; then validates everything, saves, toast. | TC-ADM01-004-J05 | TC-ADM01-004-E05 | ST-ADM01-004-FE-01 |
| ADM01-004-A06 | AC-SEC-TADM-23-01: Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same ... | TC-ADM01-004-S01 (security suite) | - | ST-ADM01-004-FE-01 |
| ADM01-004-A07 | AC-SEC-TADM-23-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-ADM01-004-S02 (security suite) | - | ST-ADM01-004-FE-01 |

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-ADM01-004-FE-04 | own unit tests of the class | `TenantSettingsAndBrandingSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-ADM01-004-FE-03 | own unit tests of the class | `TenantSettingsAndBrandingService`: one method per contract used (none) |
| 3 | ST-ADM01-004-FE-02 | own unit tests of the class | `useTenantSettingsAndBranding`: load(), submit(), reset() |
| 4 | ST-ADM01-004-FE-01 | TC-ADM01-004-J01, TC-ADM01-004-J02, TC-ADM01-004-J03, TC-ADM01-004-J04 | `TenantSettingsAndBrandingPage`: render(), handleBranding(), handleLimits(), ... |

The last card, ST-ADM01-004-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-ADM01-004-FE-04 - TenantSettingsAndBrandingSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/schemas/tenantsettingsandbranding.schema.ts |
| Classes and methods | `TenantSettingsAndBrandingSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-TADM-23-tenant-settings-and-branding.html states: Branding, Limits, Feedback types, Feedback statuses, Unsaved changes warning, Logo file too large, Limit above the plan, Tenant suspended; UX tests: UX-TADM-23-01, UX-TADM-23-02, UX-TADM-23-03, UX-TADM-23-04, UX-TADM-23-05, UX-TADM-23-06, UX-TADM-23-07, UX-TADM-23-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/schemas/tenantsettingsandbranding.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-004 and the contracts |

### ST-ADM01-004-FE-03 - TenantSettingsAndBrandingService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/services/tenantsettingsandbranding.service.ts |
| Classes and methods | `TenantSettingsAndBrandingService`: one method per contract used (none) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-ADM01-004-FE-04 |
| HF reference | HF-TADM-23-tenant-settings-and-branding.html states: Branding, Limits, Feedback types, Feedback statuses, Unsaved changes warning, Logo file too large, Limit above the plan, Tenant suspended; UX tests: UX-TADM-23-01, UX-TADM-23-02, UX-TADM-23-03, UX-TADM-23-04, UX-TADM-23-05, UX-TADM-23-06, UX-TADM-23-07, UX-TADM-23-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/services/tenantsettingsandbranding.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-004 and the contracts |

### ST-ADM01-004-FE-02 - useTenantSettingsAndBranding (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/monitoring/hooks/useTenantSettingsAndBranding.ts |
| Classes and methods | `useTenantSettingsAndBranding`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-ADM01-004-FE-03 |
| HF reference | HF-TADM-23-tenant-settings-and-branding.html states: Branding, Limits, Feedback types, Feedback statuses, Unsaved changes warning, Logo file too large, Limit above the plan, Tenant suspended; UX tests: UX-TADM-23-01, UX-TADM-23-02, UX-TADM-23-03, UX-TADM-23-04, UX-TADM-23-05, UX-TADM-23-06, UX-TADM-23-07, UX-TADM-23-08 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/hooks/useTenantSettingsAndBranding.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-ADM01-004 and the contracts |

### ST-ADM01-004-FE-01 - TenantSettingsAndBrandingPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx |
| Classes and methods | `TenantSettingsAndBrandingPage`: render(), handleBranding(), handleLimits(), handleFeedbackTypes(), handleFeedbackStatuses(), handlePreview(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-TADM-23-01 · Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), ... (the shared control is built by ST-ADM01-006-BE-01 of US-ADM01-006; this card shows or applies it for this story); A01 · AC-SEC-TADM-23-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-ADM01-006-BE-01 of US-ADM01-006; this card shows or applies it for this story) |
| Depends on | ST-ADM01-004-FE-02 |
| HF reference | HF-TADM-23-tenant-settings-and-branding.html states: Branding, Limits, Feedback types, Feedback statuses, Unsaved changes warning, Logo file too large, Limit above the plan, Tenant suspended; UX tests: UX-TADM-23-01, UX-TADM-23-02, UX-TADM-23-03, UX-TADM-23-04, UX-TADM-23-05, UX-TADM-23-06, UX-TADM-23-07, UX-TADM-23-08 (this card owns the UX spec of the page) |
| Test first | TC-ADM01-004-J01/TC-ADM01-004-E01, TC-ADM01-004-J02/TC-ADM01-004-E02, TC-ADM01-004-J03/TC-ADM01-004-E03, TC-ADM01-004-J04/TC-ADM01-004-E04, TC-ADM01-004-J05/TC-ADM01-004-E05, TC-ADM01-004-S01 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-ADM-01/pseudo-code/frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-ADM01-004-J01/TC-ADM01-004-E01, TC-ADM01-004-J02/TC-ADM01-004-E02, TC-ADM01-004-J03/TC-ADM01-004-E03, TC-ADM01-004-J04/TC-ADM01-004-E04, TC-ADM01-004-J05/TC-ADM01-004-E05, TC-ADM01-004-S01 pass; the class is under its size limits; the trace tags name story US-ADM01-004 and the contracts; the security test TC-ADM01-004-S01 of AC-SEC-TADM-23-01 passes and `@owasp A01 AC-SEC-TADM-23-01` is in the class block of the pseudo-code; the security test TC-ADM01-004-S02 of AC-SEC-TADM-23-02 passes and `@owasp A01 AC-SEC-TADM-23-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-TADM-23-01 | TC-ADM01-004-J01, TC-ADM01-004-E01 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-TADM-23-02 | TC-ADM01-004-J02, TC-ADM01-004-E02 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-TADM-23-03 | TC-ADM01-004-J03, TC-ADM01-004-E03 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-TADM-23-04 | TC-ADM01-004-J04, TC-ADM01-004-E04 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-TADM-23-05 | TC-ADM01-004-J05, TC-ADM01-004-E05 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-SEC-TADM-23-01 | TC-ADM01-004-S01 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |
| AC-SEC-TADM-23-02 | TC-ADM01-004-S02 | ST-ADM01-004-FE-01 | frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | LLD EPIC-ADM-01 section 6.4 |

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