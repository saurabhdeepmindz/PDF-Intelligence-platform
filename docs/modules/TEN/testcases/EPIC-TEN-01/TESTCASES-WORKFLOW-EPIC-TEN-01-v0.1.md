# Workflow test cases - EPIC-TEN-01 Tenant management, isolation and regions

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W22 | TC-TEN01-001-W01 | US-TEN01-001 | A3 Platform administrator |
| W23 | TC-TEN01-002-W01 | US-TEN01-002 | A3 Platform administrator |

### TC-TEN01-001-W01 - W22 Onboard a tenant

| Item | Value |
|---|---|
| Journey | W22 - Onboard a tenant (module) |
| Owner story | US-TEN01-001 |
| Roles | A3 Platform administrator |
| Trigger | A customer organisation is accepted onto the platform. |
| Pre-conditions | The platform administrator is signed in to the console. A plan exists for the tenant. |
| Outcome | The tenant exists, is active, and its first tenant administrator can sign in. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-TEN01-002-W01, TC-TEN01-003-W01, TC-TEN01-004-W01, TC-TEN01-005-W01, TC-TEN01-006-W01, TC-TEN01-007-W01, TC-TEN01-008-W01, TC-TEN01-009-W01, TC-TEN01-010-W01, TC-TEN01-011-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-04 - Tenants{/blue} | The platform administrator opens the list of tenants and starts a new tenant. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-04 - Tenants{/blue} | The administrator enters the tenant name and chooses its plan. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-06 - Isolation, Keys and Region{/blue} | The administrator chooses the isolation tier and the region where data stays. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-05 - Tenant Configuration{/blue} | The administrator sets the modules, limits, retention and branding, or accepts the defaults, which are shown as defaults. |
| 5 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-04 - Tenants{/blue} | The platform creates the tenant and its unique identifier. Audit entry is written. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-04 - Tenants{/blue} | The administrator invites the first tenant administrator. Audit entry is written. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records the creation and each setting in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The chosen region or tier is not available. The administrator picks another and the choice is recorded. |
| ALT-2 | A3 Platform administrator | The step the alternative names | The tenant name already exists. The platform refuses and the administrator enters another name. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-USG-01 | listPlans (API-USG-01) | After the last step, check that the result is visible or usable through the interface of EPIC-USG-01 (Plans and quotas (plan chosen at creation)) |
| EPIC-IDN-01 | Identity adapter; CQ-01 open | After the last step, check that the result is visible or usable through the interface of EPIC-IDN-01 (Customer sign-in service (first administrator invited by e-mail)) |

### TC-TEN01-002-W01 - W23 Suspend or delete a tenant

| Item | Value |
|---|---|
| Journey | W23 - Suspend or delete a tenant (module) |
| Owner story | US-TEN01-002 |
| Roles | A3 Platform administrator |
| Trigger | A tenant stops using the platform, or must be stopped for a stated reason. |
| Pre-conditions | The platform administrator is signed in. The reason for the action is known. |
| Outcome | The tenant is suspended and can be resumed, or is scheduled for deletion and later removed, with every step in the audit trail. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-TEN01-001-W01, TC-TEN01-003-W01, TC-TEN01-004-W01, TC-TEN01-005-W01, TC-TEN01-006-W01, TC-TEN01-007-W01, TC-TEN01-008-W01, TC-TEN01-009-W01, TC-TEN01-010-W01, TC-TEN01-011-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-04 - Tenants{/blue} | The platform administrator opens the tenant on the list of tenants. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-04 - Tenants{/blue} | The administrator chooses to suspend or to delete. Audit entry is written. |
| 3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The console asks the administrator to confirm the action. |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-06 - Isolation, Keys and Region{/blue} | For a suspension, the platform stops new work for the tenant and keeps all data. |
| 5 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | For a deletion, the platform starts the waiting period. Audit entry is written. |
| 6 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-04 - Tenants{/blue} | After the waiting period, the platform removes the documents, outputs, indexes and logs of the tenant. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records each step in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The administrator does not confirm. Nothing changes. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A suspended tenant is resumed. New work is accepted again and nothing is lost. |
| ALT-3 | A3 Platform administrator | The step the alternative names | Stored documents of the tenant must be handled before removal. (see W5) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-USG-01 | listPlans (API-USG-01) | After the last step, check that the result is visible or usable through the interface of EPIC-USG-01 (Plans and quotas (plan chosen at creation)) |
| EPIC-IDN-01 | Identity adapter; CQ-01 open | After the last step, check that the result is visible or usable through the interface of EPIC-IDN-01 (Customer sign-in service (first administrator invited by e-mail)) |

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