# Workflow test cases - EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W28 | TC-ADM01-001-W01 | US-ADM01-001 | A3 Platform administrator |

### TC-ADM01-001-W01 - W28 Check platform health

| Item | Value |
|---|---|
| Journey | W28 - Check platform health (module) |
| Owner story | US-ADM01-001 |
| Roles | A3 Platform administrator |
| Trigger | The start of the working day, or an alert from the platform. |
| Pre-conditions | The platform administrator is signed in. Alert thresholds have been agreed. |
| Outcome | The administrator knows whether the platform is healthy and has acted on any problem found. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-ADM01-002-W01, TC-ADM01-003-W01, TC-ADM01-004-W01, TC-ADM01-005-W01, TC-ADM01-006-W01, TC-ADM01-007-W01, TC-ADM01-008-W01, TC-ADM01-009-W01, TC-ADM01-010-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-02 - Platform Dashboard{/blue} | The platform administrator opens the dashboard and reads the overall picture. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-17 - Health and Status{/blue} | The administrator opens the health view and checks each service and queue. |
| 3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-02 - Platform Dashboard{/blue} | The platform shows queue depth, work completed and any active alerts. |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-17 - Health and Status{/blue} | If something looks wrong, the administrator reads the recent health history to trace when it began. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-17 - Health and Status{/blue} | The administrator follows up the cause, for example a failing service or a stuck queue. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-03 - Tenant Home{/blue} | The administrator checks that the figures return to normal. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A single tenant's jobs are failing. The tenant's administrator follows them up. (see W20) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-TEN-01 | getCurrentTenant, updateCurrentTenant | After the last step, check that the result is visible or usable through the interface of EPIC-TEN-01 (Tenant management) |
| EPIC-PIP-01, EPIC-USG-01, EPIC-AUD-01 | Summary reads | After the last step, check that the result is visible or usable through the interface of EPIC-PIP-01, EPIC-USG-01, EPIC-AUD-01 (Jobs, usage and audit figures on the dashboards) |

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