# Workflow test cases - EPIC-NOT-01 Notifications, events, e-mail and webhooks

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W16 | TC-NOT01-001-W01 | US-NOT01-001 | A4 Tenant administrator |

### TC-NOT01-001-W01 - W16 Set up a webhook and receive an event

| Item | Value |
|---|---|
| Journey | W16 - Set up a webhook and receive an event (module) |
| Owner story | US-NOT01-001 |
| Roles | A4 Tenant administrator |
| Trigger | The tenant administrator wants the consuming application to hear about events. |
| Pre-conditions | The tenant has a receiving address and the administrator may manage notices. |
| Outcome | The consuming application receives signed event messages, and failures are visible. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-NOT01-002-W01, TC-NOT01-003-W01, TC-NOT01-004-W01, TC-NOT01-005-W01, TC-NOT01-006-W01, TC-NOT01-007-W01, TC-NOT01-008-W01, TC-NOT01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-26 - Notifications and Webhooks{/blue} | The tenant administrator opens the webhook list and adds a web address. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-26 - Notifications and Webhooks{/blue} | The tenant administrator picks the events to send from the event catalogue. Audit entry is written. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform gives a secret used to sign each message. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-26 - Notifications and Webhooks{/blue} | The tenant administrator sends a test message. Audit entry is written. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | A real event happens, for example a document finishes processing. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform sends the signed message to the address. Audit entry is written. |
| 7 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The consuming application checks the signature and confirms receipt. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | The address does not answer, so the platform retries and then marks the delivery as failed. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | The signature does not match, so the consuming application ignores the message. |
| ALT-3 | A4 Tenant administrator | The step the alternative names | The administrator turns the webhook off, so no more events are sent. |

**Dependency checks (integration)**

No other epic is needed after the last step.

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