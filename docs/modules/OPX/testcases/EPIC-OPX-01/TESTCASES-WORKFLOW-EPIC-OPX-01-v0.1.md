# Workflow test cases - EPIC-OPX-01 Deployment, scalability and operations

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W32 | TC-OPX01-001-W01 | US-OPX01-001 | A3 Platform administrator |

### TC-OPX01-001-W01 - W32 Install and update the platform

| Item | Value |
|---|---|
| Journey | W32 - Install and update the platform (module) |
| Owner story | US-OPX01-001 |
| Roles | A3 Platform administrator |
| Trigger | A new installation is needed, or a new version of the platform is ready. |
| Pre-conditions | The installation profile is chosen and the needed machines and settings are ready. The update package is available. |
| Outcome | The platform runs the new version, jobs in progress are not lost, and the operator has seen the result. |
| Data | T1 (accounts above) + T3 (states used by the alternatives); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-OPX01-002-W01, TC-OPX01-003-W01, TC-OPX01-004-W01, TC-OPX01-005-W01, TC-OPX01-006-W01, TC-OPX01-007-W01, TC-OPX01-008-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The operator reads the published needs for the chosen installation profile. Audit entry is written. |
| 2 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The operator runs the scripted installation steps, or applies the supplied update package. |
| 3 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | For an air-gapped site the platform first checks the signed package on arrival. |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform runs its own checks on the new version. |
| 5 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | Running jobs are completed or safely resumed. |
| 6 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | If the checks pass, the new version takes over for all tenants. |
| 7 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The operator confirms the result on Health and Status. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A3 Platform administrator | The step the alternative names | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. |
| ALT-2 | A3 Platform administrator | The step the alternative names | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. |
| ALT-3 | A3 Platform administrator | The step the alternative names | The new version is not ready for an old caller: the previous version's requests stay supported for an agreed period. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-ADM-01 | Health and status reads | After the last step, check that the result is visible or usable through the interface of EPIC-ADM-01 (Platform services that are installed) |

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