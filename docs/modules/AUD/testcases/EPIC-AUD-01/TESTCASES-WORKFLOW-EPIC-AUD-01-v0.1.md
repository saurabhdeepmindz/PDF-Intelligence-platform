# Workflow test cases - EPIC-AUD-01 Audit trail, analytics and operational exports

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W31 | TC-AUD01-001-W01 | US-AUD01-001 | A3 Platform administrator, A4 Tenant administrator |

### TC-AUD01-001-W01 - W31 Look into an event in the audit trail

| Item | Value |
|---|---|
| Journey | W31 - Look into an event in the audit trail (module) |
| Owner story | US-AUD01-001 |
| Roles | A3 Platform administrator, A4 Tenant administrator |
| Trigger | A question arises about an action, such as who deleted a document or who published a version. |
| Pre-conditions | The administrator is signed in to the console and has the right to see the audit trail. |
| Outcome | The administrator has found the matching records with person, item, action, time and result. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-AUD01-002-W01, TC-AUD01-003-W01, TC-AUD01-004-W01, TC-AUD01-005-W01, TC-AUD01-006-W01, TC-AUD01-007-W01, TC-AUD01-008-W01, TC-AUD01-009-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-18 - Audit Trail{/blue} | The administrator opens Audit Trail. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-19 - Analytics{/blue} | The administrator searches by person, item, action and time. |
| 3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-18 - Audit Trail{/blue} | The platform limits the search to the tenant of a tenant administrator. |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-18 - Audit Trail{/blue} | The platform shows matching records with tenant, person or application, item and result. Audit entry is written. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-18 - Audit Trail{/blue} | The administrator opens a record to read the details. Audit entry is written. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-18 - Audit Trail{/blue} | The administrator narrows the search or changes the time window if the record is not found. Audit entry is written. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-18 - Audit Trail{/blue} | The platform records that the trail itself was searched. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | No record matches: the administrator widens the time window or checks the item name and searches again. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. |
| ALT-3 | A3 Platform administrator | The step the alternative names | The event was a platform fault rather than a user action: the administrator checks the job logs instead. (see W20) |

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