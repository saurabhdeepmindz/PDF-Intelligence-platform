# Sub-tasks - US-DOC01-001 Documents screen

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose and status

Each card below is one piece of work a developer can pick up: it names the file, class and method, what to do, what it needs, the test written first and when it is done. The IDs were reserved by the LLD and are not changed here.

| Item | Value |
|---|---|
| Story | US-DOC01-001 - Documents screen (Frontend) |
| Epic | EPIC-DOC-01 Document repository, versions, retention and recycle bin |
| Built from | Story set v0.1, LLD EPIC-DOC-01 v0.1 section 6.1, API contract draft v1.0.0-draft.1 |
| Sub-task cards | 4 (ST-DOC01-001-FE-01, ST-DOC01-001-FE-02, ST-DOC01-001-FE-03, ST-DOC01-001-FE-04) |
| Contracts | owns none; uses API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10 |
| Pseudo-code | Written in LLD Pass 2 (11 Dec 2026): `lld/EPIC-DOC-01/pseudo-code/`; each card names its file. |
| Version | 0.1 |

## 2. Acceptance criteria and tests

Security criteria have one security test (S) each; the other criteria have the pair for the story type. Test IDs follow the story page.

| Criterion | Meaning | Vitest case | Playwright case | Made to pass by |
|---|---|---|---|---|
| DOC01-001-A01 | AC-TADM-24-01: Given Tenant administrator (Full) is on the Documents screen, when they use: Search, Status and Type filters, sort, pages; then work on the sample ... | TC-DOC01-001-J01 | TC-DOC01-001-E01 | ST-DOC01-001-FE-01 |
| DOC01-001-A02 | AC-TADM-24-02: Given Tenant administrator (Full) is on the Documents screen, when they use: Upload documents; then side panel; title is required; the new document ... | TC-DOC01-001-J02 | TC-DOC01-001-E02 | ST-DOC01-001-FE-01 |
| DOC01-001-A03 | AC-TADM-24-03: Given Tenant administrator (Full) is on the Documents screen, when they use: Re-run on a failed document; then becomes Processing. | TC-DOC01-001-J03 | TC-DOC01-001-E03 | ST-DOC01-001-FE-01 |
| DOC01-001-A04 | AC-TADM-24-04: Given Tenant administrator (Full) is on the Documents screen, when they use: Row menu: legal hold, move to recycle bin; then confirm dialog; a ... | TC-DOC01-001-J04 | TC-DOC01-001-E04 | ST-DOC01-001-FE-01 |
| DOC01-001-A05 | AC-TADM-24-05: Given Tenant administrator (Full) is on the Documents screen, when they use: Open on a document; then missing screen - coming soon. | TC-DOC01-001-J05 | TC-DOC01-001-E05 | ST-DOC01-001-FE-01 |
| DOC01-001-A06 | AC-TADM-24-06: Given the Documents screen is open for an allowed role; then where it is (Column): The current step, or the reason for a failure in plain words. | TC-DOC01-001-J06 | TC-DOC01-001-E06 | ST-DOC01-001-FE-01 |
| DOC01-001-A07 | AC-TADM-24-07: Given the Documents screen is open for an allowed role; then more actions (Menu): Move a document to the recycle bin, or put it on legal hold ... | TC-DOC01-001-J07 | TC-DOC01-001-E07 | ST-DOC01-001-FE-01 |
| DOC01-001-A08 | AC-SEC-TADM-24-01: Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same ... | TC-DOC01-001-S01 (security suite) | - | ST-DOC01-001-FE-01 |
| DOC01-001-A09 | AC-SEC-TADM-24-02: Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is ... | TC-DOC01-001-S02 (security suite) | - | ST-DOC01-001-FE-01 |

Contract tests: TC-DOC01-001-C06 (API-DOC-06, Playwright), TC-DOC01-001-C07 (API-DOC-07, Playwright), TC-DOC01-001-C09 (API-DOC-09, Playwright), TC-DOC01-001-C10 (API-DOC-10, Playwright).

## 3. What must exist first

No foundation card (story number 000) is needed. The cards depend only on each other, listed in section 4.

## 4. Work order (test first)

| Order | Sub-task | Tests to write first | Then write |
|---|---|---|---|
| 1 | ST-DOC01-001-FE-04 | own unit tests of the class | `DocumentsSchema`: comfort checks of the fields (the server decides) |
| 2 | ST-DOC01-001-FE-03 | own unit tests of the class | `DocumentsService`: one method per contract used (listDocuments, getDocument, ... |
| 3 | ST-DOC01-001-FE-02 | own unit tests of the class | `useDocuments`: load(), submit(), reset() |
| 4 | ST-DOC01-001-FE-01 | TC-DOC01-001-J01, TC-DOC01-001-J02, TC-DOC01-001-J03, TC-DOC01-001-J04 | `DocumentsPage`: render(), handleFilters(), handleStatus(), handleWhereItIs(), ... |

The last card, ST-DOC01-001-FE-01, also closes the story's tests: it holds the story's test files and the final run of all cases in section 2. The LLD reserves no separate test-pack ID; see section 8.

## 5. The sub-tasks

### ST-DOC01-001-FE-04 - DocumentsSchema (schema)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/documents/schemas/documents.schema.ts |
| Classes and methods | `DocumentsSchema`: comfort checks of the fields (the server decides) |
| What to do | Write the comfort checks of the fields in one schema (the server decides again). |
| Depends on | none inside this story |
| HF reference | HF-TADM-24-documents.html states: Documents, Failed only, Move to recycle bin, Upload a document, No documents yet, Loading, Delete refused (legal hold), Re-run limit reached, Tenant suspended, Panel - details, Panel - processing, Panel - failed, Panel - re-run limit reached, Panel - versions, Panel - on legal hold, Panel - in the recycle bin, Panel - not found, Confirm re-run, Confirm legal hold, Confirm move to recycle bin; UX tests: UX-TADM-24-01, UX-TADM-24-02, UX-TADM-24-03, UX-TADM-24-04, UX-TADM-24-05, UX-TADM-24-06, UX-TADM-24-07, UX-TADM-24-08, UX-TADM-24-09, UX-TADM-24-10, UX-TADM-24-11, UX-TADM-24-12, UX-TADM-24-13, UX-TADM-24-14, UX-TADM-24-15, UX-TADM-24-16, UX-TADM-24-17, UX-TADM-24-18, UX-TADM-24-19, UX-TADM-24-20 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DOC-01/pseudo-code/frontend/src/features/documents/schemas/documents.schema.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DOC01-001 and the contracts |

### ST-DOC01-001-FE-03 - DocumentsService (svc)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/documents/services/documents.service.ts |
| Classes and methods | `DocumentsService`: one method per contract used (listDocuments, getDocument, deleteDocument, restoreDocument) |
| What to do | One method per contract used; send exactly what the contract says; return data or the standard error unchanged. |
| Depends on | ST-DOC01-001-FE-04, API-DOC-06, API-DOC-07, API-DOC-09, API-DOC-10 |
| HF reference | HF-TADM-24-documents.html states: Documents, Failed only, Move to recycle bin, Upload a document, No documents yet, Loading, Delete refused (legal hold), Re-run limit reached, Tenant suspended, Panel - details, Panel - processing, Panel - failed, Panel - re-run limit reached, Panel - versions, Panel - on legal hold, Panel - in the recycle bin, Panel - not found, Confirm re-run, Confirm legal hold, Confirm move to recycle bin; UX tests: UX-TADM-24-01, UX-TADM-24-02, UX-TADM-24-03, UX-TADM-24-04, UX-TADM-24-05, UX-TADM-24-06, UX-TADM-24-07, UX-TADM-24-08, UX-TADM-24-09, UX-TADM-24-10, UX-TADM-24-11, UX-TADM-24-12, UX-TADM-24-13, UX-TADM-24-14, UX-TADM-24-15, UX-TADM-24-16, UX-TADM-24-17, UX-TADM-24-18, UX-TADM-24-19, UX-TADM-24-20 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DOC-01/pseudo-code/frontend/src/features/documents/services/documents.service.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DOC01-001 and the contracts |

### ST-DOC01-001-FE-02 - useDocuments (hook)

| Row | Content |
|---|---|
| Relative size | Small |
| Files | frontend/src/features/documents/hooks/useDocuments.ts |
| Classes and methods | `useDocuments`: load(), submit(), reset() |
| What to do | Hold the state of the screen: load, submit once (disable until the answer), reset; call the service only; never decide a rule. |
| Depends on | ST-DOC01-001-FE-03 |
| HF reference | HF-TADM-24-documents.html states: Documents, Failed only, Move to recycle bin, Upload a document, No documents yet, Loading, Delete refused (legal hold), Re-run limit reached, Tenant suspended, Panel - details, Panel - processing, Panel - failed, Panel - re-run limit reached, Panel - versions, Panel - on legal hold, Panel - in the recycle bin, Panel - not found, Confirm re-run, Confirm legal hold, Confirm move to recycle bin; UX tests: UX-TADM-24-01, UX-TADM-24-02, UX-TADM-24-03, UX-TADM-24-04, UX-TADM-24-05, UX-TADM-24-06, UX-TADM-24-07, UX-TADM-24-08, UX-TADM-24-09, UX-TADM-24-10, UX-TADM-24-11, UX-TADM-24-12, UX-TADM-24-13, UX-TADM-24-14, UX-TADM-24-15, UX-TADM-24-16, UX-TADM-24-17, UX-TADM-24-18, UX-TADM-24-19, UX-TADM-24-20 (the page card owns the UX spec) |
| Test first | own unit tests of the class; they carry the story and the criterion (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DOC-01/pseudo-code/frontend/src/features/documents/hooks/useDocuments.ts` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: every answer class (401, 403, 404, 422, 429, 5xx, network, late call) has a test ID; Credential question: not applicable (not a screen); Late call: not applicable (no session end in this story) |
| Done when | the unit tests of the class pass; the class is under its size limits; the trace tags name story US-DOC01-001 and the contracts |

### ST-DOC01-001-FE-01 - DocumentsPage (page)

| Row | Content |
|---|---|
| Relative size | Large |
| Files | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx |
| Classes and methods | `DocumentsPage`: render(), handleFilters(), handleStatus(), handleWhereItIs(), handleReRun(), handleMoreActions(), renderRefusal(), maskSecret(), showLockedState() |
| What to do | Draw the states of the HF page with the shared components; handlers call the hook only; show the contract's messages for every error; show only what the role may see. |
| OWASP | A01 · AC-SEC-TADM-24-01 · Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), ... (the shared control is built by ST-DOC01-009-BE-01 of US-DOC01-009; this card shows or applies it for this story); A01 · AC-SEC-TADM-24-02 · Given a user of one tenant, when they change an identifier in the address or the request to one that belongs ... (the shared control is built by ST-DOC01-009-BE-01 of US-DOC01-009; this card shows or applies it for this story) |
| Depends on | ST-DOC01-001-FE-02 |
| HF reference | HF-TADM-24-documents.html states: Documents, Failed only, Move to recycle bin, Upload a document, No documents yet, Loading, Delete refused (legal hold), Re-run limit reached, Tenant suspended, Panel - details, Panel - processing, Panel - failed, Panel - re-run limit reached, Panel - versions, Panel - on legal hold, Panel - in the recycle bin, Panel - not found, Confirm re-run, Confirm legal hold, Confirm move to recycle bin; UX tests: UX-TADM-24-01, UX-TADM-24-02, UX-TADM-24-03, UX-TADM-24-04, UX-TADM-24-05, UX-TADM-24-06, UX-TADM-24-07, UX-TADM-24-08, UX-TADM-24-09, UX-TADM-24-10, UX-TADM-24-11, UX-TADM-24-12, UX-TADM-24-13, UX-TADM-24-14, UX-TADM-24-15, UX-TADM-24-16, UX-TADM-24-17, UX-TADM-24-18, UX-TADM-24-19, UX-TADM-24-20 (this card owns the UX spec of the page) |
| Test first | TC-DOC01-001-J01/TC-DOC01-001-E01, TC-DOC01-001-J02/TC-DOC01-001-E02, TC-DOC01-001-J03/TC-DOC01-001-E03, TC-DOC01-001-J04/TC-DOC01-001-E04, TC-DOC01-001-J05/TC-DOC01-001-E05, TC-DOC01-001-J06/TC-DOC01-001-E06 (written from the criterion before the code; supporting tests carry the same story ID) |
| Pseudo-code | `lld/EPIC-DOC-01/pseudo-code/frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx` (status pseudo, written in LLD Pass 2). Copy it first and keep the `@status` and `@lld` tags. |
| Prevention checks | Identifiers in the path: not applicable (not a route); Rollback test: not applicable (no write); Date rule: not applicable (no date comparison in the story rules); Branch table: not applicable (not a shared client, guard or interceptor); Credential question: check whether a form carries a code, a password or an e-mail address; if yes, method post and the markup test; Late call: not applicable (no session end in this story) |
| Done when | TC-DOC01-001-J01/TC-DOC01-001-E01, TC-DOC01-001-J02/TC-DOC01-001-E02, TC-DOC01-001-J03/TC-DOC01-001-E03, TC-DOC01-001-J04/TC-DOC01-001-E04, TC-DOC01-001-J05/TC-DOC01-001-E05, TC-DOC01-001-J06/TC-DOC01-001-E06 pass; the class is under its size limits; the trace tags name story US-DOC01-001 and the contracts; the security test TC-DOC01-001-S01 of AC-SEC-TADM-24-01 passes and `@owasp A01 AC-SEC-TADM-24-01` is in the class block of the pseudo-code; the security test TC-DOC01-001-S02 of AC-SEC-TADM-24-02 passes and `@owasp A01 AC-SEC-TADM-24-02` is in the class block of the pseudo-code |

## 6. Trace of the story's sub-tasks

| Epic criterion | Test cases | Sub-task | File | LLD section |
|---|---|---|---|---|
| AC-TADM-24-01 | TC-DOC01-001-J01, TC-DOC01-001-E01 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-02 | TC-DOC01-001-J02, TC-DOC01-001-E02 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-03 | TC-DOC01-001-J03, TC-DOC01-001-E03 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-04 | TC-DOC01-001-J04, TC-DOC01-001-E04 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-05 | TC-DOC01-001-J05, TC-DOC01-001-E05 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-06 | TC-DOC01-001-J06, TC-DOC01-001-E06 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-TADM-24-07 | TC-DOC01-001-J07, TC-DOC01-001-E07 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-SEC-TADM-24-01 | TC-DOC01-001-S01 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |
| AC-SEC-TADM-24-02 | TC-DOC01-001-S02 | ST-DOC01-001-FE-01 | frontend/src/features/documents/components/DocumentsPage/DocumentsPage.tsx | LLD EPIC-DOC-01 section 6.1 |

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