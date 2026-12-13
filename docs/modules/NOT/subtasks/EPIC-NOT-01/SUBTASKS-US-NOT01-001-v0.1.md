# Sub-tasks - US-NOT01-001 Notifications and Webhooks screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-NOT01-001 - Notifications and Webhooks screen (Frontend) |
| Epic | EPIC-NOT-01 Notifications, events, e-mail and webhooks |
| Built from | Story set v0.1, LLD EPIC-NOT-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-NOT01-001-FE-01, ST-NOT01-001-FE-02, ST-NOT01-001-FE-03, ST-NOT01-001-FE-04) |
| Contracts | owns none; uses API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-NOT-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| NOT01-001-A01 | AC-TADM-26-01: Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Add webhook; then drawer: address (https, duplicate) ... | TC-NOT01-001-J01 | TC-NOT01-001-E01 | ST-NOT01-001-FE-01 |
| NOT01-001-A02 | AC-TADM-26-02: Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Deliveries; then drawer listing deliveries; Re-send on ... | TC-NOT01-001-J02 | TC-NOT01-001-E02 | ST-NOT01-001-FE-01 |
| NOT01-001-A03 | AC-TADM-26-03: Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Row menu; then send a test event, pause or resume, ... | TC-NOT01-001-J03 | TC-NOT01-001-E03 | ST-NOT01-001-FE-01 |
| NOT01-001-A04 | AC-TADM-26-04: Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Channels toggles; then switch each channel on or off ... | TC-NOT01-001-J04 | TC-NOT01-001-E04 | ST-NOT01-001-FE-01 |
| NOT01-001-A05 | AC-TADM-26-05: Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Edit wording; then drawer with language, subject, ... | TC-NOT01-001-J05 | TC-NOT01-001-E05 | ST-NOT01-001-FE-01 |
| NOT01-001-A06 | AC-TADM-26-06: Given the Notifications and Webhooks screen is open for an allowed role; then send or hand over (Note): Per event, the platform sends the message or ... | TC-NOT01-001-J06 | TC-NOT01-001-E06 | ST-NOT01-001-FE-01 |
| NOT01-001-A07 | AC-SEC-TADM-26-01: Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same ... | TC-NOT01-001-S01 (security suite) | - | ST-NOT01-001-FE-01 |
| NOT01-001-A08 | AC-SEC-TADM-26-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-NOT01-001-S02 (security suite) | - | ST-NOT01-001-FE-01 |

Contract tests: TC-NOT01-001-C01 (API-WHK-01, Playwright), TC-NOT01-001-C02 (API-WHK-02, Playwright), TC-NOT01-001-C09 (API-WHK-09, Playwright), TC-NOT01-001-C03 (API-WHK-03, Playwright), TC-NOT01-001-C04 (API-WHK-04, Playwright), TC-NOT01-001-C05 (API-WHK-05, Playwright), TC-NOT01-001-C07 (API-WHK-07, Playwright), TC-NOT01-001-C08 (API-WHK-08, Playwright), TC-NOT01-001-C06 (API-WHK-06, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-NOT01-001-FE-04 | own unit tests of the class | `NotificationsAndWebhooksSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-NOT01-001-FE-03 | own unit tests of the class | `NotificationsAndWebhooksService`: one method per contract used (registerWebhook, ... |
| 3 | ST-NOT01-001-FE-02 | own unit tests of the class | `useNotificationsAndWebhooks`: load(), submit(), reset() |
| 4 | ST-NOT01-001-FE-01 | TC-NOT01-001-J01, TC-NOT01-001-J02, TC-NOT01-001-J03, TC-NOT01-001-J04 | `NotificationsAndWebhooksPage`: render(), handleWebhooks(), handleDeliveries(), ... |

The last card, ST-NOT01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-NOT01-001-FE-04 - NotificationsAndWebhooksSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/settings/schemas/notificationsandwebhooks.schema.ts |
| Classes and methods | `NotificationsAndWebhooksSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-TADM-26-notifications-and-webhooks.html states: Webhooks, Channels, Wording, Add a webhook, Signing secret shown once, Test event result, Deliveries, Webhook paused, Tenant suspended; UX tests: UX-TADM-26-01, UX-TADM-26-02, UX-TADM-26-03, UX-TADM-26-04, UX-TADM-26-05, UX-TADM-26-06, UX-TADM-26-07, UX-TADM-26-08, UX-TADM-26-09 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/frontend/src/features/settings/schemas/notificationsandwebhooks.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-001 and the contracts |

### ST-NOT01-001-FE-03 - NotificationsAndWebhooksService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/settings/services/notificationsandwebhooks.service.ts |
| Classes and methods | `NotificationsAndWebhooksService`: one method per contract used (registerWebhook, listWebhooks, listEventTypes, getWebhook, updateWebhook, deleteWebhook, listWebhookDeliveries, resendWebhookDelivery, testWebhook) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-NOT01-001-FE-04, API-WHK-01, API-WHK-02, API-WHK-09, API-WHK-03, API-WHK-04, API-WHK-05, API-WHK-07, API-WHK-08, API-WHK-06 |
| HF reference | HF-TADM-26-notifications-and-webhooks.html states: Webhooks, Channels, Wording, Add a webhook, Signing secret shown once, Test event result, Deliveries, Webhook paused, Tenant suspended; UX tests: UX-TADM-26-01, UX-TADM-26-02, UX-TADM-26-03, UX-TADM-26-04, UX-TADM-26-05, UX-TADM-26-06, UX-TADM-26-07, UX-TADM-26-08, UX-TADM-26-09 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/frontend/src/features/settings/services/notificationsandwebhooks.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-001 and the contracts |

### ST-NOT01-001-FE-02 - useNotificationsAndWebhooks (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/settings/hooks/useNotificationsAndWebhooks.ts |
| Classes and methods | `useNotificationsAndWebhooks`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-NOT01-001-FE-03 |
| HF reference | HF-TADM-26-notifications-and-webhooks.html states: Webhooks, Channels, Wording, Add a webhook, Signing secret shown once, Test event result, Deliveries, Webhook paused, Tenant suspended; UX tests: UX-TADM-26-01, UX-TADM-26-02, UX-TADM-26-03, UX-TADM-26-04, UX-TADM-26-05, UX-TADM-26-06, UX-TADM-26-07, UX-TADM-26-08, UX-TADM-26-09 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/frontend/src/features/settings/hooks/useNotificationsAndWebhooks.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-NOT01-001 and the contracts |

### ST-NOT01-001-FE-01 - NotificationsAndWebhooksPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx |
| Classes and methods | `NotificationsAndWebhooksPage`: render(), handleWebhooks(), handleDeliveries(), handleChannels(), handleSendOrHandOver(), handleWording(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-TADM-26-01 · Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), ... (the shared control is built by ST-NOT01-003-BE-01 of US-NOT01-003; this card shows or applies it for this story); A01 · AC-SEC-TADM-26-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-NOT01-003-BE-01 of US-NOT01-003; this card shows or applies it for this story) |
| Depends on | ST-NOT01-001-FE-02 |
| HF reference | HF-TADM-26-notifications-and-webhooks.html states: Webhooks, Channels, Wording, Add a webhook, Signing secret shown once, Test event result, Deliveries, Webhook paused, Tenant suspended; UX tests: UX-TADM-26-01, UX-TADM-26-02, UX-TADM-26-03, UX-TADM-26-04, UX-TADM-26-05, UX-TADM-26-06, UX-TADM-26-07, UX-TADM-26-08, UX-TADM-26-09 (this card owns the UX spec of the page) |
| Test first | TC-NOT01-001-J01/TC-NOT01-001-E01, TC-NOT01-001-J02/TC-NOT01-001-E02, TC-NOT01-001-J03/TC-NOT01-001-E03, TC-NOT01-001-J04/TC-NOT01-001-E04, TC-NOT01-001-J05/TC-NOT01-001-E05, TC-NOT01-001-J06/TC-NOT01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-NOT-01/pseudo-code/frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-NOT01-001-J01/TC-NOT01-001-E01, TC-NOT01-001-J02/TC-NOT01-001-E02, TC-NOT01-001-J03/TC-NOT01-001-E03, TC-NOT01-001-J04/TC-NOT01-001-E04, TC-NOT01-001-J05/TC-NOT01-001-E05, TC-NOT01-001-J06/TC-NOT01-001-E06 pass; the class is under its size limits; the trace tags name story US-NOT01-001 and the contracts; the security test TC-NOT01-001-S01 of AC-SEC-TADM-26-01 passes and `@owasp A01 AC-SEC-TADM-26-01` is in the class block of the pseudo-code; the security test TC-NOT01-001-S02 of AC-SEC-TADM-26-02 passes and `@owasp A01 AC-SEC-TADM-26-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-TADM-26-01 | TC-NOT01-001-J01, TC-NOT01-001-E01 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-TADM-26-02 | TC-NOT01-001-J02, TC-NOT01-001-E02 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-TADM-26-03 | TC-NOT01-001-J03, TC-NOT01-001-E03 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-TADM-26-04 | TC-NOT01-001-J04, TC-NOT01-001-E04 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-TADM-26-05 | TC-NOT01-001-J05, TC-NOT01-001-E05 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-TADM-26-06 | TC-NOT01-001-J06, TC-NOT01-001-E06 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-SEC-TADM-26-01 | TC-NOT01-001-S01 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |
| AC-SEC-TADM-26-02 | TC-NOT01-001-S02 | ST-NOT01-001-FE-01 | frontend/src/features/settings/components/NotificationsAndWebhooksPage/NotificationsAndWebhooksPage.tsx | LLD EPIC-NOT-01 section 6.1 |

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