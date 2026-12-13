# Workflow test cases - EPIC-PIP-01 Pipelines, profiles, jobs and processing logs

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W19 | TC-PIP01-001-W01 | US-PIP01-001 | A4 Tenant administrator |
| W20 | TC-PIP01-002-W01 | US-PIP01-002 | A4 Tenant administrator |

### TC-PIP01-001-W01 - W19 Choose or copy a pipeline

| Item | Value |
|---|---|
| Journey | W19 - Choose or copy a pipeline (module) |
| Owner story | US-PIP01-001 |
| Roles | A4 Tenant administrator |
| Trigger | The tenant administrator wants documents to be processed in a way the ready-made pipelines do not offer. |
| Pre-conditions | The tenant administrator is signed in to the console. The tenant has the modules it needs enabled. |
| Outcome | A named pipeline, saved as a new version, is ready for the tenant's applications to name when they send documents. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-PIP01-002-W01, TC-PIP01-003-W01, TC-PIP01-004-W01, TC-PIP01-005-W01, TC-PIP01-006-W01, TC-PIP01-007-W01, TC-PIP01-008-W01, TC-PIP01-009-W01, TC-PIP01-010-W01, TC-PIP01-011-W01, TC-PIP01-012-W01, TC-PIP01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-13 - Pipelines and Profiles{/blue} | The tenant administrator opens the list of ready-made pipelines and reads the steps of each. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The administrator chooses one and copies it under a new name, because ready-made pipelines cannot be changed. Audit entry is written. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The administrator switches steps on or off, changes their order and sets the options of each step. Audit entry is written. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The platform checks that the steps can work together and explains any problem. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The administrator corrects the steps until the check passes. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The platform saves the pipeline as a new version, visible only to this tenant. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. (see W20) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-ING-01 to EPIC-RDX-01 (batch 2) | Step contract in the pipeline library | After the last step, check that the result is visible or usable through the interface of EPIC-ING-01 to EPIC-RDX-01 (batch 2) (Processing modules (steps a pipeline runs)) |

### TC-PIP01-002-W01 - W20 Follow and retry a failed job

| Item | Value |
|---|---|
| Journey | W20 - Follow and retry a failed job (module) |
| Owner story | US-PIP01-002 |
| Roles | A4 Tenant administrator |
| Trigger | A job is shown as failed, or the platform has raised a failed event for it. |
| Pre-conditions | The platform has already retried the failing step automatically. The administrator may re-run jobs of the tenant. |
| Outcome | The job is completed after a re-run, or stays failed with a clear reason for follow-up. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-PIP01-001-W01, TC-PIP01-003-W01, TC-PIP01-004-W01, TC-PIP01-005-W01, TC-PIP01-006-W01, TC-PIP01-007-W01, TC-PIP01-008-W01, TC-PIP01-009-W01, TC-PIP01-010-W01, TC-PIP01-011-W01, TC-PIP01-012-W01, TC-PIP01-013-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-14 - Jobs and Logs{/blue} | The tenant administrator opens the list of jobs and finds the failed one. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The administrator reads the reason for the failure and the current step. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The administrator opens the processing log to see each step, its times and its result. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The administrator decides whether the cause is fixed and asks for a re-run. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks that the job has not been re-run too often. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen PADM-13 - Pipelines and Profiles{/blue} | The platform runs the job again from the failed step and shows progress. |
| 7 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The re-run is recorded in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | The job was re-run too many times. The platform refuses another re-run and the administrator seeks support. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | The cause is a document problem such as a damaged file. The sender is asked to send a corrected file. (see W3) |
| ALT-3 | A4 Tenant administrator | The step the alternative names | The re-run fails again and the job stays failed with its reason. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-ING-01 to EPIC-RDX-01 (batch 2) | Step contract in the pipeline library | After the last step, check that the result is visible or usable through the interface of EPIC-ING-01 to EPIC-RDX-01 (batch 2) (Processing modules (steps a pipeline runs)) |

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