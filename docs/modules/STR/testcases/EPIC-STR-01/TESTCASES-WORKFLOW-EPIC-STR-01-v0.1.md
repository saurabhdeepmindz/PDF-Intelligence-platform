# Workflow test cases - EPIC-STR-01 AI document structuring

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W9 | TC-STR01-001-W01 | US-STR01-001 | A1 Consuming application (system) |

### TC-STR01-001-W01 - W9 Build the structure of a document

| Item | Value |
|---|---|
| Journey | W9 - Build the structure of a document (module) |
| Owner story | US-STR01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | The consuming application asks for a structure, or the chosen pipeline reaches the structuring step. |
| Pre-conditions | The document is stored, validated and its text and layout have been extracted. |
| Outcome | A checked structure of the document, with confidence and ambiguity flags, is stored and available through the API. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-STR01-002-W01, TC-STR01-003-W01, TC-STR01-004-W01, TC-STR01-005-W01, TC-STR01-006-W01, TC-STR01-007-W01, TC-STR01-008-W01, TC-STR01-009-W01, TC-STR01-010-W01, TC-STR01-011-W01, TC-STR01-012-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}API API-CNT-06 - GET /api/v1/documents/{document_id}/content/structure{/blue} | The consuming application requests the structure of a document, or the pipeline reaches this step. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform gathers the extracted text, layout and font signals. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform finds headings and their levels using rules first and AI where rules are not enough. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform attaches paragraphs, tables and figures to the right section and keeps the original numbering. |
| 5 | A1 Consuming application (system): demo account | {blue}API API-CNT-06 - GET /api/v1/documents/{document_id}/content/structure{/blue} | Long documents are handled in parts and joined back into one structure. |
| 6 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks the structure against the standard output form. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | Uncertain headings and placements are flagged with a confidence value. |
| 8 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The structure is stored and the consuming application is told it is ready. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The check finds a problem, so the platform corrects the structure once more before storing it. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | Many items are flagged as uncertain, so the document is sent to review. (see W13) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The text could not be read well enough, so structuring waits for a better reading. (see W7) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-PIP-01 | Step contract in the pipeline library | After the last step, check that the result is visible or usable through the interface of EPIC-PIP-01 (Pipeline runner (runs this step)) |
| EPIC-AIG-01 | Model gateway port; prompt library | After the last step, check that the result is visible or usable through the interface of EPIC-AIG-01 (AI gateway (model calls and prompts)) |
| EPIC-EXT-01 | Layout signals | After the last step, check that the result is visible or usable through the interface of EPIC-EXT-01 (Content extraction) |

## 3. Rules applied

1. Steps come from the workflow document; every step names a role and a screen or call. A step with no matching screen is marked Coming soon, never skipped silently.
2. Roles are the demo accounts of test data set T1; refusal by another role is a negative step.
3. After the last step the journey checks the result in the other epic it depends on.
4. Each journey has its own data and cleans up or runs on a fresh seed.
5. Screenshots and video are kept. A journey that cannot run yet is a named skip with an owner.

## 4. Open points

| Point | Suggested answer | Owner |
|---|---|---|
| Screen or call for each step was matched by words, not by the IA's step table | {blue}Confirm each match when the first journey is written{/blue} | Tester |
| Pseudo-code and the console are not built, so no journey can run yet | {blue}Named skip, owner delivery lead{/blue} | Delivery lead |

## 5. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the workflows, stories and demo accounts; for review |