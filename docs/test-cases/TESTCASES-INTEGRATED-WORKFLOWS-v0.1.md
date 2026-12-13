# Integrated workflow test cases (cross-module chains)

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose

Each chain follows one scenario across several workflows and epics. A chain is made of the module journeys it uses (their IDs are in the table) and checks, at the end of each link, that the next epic can use the result.

| Chain | Journey ID | Title | Uses (journey ID) | Roles |
|---|---|---|---|---|
| IBW1 | TC-IBW1-001-W01 | Bring KCHSL onto the platform and process its first document | W22 (TC-TEN01-001-W01), W25 (TC-IDN01-002-W01), W19 (TC-PIP01-001-W01), W1 (TC-ING01-001-W01), W3 (TC-VAL01-001-W01), W9 (TC-STR01-001-W01) | A3 Platform administrator, A4 Tenant administrator, A1 Consuming application (system) |
| IBW2 | TC-IBW2-001-W01 | From a scanned document to an approved structure | W1 (TC-ING01-001-W01), W3 (TC-VAL01-001-W01), W7 (TC-EXT01-001-W01), W9 (TC-STR01-001-W01), W13 (TC-REV01-001-W01) | A1 Consuming application (system), A5 Content reviewer / publisher |
| IBW3 | TC-IBW3-001-W01 | Publish a document and collect feedback | W13 (TC-REV01-001-W01), W14 (TC-PUB01-001-W01), W15 (TC-FBK01-001-W01), W16 (TC-NOT01-001-W01) | A5 Content reviewer / publisher, A6 End user / member, A4 Tenant administrator |
| IBW4 | TC-IBW4-001-W01 | Release a new version of a document | W4 (TC-DOC01-001-W01), W12 (TC-CMP01-001-W01), W9 (TC-STR01-001-W01), W15 (TC-FBK01-001-W01) | A1 Consuming application (system), A6 End user / member |
| IBW5 | TC-IBW5-001-W01 | Month-end usage and billing | W29 (TC-USG01-001-W01), W30 (TC-USG01-002-W01), W28 (TC-ADM01-001-W01), W31 (TC-AUD01-001-W01) | A3 Platform administrator |
| IBW6 | TC-IBW6-001-W01 | Close down a tenant | W23 (TC-TEN01-002-W01), W5 (TC-DOC01-002-W01), W31 (TC-AUD01-001-W01) | A3 Platform administrator, A4 Tenant administrator |

## 2. Chains

### TC-IBW1-001-W01 - IBW1 Bring KCHSL onto the platform and process its first document

| Item | Value |
|---|---|
| Scenario | The KCHSL housing society is onboarded, gets an application key and a pipeline, and then its portal sends its first by-law document, D-1042, which is checked and structured. |
| Trigger | KCHSL signs up for the platform. |
| Pre-conditions | The contract is agreed and the platform administrator has the tenant details. |
| Outcome | KCHSL has a working tenant and its first document has a structure. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | W22 -> TC-TEN01-001-W01 | The platform administrator onboards the tenant (W22). |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W25 -> TC-IDN01-002-W01 | The tenant administrator creates an application key for the portal (W25). |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W19 -> TC-PIP01-001-W01 | The tenant administrator chooses or copies a pipeline (W19). |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | W1 -> TC-ING01-001-W01 | The portal sends the first document (W1). |
| 5 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | W3 -> TC-VAL01-001-W01 | The platform checks the file (W3). |
| 6 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | W9 -> TC-STR01-001-W01 | The platform builds the structure (W9). |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W3 | The file fails the check: the portal is told why and sends a corrected file. |
| ALT-2 | W19 | The pipeline is not suited to the document type: the tenant administrator copies and changes it. |

### TC-IBW2-001-W01 - IBW2 From a scanned document to an approved structure

| Item | Value |
|---|---|
| Scenario | A scanned society circular, D-1042, is uploaded, checked, read with text recognition, structured, and approved by a reviewer. |
| Trigger | The portal sends a scanned document. |
| Pre-conditions | The tenant has a pipeline that includes text recognition and structuring. |
| Outcome | The document has an approved structure that is grounded to page and position. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | W1 -> TC-ING01-001-W01 | The portal sends the document (W1). |
| 2 | A1 Consuming application (system):  | W3 -> TC-VAL01-001-W01 | The platform checks the file (W3). |
| 3 | A1 Consuming application (system):  | W7 -> TC-EXT01-001-W01 | The platform reads the scanned pages (W7). |
| 4 | A1 Consuming application (system):  | W9 -> TC-STR01-001-W01 | The platform builds the structure (W9). |
| 5 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | W13 -> TC-REV01-001-W01 | A reviewer checks and approves the structure (W13). |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W3 | The check fails: the portal is told and sends another file. |
| ALT-2 | W13 | The reviewer finds errors: the structure is corrected before approval. |

### TC-IBW3-001-W01 - IBW3 Publish a document and collect feedback

| Item | Value |
|---|---|
| Scenario | An approved by-law is published to society members, a member comments on a clause, the tenant administrator answers, and an event tells the portal. |
| Trigger | A structure has been approved. |
| Pre-conditions | The structure is approved and a webhook is set up. |
| Outcome | The document is published, feedback is answered, and the portal has been told. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | W13 -> TC-REV01-001-W01 | A reviewer approves the structure (W13). |
| 2 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | W14 -> TC-PUB01-001-W01 | The reviewer publishes it to readers (W14). |
| 3 | A6 End user / member: alpha.member@example.test (End user, tenant-alpha) | W15 -> TC-FBK01-001-W01 | A member gives feedback and the tenant administrator answers (W15). |
| 4 | A5 Content reviewer / publisher: alpha.reviewer@example.test (Reviewer, tenant-alpha) | W16 -> TC-NOT01-001-W01 | The platform sends an event to the portal (W16). |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W13 | The reviewer does not approve: the document is not published. |
| ALT-2 | W16 | The portal does not receive the event: the platform retries. |

### TC-IBW4-001-W01 - IBW4 Release a new version of a document

| Item | Value |
|---|---|
| Scenario | Society by-law D-1042 gets a new version, the platform compares it with the old one, rebuilds the structure, and earlier feedback is carried forward. |
| Trigger | The portal sends a new version of an existing document. |
| Pre-conditions | An earlier version with a structure and feedback exists. |
| Outcome | The new version has a structure and its feedback, and the changes are known. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A1 Consuming application (system):  | W4 -> TC-DOC01-001-W01 | The portal adds the new version (W4). |
| 2 | A1 Consuming application (system):  | W12 -> TC-CMP01-001-W01 | The platform compares the two versions (W12). |
| 3 | A1 Consuming application (system):  | W9 -> TC-STR01-001-W01 | The platform builds the structure of the new version (W9). |
| 4 | A1 Consuming application (system):  | W15 -> TC-FBK01-001-W01 | Earlier feedback is carried forward and answered (W15). |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W4 | The new version is the same as the old: the platform tells the portal. |
| ALT-2 | W15 | Feedback no longer fits the new text: it is marked for a person to check. |

### TC-IBW5-001-W01 - IBW5 Month-end usage and billing

| Item | Value |
|---|---|
| Scenario | At month end the platform administrator checks the plan and limits, health, and the audit trail, and then issues and exports each tenant's usage statement. |
| Trigger | A month ends. |
| Pre-conditions | Metering ran through the period. |
| Outcome | Each tenant has an issued statement and an export for billing. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W29 -> TC-USG01-001-W01 | The administrator checks the plan and limits (W29). |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W28 -> TC-ADM01-001-W01 | The administrator checks platform health (W28). |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W31 -> TC-AUD01-001-W01 | The administrator looks into any odd event (W31). |
| 4 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W30 -> TC-USG01-002-W01 | The administrator issues and exports usage (W30). |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W31 | An odd count is found: the administrator checks the audit trail before issuing. |
| ALT-2 | W28 | The platform is unwell: figures are reviewed after it recovers. |

### TC-IBW6-001-W01 - IBW6 Close down a tenant

| Item | Value |
|---|---|
| Scenario | The KCHSL tenant leaves the platform: access is suspended, documents are purged after retention, and the audit trail is kept for evidence. |
| Trigger | A tenant contract ends. |
| Pre-conditions | The contract end is agreed and no legal hold applies. |
| Outcome | The tenant is closed, its documents are removed as allowed, and the record of what happened remains. |
| Data | T1 + T2 + T3 + T5 as the linked journeys need; fresh seed before, reset after |
| Evidence | Screenshot per step and video, kept with the results |
| Run status | Named skip until the platform is built; owner: delivery lead |

| Step | Role and demo account | Journey used | Expected |
|---|---|---|---|
| 1 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | W23 -> TC-TEN01-002-W01 | The platform administrator suspends or deletes the tenant (W23). |
| 2 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W5 -> TC-DOC01-002-W01 | The tenant administrator deletes and purges documents (W5). |
| 3 | A4 Tenant administrator: alpha.admin@example.test (Tenant administrator, tenant-alpha) | W31 -> TC-AUD01-001-W01 | The administrator reviews the audit trail (W31). |
| 4 | A3 Platform administrator: platform.admin@example.test (Platform administrator) | link between journeys | The platform keeps the audit records unchanged. |

| Case | Where | Expected |
|---|---|---|
| ALT-1 | W5 | A legal hold applies: documents stay until the hold ends. |
| ALT-2 | W23 | The tenant asks to return: it is restored while still suspended. |

## 3. Open points

| Point | Suggested answer | Owner |
|---|---|---|
| The order of some set-up steps can vary (stated in the workflow notes) | {blue}Run the main order first; add the variants when the journeys run{/blue} | Tester |

## 4. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the integrated workflows; for review |