# Workflow test cases - EPIC-REV-01 Human review and editing (APIs)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W13 | TC-REV01-001-W01 | US-REV01-001 | A5 Content reviewer / publisher |

### TC-REV01-001-W01 - W13 Review and approve a structure

| Item | Value |
|---|---|
| Journey | W13 - Review and approve a structure (module) |
| Owner story | US-REV01-001 |
| Roles | A5 Content reviewer / publisher |
| Trigger | A structure is placed in the review queue after processing. |
| Pre-conditions | A structure exists and the reviewer holds a reviewing role. |
| Outcome | The structure is approved and ready to publish, or sent back with comments. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-REV01-002-W01, TC-REV01-003-W01, TC-REV01-004-W01, TC-REV01-005-W01, TC-REV01-006-W01, TC-REV01-007-W01, TC-REV01-008-W01, TC-REV01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}API API-REV-01 - GET /api/v1/reviews/queue{/blue} | The reviewer opens the review queue and picks a document. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The reviewer sees the structure beside the original page. |
| 3 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The reviewer edits headings, content or order where needed. |
| 4 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}API API-REV-06 - GET /api/v1/reviews/{review_id}/history{/blue} | The platform keeps each change in the change history. Audit entry is written. |
| 5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The reviewer submits the structure for approval. |
| 6 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | An approver approves it or sends it back with a reason. Audit entry is written. |
| 7 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform marks the structure as approved. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A5 Content reviewer / publisher | The step the alternative names | The approver sends the structure back, so the reviewer corrects it and submits again. |
| ALT-2 | A5 Content reviewer / publisher | The step the alternative names | Another person is editing the same structure, so the platform warns and shows the latest version. |
| ALT-3 | A5 Content reviewer / publisher | The step the alternative names | An approved structure is ready to go to readers. (see W14) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-STR-01 | Structured result and confidence | After the last step, check that the result is visible or usable through the interface of EPIC-STR-01 (Structuring results to review) |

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