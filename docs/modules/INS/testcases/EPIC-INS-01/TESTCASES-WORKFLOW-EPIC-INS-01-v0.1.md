# Workflow test cases - EPIC-INS-01 AI understanding, answers and insights

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W10 | TC-INS01-001-W01 | US-INS01-001 | A1 Consuming application (system) |

### TC-INS01-001-W01 - W10 Ask a question about a document

| Item | Value |
|---|---|
| Journey | W10 - Ask a question about a document (module) |
| Owner story | US-INS01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | The consuming application sends a question about a document. |
| Pre-conditions | The document is processed and the caller may read it. |
| Outcome | The application receives an answer with citations to page and position, or a clear statement that the document does not answer the question. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-INS01-002-W01, TC-INS01-003-W01, TC-INS01-004-W01, TC-INS01-005-W01, TC-INS01-006-W01, TC-INS01-007-W01, TC-INS01-008-W01, TC-INS01-009-W01, TC-INS01-010-W01, TC-INS01-011-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}API API-CNT-12 - POST /api/v1/documents/{document_id}/content/questions{/blue} | The consuming application sends the question and the document identifier. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}API API-CNT-11 - POST /api/v1/documents/{document_id}/content/extractions{/blue} | The platform checks that the caller may read the document. |
| 3 | A1 Consuming application (system): demo account | {blue}API API-CNT-12 - POST /api/v1/documents/{document_id}/content/questions{/blue} | The platform selects the passages of the document that relate to the question. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform sends the question and only those passages to the AI model. Audit entry is written. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks that the answer is supported by the passages. |
| 6 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The answer is returned with citations to page and position. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The use of the AI model is recorded for cost tracking. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The document does not contain the answer, so the platform says so instead of guessing. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | The preferred AI provider is not available, so another one is used. (see W34) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The document is not yet processed, so the platform tells the application to wait. (see W1) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-AIG-01 | Model gateway port; prompt library | After the last step, check that the result is visible or usable through the interface of EPIC-AIG-01 (AI gateway (model calls and prompts)) |
| EPIC-SRC-01 | Retrieval port for grounding | After the last step, check that the result is visible or usable through the interface of EPIC-SRC-01 (Search and retrieval) |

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