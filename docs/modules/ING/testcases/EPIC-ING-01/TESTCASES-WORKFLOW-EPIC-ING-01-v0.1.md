# Workflow test cases - EPIC-ING-01 Document ingestion, batches and connectors

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

One journey per workflow of the information architecture. A journey is a browser test (Playwright; API calls where the step is a call) that walks the workflow from the first step to the last and checks the audit trail and the result in the other epics it depends on. Its ID is `TC-<epic><no>-<story>-W01` of the story that owns the workflow step; the other stories of the workflow carry a slice of it under their own W01.


## 2. Journeys

| Workflow | Journey ID | Owner story | Roles |
|---|---|---|---|
| W1 | TC-ING01-001-W01 | US-ING01-001 | A1 Consuming application (system) |
| W2 | TC-ING01-002-W01 | US-ING01-002 | A1 Consuming application (system) |
| W35 | TC-ING01-003-W01 | US-ING01-003 | A1 Consuming application (system) |

### TC-ING01-001-W01 - W1 Upload a document and follow its status

| Item | Value |
|---|---|
| Journey | W1 - Upload a document and follow its status (module) |
| Owner story | US-ING01-001 |
| Roles | A1 Consuming application (system) |
| Trigger | A person using the consuming application chooses a PDF to be processed. |
| Pre-conditions | The application holds a valid application key for its tenant, and the tenant has a processing profile available. |
| Outcome | The document is stored under its own number and the application knows whether it is ready, needs review, or has failed, with a reason. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-ING01-002-W01, TC-ING01-003-W01, TC-ING01-004-W01, TC-ING01-005-W01, TC-ING01-006-W01, TC-ING01-007-W01, TC-ING01-008-W01, TC-ING01-009-W01, TC-ING01-010-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The application sends the PDF with a title and, if wanted, the name of a processing profile. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks that a file and a title are present and that the profile is allowed for the tenant. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform stores the file, gives it a unique document number and returns that number. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks whether an identical file was already uploaded by the same tenant and tells the application if so. Audit entry is written. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform queues the document and processes it with the chosen profile. |
| 6 | A1 Consuming application (system): demo account | {blue}API API-DOC-11 - GET /api/v1/documents/{document_id}/status{/blue} | The application asks for the status of the document and sees the progress. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The document reaches Ready, Needs Review or Failed, and a failed document carries a reason a person can understand. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. (see W3) |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The file is large, so the application sends it in numbered pieces instead. (see W3) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-VAL-01 | Check step before processing | After the last step, check that the result is visible or usable through the interface of EPIC-VAL-01 (Validation and scanning) |

### TC-ING01-002-W01 - W2 Send a batch of documents and track it

| Item | Value |
|---|---|
| Journey | W2 - Send a batch of documents and track it (module) |
| Owner story | US-ING01-002 |
| Roles | A1 Consuming application (system) |
| Trigger | The application has many documents to send together, for example a month of scanned letters. |
| Pre-conditions | The application holds a valid application key, and the number of files and total size are within the limits set for the tenant. |
| Outcome | Every file in the batch has its own document number and status, and the batch reports how many are done, running and failed. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-ING01-001-W01, TC-ING01-003-W01, TC-ING01-004-W01, TC-ING01-005-W01, TC-ING01-006-W01, TC-ING01-007-W01, TC-ING01-008-W01, TC-ING01-009-W01, TC-ING01-010-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The application sends several files, or one ZIP file, in one request. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform checks the number of files and the total size against the limits set for the tenant. Audit entry is written. |
| 3 | A1 Consuming application (system): demo account | {blue}API API-BAT-03 - GET /api/v1/batches/{batch_id}{/blue} | The platform gives the batch a batch number and each file its own document number. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform creates one job for each file and starts them. Audit entry is written. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | A file that fails is marked Failed with a reason, and the other files carry on. |
| 6 | A1 Consuming application (system): demo account | {blue}API API-BAT-03 - GET /api/v1/batches/{batch_id}{/blue} | The application asks for the status of the batch or of a single document. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform reports how many files are finished, running and failed. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The batch has more files or more total size than the tenant limit, so the platform refuses it and states the limit. (see W3) |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | One file in the batch is damaged, so only that file fails and the rest are processed. (see W3) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The application lost the batch number, so it looks up the documents one by one through W1. (see W1) |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-VAL-01 | Check step before processing | After the last step, check that the result is visible or usable through the interface of EPIC-VAL-01 (Validation and scanning) |

### TC-ING01-003-W01 - W35 Collect new documents from a connected source

| Item | Value |
|---|---|
| Journey | W35 - Collect new documents from a connected source (integration) |
| Owner story | US-ING01-003 |
| Roles | A1 Consuming application (system) |
| Trigger | The platform checks a source the tenant has connected, at the times set for it. |
| Pre-conditions | A connector for the source is set up for the tenant, with the locations the tenant has allowed. |
| Outcome | New documents from the source are stored with a record of where they came from, and each is collected only once. |
| Data | T1 (accounts above) + T3 (states used by the alternatives) + T5 (sample documents); fresh seed before the run (`seed_test_data.py`) and reset after (`reset_test_data.py`) |
| Evidence | Screenshot per step and a video of the run, kept with the test results |
| Run status | Named skip until the console and the API are built; owner: delivery lead |
| Story slices | TC-ING01-001-W01, TC-ING01-002-W01, TC-ING01-004-W01, TC-ING01-005-W01, TC-ING01-006-W01, TC-ING01-007-W01, TC-ING01-008-W01, TC-ING01-009-W01, TC-ING01-010-W01 |

**Steps** (screen or call matches in blue are suggestions to confirm)

| Step | Role and demo account | Screen or call | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform contacts the connected source at the set time. Audit entry is written. |
| 2 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform lists documents that are new since the last check. |
| 3 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform skips any document it has already collected. |
| 4 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform fetches each new document from an allowed location only. |
| 5 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | The platform stores the document with a record of its source. Audit entry is written. |
| 6 | A1 Consuming application (system): demo account | {blue}API API-DOC-11 - GET /api/v1/documents/{document_id}/status{/blue} | The platform sends the document to the same checks and processing as an uploaded one. Audit entry is written. |
| 7 | A1 Consuming application (system): demo account | {blue}Coming soon: no screen or call of this epic matches; the journey checks the coming-soon page or the other epic's screen{/blue} | If the source cannot be reached, the platform reports the problem to the tenant administrator. |

**Negative steps**

| Case | Role | Where | Expected |
|---|---|---|---|
| RBAC-A6 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| RBAC-A5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | Step 1 (screen or call) | Refused: 403 or no entry on the screen; security-log entry written; nothing changes. |
| ALT-1 | A1 Consuming application (system) | The step the alternative names | The source cannot be reached, so the platform tells the tenant administrator and tries again at the next check. |
| ALT-2 | A1 Consuming application (system) | The step the alternative names | A fetched file is not a supported document, so it ends as Failed with a reason. (see W3) |
| ALT-3 | A1 Consuming application (system) | The step the alternative names | The location is not one the tenant has allowed, so nothing is fetched. |

**Dependency checks (integration)**

| Epic | Interface | Check |
|---|---|---|
| EPIC-VAL-01 | Check step before processing | After the last step, check that the result is visible or usable through the interface of EPIC-VAL-01 (Validation and scanning) |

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