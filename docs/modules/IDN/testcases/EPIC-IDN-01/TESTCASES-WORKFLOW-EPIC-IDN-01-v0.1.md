# Workflow test cases - EPIC-IDN-01 Sign-in, users, roles, keys and security settings

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W24 | TC-IDN01-001-W01 | US-IDN01-001 | A4 Tenant administrator |
| W25 | TC-IDN01-002-W01 | US-IDN01-002 | A4 Tenant administrator |

### TC-IDN01-001-W01 - W24 Give a user a role

| Item | Value |
|---|---|
| Journey | W24 - Give a user a role (module) |
| Owner story | US-IDN01-001 |
| Roles | A4 Tenant administrator |
| Trigger | A new person joins the tenant, or a person's duties change. |
| Pre-conditions | The tenant administrator is signed in. The person exists as a user of the tenant. |
| Outcome | The person holds the chosen role, and every request they make is checked against it. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-IDN01-002-W01, TC-IDN01-003-W01, TC-IDN01-004-W01, TC-IDN01-005-W01, TC-IDN01-006-W01, TC-IDN01-007-W01, TC-IDN01-008-W01, TC-IDN01-009-W01, TC-IDN01-010-W01, TC-IDN01-011-W01, TC-IDN01-012-W01, TC-IDN01-013-W01, TC-IDN01-014-W01, TC-IDN01-015-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The tenant administrator opens the list of users and finds the person. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The administrator picks a standard role, or first builds a custom role from the list of rights. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The administrator assigns the role to the person. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The platform checks that the administrator holds every right being given. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform saves the assignment. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The administrator checks who can reach an item and why. |
| 7 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records the change in the audit trail. Audit entry is written. |

**Added check (13 Dec 2026, AC-SEC-IDN-05):** run the journey with a second open session of the person; after step 5 that session ends at once and an audit entry exists for the ending. This is not a step of the IA workflow; it is a check added to the journey.

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | The administrator tries to give a right they do not hold. The platform refuses and says so. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | The person should only reach one collection. The administrator narrows access to that collection. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-TEN-01 | getCurrentTenant (API-TEN-09) | After the last step, check that the result is visible or usable through the interface of EPIC-TEN-01 (Tenant management) |

### TC-IDN01-002-W01 - W25 Create an application key

| Item | Value |
|---|---|
| Journey | W25 - Create an application key (module) |
| Owner story | US-IDN01-002 |
| Roles | A4 Tenant administrator |
| Trigger | An application of the tenant needs to call the platform, or an existing key must be replaced. |
| Pre-conditions | The tenant administrator is signed in to the console. |
| Outcome | The application holds a key of its own that works only for this tenant, and the administrator can see when it was last used. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-IDN01-001-W01, TC-IDN01-003-W01, TC-IDN01-004-W01, TC-IDN01-005-W01, TC-IDN01-006-W01, TC-IDN01-007-W01, TC-IDN01-008-W01, TC-IDN01-009-W01, TC-IDN01-010-W01, TC-IDN01-011-W01, TC-IDN01-012-W01, TC-IDN01-013-W01, TC-IDN01-014-W01, TC-IDN01-015-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-08 - Sign-in and Application Keys{/blue} | The tenant administrator opens the keys screen and starts a new key. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The administrator names the application and picks what the key may do. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-08 - Sign-in and Application Keys{/blue} | The administrator sets an expiry date if wanted. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-07 - Users and Roles{/blue} | The platform creates the key for this tenant and this application. Audit entry is written. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-08 - Sign-in and Application Keys{/blue} | The platform shows the secret once, and the administrator hands it to the developer safely. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-08 - Sign-in and Application Keys{/blue} | The application uses the key, and the platform records the last-used time. Audit entry is written. |
| 7 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-08 - Sign-in and Application Keys{/blue} | The administrator cancels the key at once if it is lost or no longer needed. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | The secret was not saved. It cannot be shown again, so the administrator cancels the key and creates a new one. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | A request arrives with a cancelled or expired key. The platform refuses it without revealing secrets. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-TEN-01 | getCurrentTenant (API-TEN-09) | After the last step, check that the result is visible or usable through the interface of EPIC-TEN-01 (Tenant management) |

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