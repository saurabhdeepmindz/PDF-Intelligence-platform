# Workflow test cases - EPIC-RCH-01 Tables, images, forms and rich element extraction

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W8 | TC-RCH01-001-W01 | US-RCH01-001 | A1 Consuming application (system) |

### TC-RCH01-001-W01 - W8 Extract tables and form fields

| Item | Value |
|---|---|
| Journey | W8 - Extract tables and form fields (module) |
| Owner story | US-RCH01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | The application asks for tables or form fields of a document that has been read. |
| Pre-conditions | The document has been read and its text is available. |
| Outcome | The application receives tables in the format it chose, and form fields with their names, types and values. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-RCH01-002-W01, TC-RCH01-003-W01, TC-RCH01-004-W01, TC-RCH01-005-W01, TC-RCH01-006-W01, TC-RCH01-007-W01, TC-RCH01-008-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}API API-CNT-05 - GET /api/v1/documents/{document_id}/content/fields{/blue} | The application asks for the tables, the form fields, or both, and names a format for tables. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform detects tables, including those without borders and those over several pages. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform returns each table as JSON, CSV or Excel with merged cells and header rows reported. |
| 4 | A1 Consuming application (system): demo account | {blue}API API-CNT-05 - GET /api/v1/documents/{document_id}/content/fields{/blue} | The platform reads the fields of fillable forms with name, type and value, and lists empty fields too. |
| 5 | A1 Consuming application (system): demo account | {blue}API API-CNT-05 - GET /api/v1/documents/{document_id}/content/fields{/blue} | The platform reads label and value pairs from other documents with the position of each value. |
| 6 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform flags tables and pairs it is unsure about for human review. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The application receives the result with page and position for each item. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The document has no form fields, so the platform says so instead of returning an empty list. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | A table is doubtful, so it is flagged and a reviewer corrects it later. (see W13) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The document has not been read yet, so the request waits for or triggers reading. (see W7) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-PIP-01 | Step contract in the pipeline library | After the last step, check that the result is visible or usable through the interface of EPIC-PIP-01 (Pipeline runner (runs this step)) |
| EPIC-EXT-01 | Page and layout results | After the last step, check that the result is visible or usable through the interface of EPIC-EXT-01 (Content extraction) |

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