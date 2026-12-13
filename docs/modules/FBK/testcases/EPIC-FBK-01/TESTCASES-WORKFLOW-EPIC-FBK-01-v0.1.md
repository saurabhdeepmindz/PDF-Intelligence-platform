# Workflow test cases - EPIC-FBK-01 Feedback, annotations and collaboration

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W15 | TC-FBK01-001-W01 | US-FBK01-001 | A6 End user / member, A4 Tenant administrator |

### TC-FBK01-001-W01 - W15 Give feedback and answer it

| Item | Value |
|---|---|
| Journey | W15 - Give feedback and answer it (module) |
| Owner story | US-FBK01-001 |
| Roles | A6 End user / member, A4 Tenant administrator |
| Trigger | A reader leaves feedback on a published document. |
| Pre-conditions | The document is published and the reader is allowed to comment. |
| Outcome | The feedback is answered and closed, with the reply visible to the reader. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-FBK01-002-W01, TC-FBK01-003-W01, TC-FBK01-004-W01, TC-FBK01-005-W01, TC-FBK01-006-W01, TC-FBK01-007-W01, TC-FBK01-008-W01, TC-FBK01-009-W01, TC-FBK01-010-W01, TC-FBK01-011-W01, TC-FBK01-012-W01, TC-FBK01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The reader selects text and writes feedback of a chosen type. |
| 2 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform keeps the feedback tied to the page, position and version. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-25 - Feedback Console{/blue} | The tenant administrator sees it on the Feedback Console. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-25 - Feedback Console{/blue} | The tenant administrator assigns it to a person. |
| 5 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The assignee replies and sets the status. |
| 6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform notifies the reader of the reply. |
| 7 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The feedback is closed when resolved. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A6 End user / member | The step the alternative names | The feedback window is closed, so the platform asks the reader to wait for the next window. |
| ALT-2 | A6 End user / member | The step the alternative names | The answer is not enough, so the reader replies and the status goes back to open. |
| ALT-3 | A6 End user / member | The step the alternative names | A new version changes the place, so the feedback is carried forward. (see W12) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-DOC-01 | Document and version references | After the last step, check that the result is visible or usable through the interface of EPIC-DOC-01 (Documents) |
| EPIC-NOT-01 | Event on new feedback | After the last step, check that the result is visible or usable through the interface of EPIC-NOT-01 (Notifications) |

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