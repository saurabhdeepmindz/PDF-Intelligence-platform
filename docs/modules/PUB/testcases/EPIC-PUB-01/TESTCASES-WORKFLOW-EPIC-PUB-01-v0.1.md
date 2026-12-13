# Workflow test cases - EPIC-PUB-01 Publishing and document viewer (APIs)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W14 | TC-PUB01-001-W01 | US-PUB01-001 | A5 Content reviewer / publisher, A6 End user / member |

### TC-PUB01-001-W01 - W14 Publish a document to readers

| Item | Value |
|---|---|
| Journey | W14 - Publish a document to readers (module) |
| Owner story | US-PUB01-001 |
| Roles | A5 Content reviewer / publisher, A6 End user / member |
| Trigger | A publisher decides to release an approved document. |
| Pre-conditions | The structure is approved and the publisher may publish. |
| Outcome | The document is available to the chosen audience in the viewer, and can be withdrawn. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-PUB01-002-W01, TC-PUB01-003-W01, TC-PUB01-004-W01, TC-PUB01-005-W01, TC-PUB01-006-W01, TC-PUB01-007-W01, TC-PUB01-008-W01, TC-PUB01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}API API-REV-09 - POST /api/v1/reviews/{review_id}/publish{/blue} | The publisher chooses an approved document to publish. Audit entry is written. |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The publisher sets the audience and access rules. Audit entry is written. |
| 3 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The publisher sets download and export controls. Audit entry is written. |
| 4 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The publisher publishes now or sets a date for later. Audit entry is written. |
| 5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}API API-REV-11 - GET /api/v1/reviews/{review_id}/audience{/blue} | The platform makes the document visible only to the audience. |
| 6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | A reader opens the document in the viewer. |
| 7 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The publisher can unpublish it when needed. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A5 Content reviewer / publisher | The step the alternative names | The structure is not approved, so publishing is refused. (see W13) |
| ALT-2 | A5 Content reviewer / publisher | The step the alternative names | A reader outside the audience tries to open it and is refused. |
| ALT-3 | A5 Content reviewer / publisher | The step the alternative names | A publishing date is set, so the document appears at that time. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents (stored files and versions)) |
| EPIC-REV-01 | Approved state of a document | After the last step, check that the result is visible or usable through the interface of EPIC-REV-01 (Review and approval) |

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