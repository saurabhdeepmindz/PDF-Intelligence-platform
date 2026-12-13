# Workflow test cases - EPIC-USG-01 Usage metering, plans, quotas and billing export

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W29 | TC-USG01-001-W01 | US-USG01-001 | A3 Platform administrator |
| W30 | TC-USG01-002-W01 | US-USG01-002 | A3 Platform administrator |

### TC-USG01-001-W01 - W29 Set a plan and quota for a tenant

| Item | Value |
|---|---|
| Journey | W29 - Set a plan and quota for a tenant (module) |
| Owner story | US-USG01-001 |
| Roles | A3 Platform administrator |
| Trigger | A tenant is onboarded, upgraded or asks for a higher limit. |
| Pre-conditions | The tenant exists. The plans are defined and the platform administrator is signed in to the console. |
| Outcome | The tenant has a plan with its features and limits, and the platform enforces them from the chosen time. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-USG01-002-W01, TC-USG01-003-W01, TC-USG01-004-W01, TC-USG01-005-W01, TC-USG01-006-W01, TC-USG01-007-W01, TC-USG01-008-W01, TC-USG01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The platform administrator opens Plans and Quotas and finds the tenant. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The administrator selects the plan, which switches modules and features on or off for the tenant. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The administrator reviews the default limits that come with the plan. |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-15 - Plans and Quotas{/blue} | If the tenant needs different limits, the administrator adjusts them for this tenant only. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The administrator chooses whether the change starts at once or at the start of the next period. Audit entry is written. |
| 6 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The platform saves the plan and limits and records the change in the audit trail. Audit entry is written. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-15 - Plans and Quotas{/blue} | The platform warns the tenant administrator as use nears a soft limit and stops new work at a hard limit. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. |
| ALT-3 | A3 Platform administrator | The step the alternative names | The administrator picks a plan that lowers a limit below current use: the platform shows the conflict and asks for a start date in the next period. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-TEN-01 | Plan on the tenant | After the last step, check that the result is visible or usable through the interface of EPIC-TEN-01 (Tenant management) |

### TC-USG01-002-W01 - W30 Export usage for billing

| Item | Value |
|---|---|
| Journey | W30 - Export usage for billing (module) |
| Owner story | US-USG01-002 |
| Roles | A3 Platform administrator |
| Trigger | A month ends, or a tenant asks for its usage statement. |
| Pre-conditions | Metering has been running for the period. The platform administrator is signed in to the console. |
| Outcome | An issued usage statement and a billing export exist for the tenant and period, with any correction shown as a separate adjustment. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-USG01-001-W01, TC-USG01-003-W01, TC-USG01-004-W01, TC-USG01-005-W01, TC-USG01-006-W01, TC-USG01-007-W01, TC-USG01-008-W01, TC-USG01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-16 - Usage and Billing Export{/blue} | The platform administrator opens Usage and Billing Export and selects the tenant and month. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-16 - Usage and Billing Export{/blue} | The platform shows counts of documents, pages, text recognition pages, AI tokens, storage and calls. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The administrator can break the figures down by workspace, feature or document type where the data allows. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-16 - Usage and Billing Export{/blue} | The administrator checks a count by following it to the records that produced it. Audit entry is written. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The administrator issues the statement, which then cannot be changed. Audit entry is written. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-16 - Usage and Billing Export{/blue} | The administrator exports the statement in a billing-readable form. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-16 - Usage and Billing Export{/blue} | The platform records the issue and the export in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | A figure looks wrong: the administrator traces it to its records; if it is truly wrong, a separate adjustment is issued and the statement is left as it was. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A job was re-run after a platform fault: it is not counted twice, so the statement needs no change. |
| ALT-3 | A3 Platform administrator | The step the alternative names | The period is not complete yet: the platform shows a running figure that is marked as not final. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-TEN-01 | Plan on the tenant | After the last step, check that the result is visible or usable through the interface of EPIC-TEN-01 (Tenant management) |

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