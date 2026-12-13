# Workflow test cases - EPIC-AIG-01 AI providers, routing, prompts, cost and quality

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W26 | TC-AIG01-001-W01 | US-AIG01-001 | A3 Platform administrator |
| W27 | TC-AIG01-002-W01 | US-AIG01-002 | A3 Platform administrator |
| W34 | TC-AIG01-003-W01 | US-AIG01-003 | A1 Consuming application (system), A3 Platform administrator |

### TC-AIG01-001-W01 - W26 Add an AI provider and set fall-back

| Item | Value |
|---|---|
| Journey | W26 - Add an AI provider and set fall-back (module) |
| Owner story | US-AIG01-001 |
| Roles | A3 Platform administrator |
| Trigger | A new provider or model is to be made available, or a fall-back order must change. |
| Pre-conditions | The platform administrator is signed in. The provider's credentials are available. |
| Outcome | The provider is registered, routing and fall-back are set, and the platform records which model answered each request. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-AIG01-002-W01, TC-AIG01-003-W01, TC-AIG01-004-W01, TC-AIG01-005-W01, TC-AIG01-006-W01, TC-AIG01-007-W01, TC-AIG01-008-W01, TC-AIG01-009-W01, TC-AIG01-010-W01, TC-AIG01-011-W01, TC-AIG01-012-W01, TC-AIG01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The platform administrator opens the list of AI providers and adds a new one. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The administrator enters the connection details and credentials, which are stored securely and never shown in full. |
| 3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The platform checks that it can reach the provider and lists its models. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The administrator sets which model serves which task or cost tier. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The administrator sets the backup model to use if the first one fails or is too slow. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The administrator marks providers that a tenant has forbidden for fall-back. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The platform saves the routing and records the change. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The platform cannot reach the provider. The administrator corrects the details and tries again. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A tenant uses private models only. The platform makes no outside call for that tenant. |
| ALT-3 | A3 Platform administrator | The step the alternative names | See how a fall-back works during a call. (see W34) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-USG-01 | Usage record per AI call | After the last step, check that the result is visible or usable through the interface of EPIC-USG-01 (Usage metering (AI cost per tenant)) |

### TC-AIG01-002-W01 - W27 Approve a new prompt version

| Item | Value |
|---|---|
| Journey | W27 - Approve a new prompt version (module) |
| Owner story | US-AIG01-002 |
| Roles | A3 Platform administrator |
| Trigger | A prompt for a task or document type has been changed. |
| Pre-conditions | The platform administrator is signed in. A set of benchmark examples exists for the task. |
| Outcome | The new prompt version is live, or the earlier version stays live. Each AI result records the prompt version that produced it. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-AIG01-001-W01, TC-AIG01-003-W01, TC-AIG01-004-W01, TC-AIG01-005-W01, TC-AIG01-006-W01, TC-AIG01-007-W01, TC-AIG01-008-W01, TC-AIG01-009-W01, TC-AIG01-010-W01, TC-AIG01-011-W01, TC-AIG01-012-W01, TC-AIG01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-11 - Prompt Library{/blue} | The platform administrator opens the prompt library and the changed prompt. Audit entry is written. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}API API-AIG-10 - POST /api/v1/ai/prompts/{prompt_id}/approve{/blue} | The administrator compares the new version with the live one. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The administrator runs the new version against the benchmark examples. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-12 - AI Cost, Cache and Quality{/blue} | The administrator reads the quality results. |
| 5 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}screen PADM-12 - AI Cost, Cache and Quality{/blue} | If the results are good, the administrator makes the new version live. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}API API-AIG-10 - POST /api/v1/ai/prompts/{prompt_id}/approve{/blue} | If not, the administrator keeps the earlier version live. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records the decision in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The new version gives worse results. It is not made live and stays as a draft. |
| ALT-2 | A3 Platform administrator | The step the alternative names | A live version causes problems later. The administrator switches back to an earlier version in one step. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-USG-01 | Usage record per AI call | After the last step, check that the result is visible or usable through the interface of EPIC-USG-01 (Usage metering (AI cost per tenant)) |

### TC-AIG01-003-W01 - W34 Send text to an AI provider and fall back to another

| Item | Value |
|---|---|
| Journey | W34 - Send text to an AI provider and fall back to another (integration) |
| Owner story | US-AIG01-003 |
| Roles | A1 Consuming application (system), A3 Platform administrator |
| Trigger | A feature such as structuring or a question about a document needs an AI answer. |
| Pre-conditions | At least one provider and a routing rule are set up for the tenant. The tenant's rules on fallback are set. |
| Outcome | The feature receives an answer, and the platform has recorded the model that gave it. |
| Data | T1 (accounts above) + T2 (alpha and beta tenants) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-AIG01-001-W01, TC-AIG01-002-W01, TC-AIG01-004-W01, TC-AIG01-005-W01, TC-AIG01-006-W01, TC-AIG01-007-W01, TC-AIG01-008-W01, TC-AIG01-009-W01, TC-AIG01-010-W01, TC-AIG01-011-W01, TC-AIG01-012-W01, TC-AIG01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}screen PADM-11 - Prompt Library{/blue} | The platform receives a request for an AI answer with its task and tenant. |
| 2 | A1 Consuming application (system): demo account | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The platform checks the tenant's rules, including masking and forbidden providers. |
| 3 | A1 Consuming application (system): demo account | {blue}screen PADM-12 - AI Cost, Cache and Quality{/blue} | The platform chooses a model by task, tenant or cost tier. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform sends the request to the provider through the common interface. Audit entry is written. |
| 5 | A1 Consuming application (system): demo account | {blue}screen PADM-10 - AI Providers and Routing{/blue} | If the provider fails or is too slow, the platform tries the backup model. |
| 6 | A1 Consuming application (system): demo account | {blue}screen PADM-10 - AI Providers and Routing{/blue} | The platform records the model that answered and its tokens and cost. Audit entry is written. |
| 7 | A1 Consuming application (system): demo account | {blue}screen PADM-12 - AI Cost, Cache and Quality{/blue} | The platform returns the answer to the feature. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The backup provider is forbidden for the tenant: the platform does not use it and the job reports a failure that can be retried. (see W20) |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | All allowed providers fail: the platform returns a clear error and the job stays open for retry. (see W20) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The provider answers in a form the platform cannot use: the platform treats it as a failure and tries the backup. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-USG-01 | Usage record per AI call | After the last step, check that the result is visible or usable through the interface of EPIC-USG-01 (Usage metering (AI cost per tenant)) |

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