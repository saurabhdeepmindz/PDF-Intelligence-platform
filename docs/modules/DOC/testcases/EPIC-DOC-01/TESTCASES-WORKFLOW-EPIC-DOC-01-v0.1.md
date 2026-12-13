# Workflow test cases - EPIC-DOC-01 Document repository, versions, retention and recycle bin

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W4 | TC-DOC01-001-W01 | US-DOC01-001 | A1 Consuming application (system) |
| W5 | TC-DOC01-002-W01 | US-DOC01-002 | A4 Tenant administrator |

### TC-DOC01-001-W01 - W4 Add a new version of a document

| Item | Value |
|---|---|
| Journey | W4 - Add a new version of a document (module) |
| Owner story | US-DOC01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | A document has been revised and the application sends the new file. |
| Pre-conditions | The document exists for the tenant and the application is allowed to change it. |
| Outcome | The document has a new current version; earlier versions and the data tied to them are still retrievable. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-DOC01-002-W01, TC-DOC01-003-W01, TC-DOC01-004-W01, TC-DOC01-005-W01, TC-DOC01-006-W01, TC-DOC01-007-W01, TC-DOC01-008-W01, TC-DOC01-009-W01, TC-DOC01-010-W01, TC-DOC01-011-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The application sends the new file with the existing document number. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform runs the same checks as for any new file. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform stores the new version with its version number, date and uploader. Audit entry is written. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform marks the new version as the current one and keeps the earlier files. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform keeps structures, annotations and feedback tied to the version they were made on. |
| 6 | A1 Consuming application (system): demo account | {blue}API API-DOC-14 - POST /api/v1/documents/{document_id}/versions{/blue} | The platform processes the new version with the profile of the document. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The application can ask for any version by number, and gets the current one if it names none. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The new file fails the checks, so no version is added and the current version stays as it was. (see W3) |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | The document number does not exist for the tenant, so the platform refuses the request. |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The application wants earlier comments carried to the new version, which is a separate action. (see W1) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-ING-01, EPIC-VAL-01 (batch 2) | createDocument (API-DOC-01) | After the last step, check that the result is visible or usable through the interface of EPIC-ING-01, EPIC-VAL-01 (batch 2) (Ingestion and validation) |

### TC-DOC01-002-W01 - W5 Delete, restore and purge a document

| Item | Value |
|---|---|
| Journey | W5 - Delete, restore and purge a document (module) |
| Owner story | US-DOC01-002 |
| Roles | A4 Tenant administrator |
| Trigger | A tenant administrator decides that a document is no longer needed. |
| Pre-conditions | The administrator is signed in to the console, and the document is not under a legal hold. |
| Outcome | The document is either restored to its earlier state or permanently removed, and the action is recorded. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-DOC01-001-W01, TC-DOC01-003-W01, TC-DOC01-004-W01, TC-DOC01-005-W01, TC-DOC01-006-W01, TC-DOC01-007-W01, TC-DOC01-008-W01, TC-DOC01-009-W01, TC-DOC01-010-W01, TC-DOC01-011-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-24 - Documents{/blue} | The tenant administrator finds the document on the Documents screen. |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-24 - Documents{/blue} | The administrator deletes the document, which moves it to the recycle bin. Audit entry is written. |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform hides the document from normal use but keeps it for the retention period. |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-27 - Retention and Recycle Bin{/blue} | The administrator opens the Retention and Recycle Bin screen to see deleted documents. Audit entry is written. |
| 5 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-24 - Documents{/blue} | The administrator restores the document, or leaves it to be removed. |
| 6 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}screen TADM-27 - Retention and Recycle Bin{/blue} | When the retention period ends and no legal hold applies, the platform purges the document permanently. |
| 7 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform records each step in the audit trail. Audit entry is written. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A4 Tenant administrator | The step the alternative names | A legal hold applies, so the platform will not purge the document until the hold is lifted. |
| ALT-2 | A4 Tenant administrator | The step the alternative names | The restore is asked for after the recycle period has ended, so the document can no longer be restored. |
| ALT-3 | A4 Tenant administrator | The step the alternative names | The administrator wants to remove all documents of a tenant, which is part of closing the tenant. (see W23) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-ING-01, EPIC-VAL-01 (batch 2) | createDocument (API-DOC-01) | After the last step, check that the result is visible or usable through the interface of EPIC-ING-01, EPIC-VAL-01 (batch 2) (Ingestion and validation) |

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