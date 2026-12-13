# Workflow test cases - EPIC-DEV-01 Developer portal, API versions, limits and OAuth clients

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W21 | TC-DEV01-001-W01 | US-DEV01-001 | A2 Developer / integrator, A4 Tenant administrator |
| W33 | TC-DEV01-002-W01 | US-DEV01-002 | A1 Consuming application (system) |

### TC-DEV01-001-W01 - W21 Get started as a developer

| Item | Value |
|---|---|
| Journey | W21 - Get started as a developer (module) |
| Owner story | US-DEV01-001 |
| Roles | A2 Developer / integrator, A4 Tenant administrator |
| Trigger | A developer is asked to connect an application to the platform. |
| Pre-conditions | The developer has access to the developer portal. The tenant administrator can create credentials for the tenant. |
| Outcome | The developer has tried the main operations in the sandbox and holds a credential for the tenant, ready to use in the application. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-DEV01-002-W01, TC-DEV01-003-W01, TC-DEV01-004-W01, TC-DEV01-005-W01, TC-DEV01-006-W01, TC-DEV01-007-W01, TC-DEV01-008-W01, TC-DEV01-009-W01, TC-DEV01-010-W01, TC-DEV01-011-W01, TC-DEV01-012-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The developer opens the developer portal and reads the guide for the platform version in use. |
| 2 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The developer reads the API reference, which is generated from the published specification. Audit entry is written. |
| 3 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The developer tries operations in the sandbox tenant with sample documents. |
| 4 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The developer asks the tenant administrator for a credential. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The tenant administrator creates the credential for the application on the key screen. Audit entry is written. |
| 6 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}screen PADM-20 - Developer Portal{/blue} | The platform shows the secret once, and the administrator passes it to the developer safely. |
| 7 | A2 Developer / integrator: alpha.developer@example.test (Developer, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The developer places the credential in the application and calls the real tenant. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A2 Developer / integrator | The step the alternative names | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. |
| ALT-2 | A2 Developer / integrator | The step the alternative names | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. (see W25) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-IDN-01 | createApplicationKey (API-ACC-10) | After the last step, check that the result is visible or usable through the interface of EPIC-IDN-01 (Identity (application keys and OAuth clients)) |

### TC-DEV01-002-W01 - W33 The KCHSL portal sends a document and receives the result

| Item | Value |
|---|---|
| Journey | W33 - The KCHSL portal sends a document and receives the result (integration) |
| Owner story | US-DEV01-002 |
| Roles | A1 Consuming application (system) |
| Trigger | A member of the housing society uploads a document in the KCHSL portal. |
| Pre-conditions | The tenant has an application key for the portal and a webhook is set up, or the portal is ready to ask for status. |
| Outcome | The portal holds the document result, linked to its own record, and the document is processed once. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-DEV01-001-W01, TC-DEV01-003-W01, TC-DEV01-004-W01, TC-DEV01-005-W01, TC-DEV01-006-W01, TC-DEV01-007-W01, TC-DEV01-008-W01, TC-DEV01-009-W01, TC-DEV01-010-W01, TC-DEV01-011-W01, TC-DEV01-012-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}screen PADM-20 - Developer Portal{/blue} | The portal signs in to the platform with its application key. |
| 2 | A1 Consuming application (system): demo account | {blue}screen PADM-20 - Developer Portal{/blue} | The portal sends the document with a caller-supplied label and its own reference. Audit entry is written. |
| 3 | A1 Consuming application (system): demo account | {blue}screen PADM-21 - API Versions and Limits{/blue} | The platform checks the key, the plan and the rate limit for the tenant. |
| 4 | A1 Consuming application (system): demo account | {blue}screen PADM-21 - API Versions and Limits{/blue} | The platform accepts the document and answers with an identifier and the rate-limit information. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform processes the document with the chosen pipeline. |
| 6 | A1 Consuming application (system): demo account | {blue}screen PADM-20 - Developer Portal{/blue} | The platform tells the portal that the result is ready, by event or when asked. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The portal reads the result and stores it against its own record. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The portal sends the same request again after a time-out: the platform carries it out only once and returns the first answer. (see W1) |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | The portal is over its limit: the platform refuses and says when to try again. |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The portal is not reachable when the event is sent: the platform retries and the portal can also ask for status. (see W16) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-IDN-01 | createApplicationKey (API-ACC-10) | After the last step, check that the result is visible or usable through the interface of EPIC-IDN-01 (Identity (application keys and OAuth clients)) |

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