# Workflow test cases - EPIC-OPS-01 PDF core operations: merge, split, rotate, stamp and more

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W6 | TC-OPS01-001-W01 | US-OPS01-001 | A1 Consuming application (system) |

### TC-OPS01-001-W01 - W6 Merge, split or reorder pages

| Item | Value |
|---|---|
| Journey | W6 - Merge, split or reorder pages (module) |
| Owner story | US-OPS01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | The application needs a different arrangement of the pages of one or more documents. |
| Pre-conditions | The source documents exist for the tenant and the application is allowed to use them. |
| Outcome | A new document exists with the requested pages, and its page count is returned. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-OPS01-002-W01, TC-OPS01-003-W01, TC-OPS01-004-W01, TC-OPS01-005-W01, TC-OPS01-006-W01, TC-OPS01-007-W01, TC-OPS01-008-W01, TC-OPS01-009-W01, TC-OPS01-010-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}API API-DOC-18 - POST /api/v1/documents/operations/merge{/blue} | The application names the documents and states the operation: merge, split, or page change. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}API API-DOC-17 - GET /api/v1/documents/{document_id}/pages/{page_number}/image{/blue} | The platform checks that all page ranges fall inside the documents. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform applies the operations in the order given. |
| 4 | A1 Consuming application (system): demo account | {blue}API API-DOC-17 - GET /api/v1/documents/{document_id}/pages/{page_number}/image{/blue} | The platform stores the result as a new document with its own number. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform leaves the source documents unchanged. Audit entry is written. |
| 6 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records each operation in the processing history. Audit entry is written. |
| 7 | A1 Consuming application (system): demo account | {blue}API API-DOC-17 - GET /api/v1/documents/{document_id}/pages/{page_number}/image{/blue} | The platform returns the new document number and the new page count. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | A page range falls outside the document, so the platform refuses the request and says which range is wrong. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | A source document is quarantined or not yet checked, so it cannot be used. (see W3) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The new document should be processed and read afterwards. (see W1) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-PIP-01 | Step contract in the pipeline library | After the last step, check that the result is visible or usable through the interface of EPIC-PIP-01 (Pipeline runner (runs this step)) |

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