# Sub-tasks - US-FBK01-001 Feedback Console screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-FBK01-001 - Feedback Console screen (Frontend) |
| Epic | EPIC-FBK-01 Feedback, annotations and collaboration |
| Built from | Story set v0.1, LLD EPIC-FBK-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-FBK01-001-FE-01, ST-FBK01-001-FE-02, ST-FBK01-001-FE-03, ST-FBK01-001-FE-04) |
| Contracts | owns none; uses API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-FBK-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| FBK01-001-A01 | AC-TADM-25-01: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Stat tiles; then set the filter to everything, pending or past ... | TC-FBK01-001-J01 | TC-FBK01-001-E01 | ST-FBK01-001-FE-01 |
| FBK01-001-A02 | AC-TADM-25-02: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Filters and search; then status, type, person, date, search. | TC-FBK01-001-J02 | TC-FBK01-001-E02 | ST-FBK01-001-FE-01 |
| FBK01-001-A03 | AC-TADM-25-03: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Open (section); then shows items of that section through the ... | TC-FBK01-001-J03 | TC-FBK01-001-E03 | ST-FBK01-001-FE-01 |
| FBK01-001-A04 | AC-TADM-25-04: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: All sections; then back to the section list. | TC-FBK01-001-J04 | TC-FBK01-001-E04 | ST-FBK01-001-FE-01 |
| FBK01-001-A05 | AC-TADM-25-05: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Reply; then drawer with required reply and status after the ... | TC-FBK01-001-J05 | TC-FBK01-001-E05 | ST-FBK01-001-FE-01 |
| FBK01-001-A06 | AC-TADM-25-06: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Row menu; then mark as another status; Assign an owner (drawer ... | TC-FBK01-001-J06 | TC-FBK01-001-E06 | ST-FBK01-001-FE-01 |
| FBK01-001-A07 | AC-TADM-25-07: Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Export; then toast saying the filtered list would be downloaded. | TC-FBK01-001-J07 | TC-FBK01-001-E07 | ST-FBK01-001-FE-01 |
| FBK01-001-A08 | AC-TADM-25-08: Given the Feedback Console screen is open for an allowed role; then status (Tag): Pending, Reviewed and Resolved, with a history of each change ... | TC-FBK01-001-J08 | TC-FBK01-001-E08 | ST-FBK01-001-FE-01 |
| FBK01-001-A09 | AC-TADM-25-09: Given the Feedback Console screen is open for an allowed role; then past due (Tile): Items still open after their due date; escalated by a tenant ... | TC-FBK01-001-J09 | TC-FBK01-001-E09 | ST-FBK01-001-FE-01 |
| FBK01-001-A10 | AC-TADM-25-10: Given the Feedback Console screen is open for an allowed role; then own tenant only (Note): Only the feedback of the tenant is shown; anonymous ... | TC-FBK01-001-J10 | TC-FBK01-001-E10 | ST-FBK01-001-FE-01 |
| FBK01-001-A11 | AC-SEC-TADM-25-01: Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same ... | TC-FBK01-001-S01 (security suite) | - | ST-FBK01-001-FE-01 |
| FBK01-001-A12 | AC-SEC-TADM-25-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-FBK01-001-S02 (security suite) | - | ST-FBK01-001-FE-01 |

Contract tests: TC-FBK01-001-C01 (API-FBK-01, Playwright), TC-FBK01-001-C02 (API-FBK-02, Playwright), TC-FBK01-001-C06 (API-FBK-06, Playwright), TC-FBK01-001-C07 (API-FBK-07, Playwright), TC-FBK01-001-C03 (API-FBK-03, Playwright), TC-FBK01-001-C04 (API-FBK-04, Playwright), TC-FBK01-001-C05 (API-FBK-05, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-FBK01-001-FE-04 | own unit tests of the class | `FeedbackConsoleSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-FBK01-001-FE-03 | own unit tests of the class | `FeedbackConsoleService`: one method per contract used (createFeedback, listFeedback, ... |
| 3 | ST-FBK01-001-FE-02 | own unit tests of the class | `useFeedbackConsole`: load(), submit(), reset() |
| 4 | ST-FBK01-001-FE-01 | TC-FBK01-001-J01, TC-FBK01-001-J02, TC-FBK01-001-J03, TC-FBK01-001-J04 | `FeedbackConsolePage`: render(), handleByDocumentAndSection(), handleFilters(), ... |

The last card, ST-FBK01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-FBK01-001-FE-04 - FeedbackConsoleSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/feedback/schemas/feedbackconsole.schema.ts |
| Classes and methods | `FeedbackConsoleSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-TADM-25-feedback-console.html states: By section, Items of a section, Reply to feedback, Assign an owner, Feedback window closed, No feedback yet, Tenant suspended; UX tests: UX-TADM-25-01, UX-TADM-25-02, UX-TADM-25-03, UX-TADM-25-04, UX-TADM-25-05, UX-TADM-25-06, UX-TADM-25-07 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/frontend/src/features/feedback/schemas/feedbackconsole.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-001 and the contracts |

### ST-FBK01-001-FE-03 - FeedbackConsoleService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/feedback/services/feedbackconsole.service.ts |
| Classes and methods | `FeedbackConsoleService`: one method per contract used (createFeedback, listFeedback, createFeedbackExport, createFeedbackWindow, getFeedback, createFeedbackReply, setFeedbackStatus) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-FBK01-001-FE-04, API-FBK-01, API-FBK-02, API-FBK-06, API-FBK-07, API-FBK-03, API-FBK-04, API-FBK-05 |
| HF reference | HF-TADM-25-feedback-console.html states: By section, Items of a section, Reply to feedback, Assign an owner, Feedback window closed, No feedback yet, Tenant suspended; UX tests: UX-TADM-25-01, UX-TADM-25-02, UX-TADM-25-03, UX-TADM-25-04, UX-TADM-25-05, UX-TADM-25-06, UX-TADM-25-07 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/frontend/src/features/feedback/services/feedbackconsole.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-001 and the contracts |

### ST-FBK01-001-FE-02 - useFeedbackConsole (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/feedback/hooks/useFeedbackConsole.ts |
| Classes and methods | `useFeedbackConsole`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-FBK01-001-FE-03 |
| HF reference | HF-TADM-25-feedback-console.html states: By section, Items of a section, Reply to feedback, Assign an owner, Feedback window closed, No feedback yet, Tenant suspended; UX tests: UX-TADM-25-01, UX-TADM-25-02, UX-TADM-25-03, UX-TADM-25-04, UX-TADM-25-05, UX-TADM-25-06, UX-TADM-25-07 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/frontend/src/features/feedback/hooks/useFeedbackConsole.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-FBK01-001 and the contracts |

### ST-FBK01-001-FE-01 - FeedbackConsolePage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx |
| Classes and methods | `FeedbackConsolePage`: render(), handleByDocumentAndSection(), handleFilters(), handleStatus(), handlePastDue(), handleOwnTenantOnly(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-TADM-25-01 · Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), ... (the shared control is built by ST-FBK01-008-BE-01 of US-FBK01-008; this card shows or applies it for this story); A01 · AC-SEC-TADM-25-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-FBK01-008-BE-01 of US-FBK01-008; this card shows or applies it for this story) |
| Depends on | ST-FBK01-001-FE-02 |
| HF reference | HF-TADM-25-feedback-console.html states: By section, Items of a section, Reply to feedback, Assign an owner, Feedback window closed, No feedback yet, Tenant suspended; UX tests: UX-TADM-25-01, UX-TADM-25-02, UX-TADM-25-03, UX-TADM-25-04, UX-TADM-25-05, UX-TADM-25-06, UX-TADM-25-07 (this card owns the UX spec of the page) |
| Test first | TC-FBK01-001-J01/TC-FBK01-001-E01, TC-FBK01-001-J02/TC-FBK01-001-E02, TC-FBK01-001-J03/TC-FBK01-001-E03, TC-FBK01-001-J04/TC-FBK01-001-E04, TC-FBK01-001-J05/TC-FBK01-001-E05, TC-FBK01-001-J06/TC-FBK01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-FBK-01/pseudo-code/frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: any date comparison uses the shared day helper; test with the clock at 23:00 local time; Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-FBK01-001-J01/TC-FBK01-001-E01, TC-FBK01-001-J02/TC-FBK01-001-E02, TC-FBK01-001-J03/TC-FBK01-001-E03, TC-FBK01-001-J04/TC-FBK01-001-E04, TC-FBK01-001-J05/TC-FBK01-001-E05, TC-FBK01-001-J06/TC-FBK01-001-E06 pass; the class is under its size limits; the trace tags name story US-FBK01-001 and the contracts; the security test TC-FBK01-001-S01 of AC-SEC-TADM-25-01 passes and `@owasp A01 AC-SEC-TADM-25-01` is in the class block of the pseudo-code; the security test TC-FBK01-001-S02 of AC-SEC-TADM-25-02 passes and `@owasp A01 AC-SEC-TADM-25-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-TADM-25-01 | TC-FBK01-001-J01, TC-FBK01-001-E01 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-02 | TC-FBK01-001-J02, TC-FBK01-001-E02 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-03 | TC-FBK01-001-J03, TC-FBK01-001-E03 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-04 | TC-FBK01-001-J04, TC-FBK01-001-E04 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-05 | TC-FBK01-001-J05, TC-FBK01-001-E05 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-06 | TC-FBK01-001-J06, TC-FBK01-001-E06 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-07 | TC-FBK01-001-J07, TC-FBK01-001-E07 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-08 | TC-FBK01-001-J08, TC-FBK01-001-E08 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-09 | TC-FBK01-001-J09, TC-FBK01-001-E09 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-TADM-25-10 | TC-FBK01-001-J10, TC-FBK01-001-E10 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-SEC-TADM-25-01 | TC-FBK01-001-S01 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |
| AC-SEC-TADM-25-02 | TC-FBK01-001-S02 | ST-FBK01-001-FE-01 | frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | LLD EPIC-FBK-01 section 6.1 |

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