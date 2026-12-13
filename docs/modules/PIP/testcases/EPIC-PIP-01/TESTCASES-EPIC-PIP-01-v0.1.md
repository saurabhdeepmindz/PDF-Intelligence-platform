# Test cases - EPIC-PIP-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 13 |
| Acceptance criteria | 105 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 105 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 268 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-PIP01-001 - Pipelines and Profiles screen

Type FE | workflow W19, W20 | screens PADM-13

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-001-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: View / Edit (ready-made); then tenant: read-only steps; platform admin: toggle steps and save as a new platform version. | TC-PIP01-001-J01 (proposed), TC-PIP01-001-E01 (proposed) | Proposed |
| PIP01-001-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Copy; then copies a ready-made pipeline to My pipelines (unique name) and opens it. | TC-PIP01-001-J02 (proposed), TC-PIP01-001-E02 (proposed) | Proposed |
| PIP01-001-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New pipeline; then name required and unique; start blank or from a ready-made one. | TC-PIP01-001-J03 (proposed), TC-PIP01-001-E03 (proposed) | Proposed |
| PIP01-001-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Step toggle / Up / Down / Add a step / Options; then reorders, enables, adds steps with an unsaved marker; Options toasts. | TC-PIP01-001-J04 (proposed), TC-PIP01-001-E04 (proposed) | Proposed |
| PIP01-001-A05 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Save as new version; then checks order rules; an invalid pipeline (for example Publish not last) is refused with the reason, otherwise version goes up. | TC-PIP01-001-J05 (proposed), TC-PIP01-001-E05 (proposed) | Proposed |
| PIP01-001-A06 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Discard changes / Delete; then reverts or deletes (confirm) the pipeline. | TC-PIP01-001-J06 (proposed), TC-PIP01-001-E06 (proposed) | Proposed |
| PIP01-001-A07 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New rule / Edit / Delete / Test; then rule form with validation and duplicates; Test takes a sample value and says whether the rule matches. | TC-PIP01-001-J07 (proposed), TC-PIP01-001-E07 (proposed) | Proposed |
| PIP01-001-A08 | Given the Pipelines and Profiles screen is open for an allowed role; then my pipelines (Tab): Enable, disable, reorder and set options of steps; saved as a new version (FR-136.4). | TC-PIP01-001-J08 (proposed), TC-PIP01-001-E08 (proposed) | Proposed |
| PIP01-001-A09 | Given the Pipelines and Profiles screen is open for an allowed role; then invalid pipeline (Message): Refuses a pipeline whose steps cannot work together and says why. | TC-PIP01-001-J09 (proposed), TC-PIP01-001-E09 (proposed) | Proposed |
| PIP01-001-A10 | Given the Pipelines and Profiles screen is open for an allowed role; then routing rules (Tab): A condition and an action, testable before use; low confidence goes to review (FR-141.2). | TC-PIP01-001-J10 (proposed), TC-PIP01-001-E10 (proposed) | Proposed |
| PIP01-001-A11 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-001-S01 (proposed) | Proposed |
| PIP01-001-A12 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-001-N01 | negative or error | Save as new version - Checks order rules; an invalid pipeline (for example Publish not last) is refused with the reason, otherwise version goes up. | Proposed |
| TC-PIP01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-PIP01-001-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-001-C01 | API-PIP-01 | Playwright | Proposed |
| TC-PIP01-001-C02 | API-PIP-02 | Playwright | Proposed |
| TC-PIP01-001-C04 | API-PIP-04 | Playwright | Proposed |
| TC-PIP01-001-C03 | API-PIP-03 | Playwright | Proposed |
| TC-PIP01-001-C07 | API-PIP-07 | Playwright | Proposed |
| TC-PIP01-001-C08 | API-PIP-08 | Playwright | Proposed |

## US-PIP01-002 - Jobs and Logs screen

Type FE | workflow W19, W20 | screens PADM-14

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-002-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Waiting / Running / Failed tiles; then filter the job list by status. | TC-PIP01-002-J01 (proposed), TC-PIP01-002-E01 (proposed) | Proposed |
| PIP01-002-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Search and filters; then status, pipeline, tenant (platform admin only; tenant admin sees own tenant). | TC-PIP01-002-J02 (proposed), TC-PIP01-002-E02 (proposed) | Proposed |
| PIP01-002-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Re-run; then confirm; job runs again, linked document in the shared Documents list becomes Processing; limited number of re-runs; failed documents of Documents appear as jobs. | TC-PIP01-002-J03 (proposed), TC-PIP01-002-E03 (proposed) | Proposed |
| PIP01-002-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Job id / Log, tab Processing log; then shows the step-by-step log of the chosen job. | TC-PIP01-002-J04 (proposed), TC-PIP01-002-E04 (proposed) | Proposed |
| PIP01-002-A05 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Open in Documents; then goes to Documents filtered by status. | TC-PIP01-002-J05 (proposed), TC-PIP01-002-E05 (proposed) | Proposed |
| PIP01-002-A06 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Refresh; then running jobs move on. | TC-PIP01-002-J06 (proposed), TC-PIP01-002-E06 (proposed) | Proposed |
| PIP01-002-A07 | Given the Jobs and Logs screen is open for an allowed role; then job list (Table): Each job with its current step and progress. | TC-PIP01-002-J07 (proposed), TC-PIP01-002-E07 (proposed) | Proposed |
| PIP01-002-A08 | Given the Jobs and Logs screen is open for an allowed role; then retry and failure rule (Note): Automatic retries with growing waits, then failed with a reason; who is told is open. | TC-PIP01-002-J08 (proposed), TC-PIP01-002-E08 (proposed) | Proposed |
| PIP01-002-A09 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-002-S01 (proposed) | Proposed |
| PIP01-002-A10 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-002-N01 | negative or error | Waiting / Running / Failed tiles - Filter the job list by status. | Proposed |
| TC-PIP01-002-N02 | negative or error | State drawn: Failed jobs | Proposed |
| TC-PIP01-002-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-PIP01-002-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-002-C01 | API-JOB-01 | Playwright | Proposed |
| TC-PIP01-002-C02 | API-JOB-02 | Playwright | Proposed |
| TC-PIP01-002-C05 | API-JOB-05 | Playwright | Proposed |
| TC-PIP01-002-C04 | API-JOB-04 | Playwright | Proposed |
| TC-PIP01-002-C03 | API-JOB-03 | Playwright | Proposed |

## US-PIP01-003 - Pipelines and Profiles screen

Type FE | workflow W19, W20 | screens TADM-13

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-003-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: View / Edit (ready-made); then tenant: read-only steps; platform admin: toggle steps and save as a new platform version. | TC-PIP01-003-J01 (proposed), TC-PIP01-003-E01 (proposed) | Proposed |
| PIP01-003-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Copy; then copies a ready-made pipeline to My pipelines (unique name) and opens it. | TC-PIP01-003-J02 (proposed), TC-PIP01-003-E02 (proposed) | Proposed |
| PIP01-003-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New pipeline; then name required and unique; start blank or from a ready-made one. | TC-PIP01-003-J03 (proposed), TC-PIP01-003-E03 (proposed) | Proposed |
| PIP01-003-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Step toggle / Up / Down / Add a step / Options; then reorders, enables, adds steps with an unsaved marker; Options toasts. | TC-PIP01-003-J04 (proposed), TC-PIP01-003-E04 (proposed) | Proposed |
| PIP01-003-A05 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Save as new version; then checks order rules; an invalid pipeline (for example Publish not last) is refused with the reason, otherwise version goes up. | TC-PIP01-003-J05 (proposed), TC-PIP01-003-E05 (proposed) | Proposed |
| PIP01-003-A06 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: Discard changes / Delete; then reverts or deletes (confirm) the pipeline. | TC-PIP01-003-J06 (proposed), TC-PIP01-003-E06 (proposed) | Proposed |
| PIP01-003-A07 | Given Platform administrator (Full), Tenant administrator (Full) is on the Pipelines and Profiles screen, when they use: New rule / Edit / Delete / Test; then rule form with validation and duplicates; Test takes a sample value and says whether the rule matches. | TC-PIP01-003-J07 (proposed), TC-PIP01-003-E07 (proposed) | Proposed |
| PIP01-003-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-003-S01 (proposed) | Proposed |
| PIP01-003-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-003-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-003-N01 | negative or error | Save as new version - Checks order rules; an invalid pipeline (for example Publish not last) is refused with the reason, otherwise version goes up. | Proposed |
| TC-PIP01-003-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-PIP01-003-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-003-C01 | API-PIP-01 | Playwright | Proposed |
| TC-PIP01-003-C02 | API-PIP-02 | Playwright | Proposed |
| TC-PIP01-003-C04 | API-PIP-04 | Playwright | Proposed |
| TC-PIP01-003-C03 | API-PIP-03 | Playwright | Proposed |
| TC-PIP01-003-C07 | API-PIP-07 | Playwright | Proposed |
| TC-PIP01-003-C08 | API-PIP-08 | Playwright | Proposed |

## US-PIP01-004 - Jobs and Logs screen

Type FE | workflow W19, W20 | screens TADM-14

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-004-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Waiting / Running / Failed tiles; then filter the job list by status. | TC-PIP01-004-J01 (proposed), TC-PIP01-004-E01 (proposed) | Proposed |
| PIP01-004-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Search and filters; then status, pipeline, tenant (platform admin only; tenant admin sees own tenant). | TC-PIP01-004-J02 (proposed), TC-PIP01-004-E02 (proposed) | Proposed |
| PIP01-004-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Re-run; then confirm; job runs again, linked document in the shared Documents list becomes Processing; limited number of re-runs; failed documents of Documents appear as jobs. | TC-PIP01-004-J03 (proposed), TC-PIP01-004-E03 (proposed) | Proposed |
| PIP01-004-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Job id / Log, tab Processing log; then shows the step-by-step log of the chosen job. | TC-PIP01-004-J04 (proposed), TC-PIP01-004-E04 (proposed) | Proposed |
| PIP01-004-A05 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Open in Documents; then goes to Documents filtered by status. | TC-PIP01-004-J05 (proposed), TC-PIP01-004-E05 (proposed) | Proposed |
| PIP01-004-A06 | Given Platform administrator (Full), Tenant administrator (Full) is on the Jobs and Logs screen, when they use: Refresh; then running jobs move on. | TC-PIP01-004-J06 (proposed), TC-PIP01-004-E06 (proposed) | Proposed |
| PIP01-004-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-004-S01 (proposed) | Proposed |
| PIP01-004-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-004-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-004-N01 | negative or error | Waiting / Running / Failed tiles - Filter the job list by status. | Proposed |
| TC-PIP01-004-N02 | negative or error | State drawn: Failed jobs | Proposed |
| TC-PIP01-004-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-PIP01-004-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-004-C01 | API-JOB-01 | Playwright | Proposed |
| TC-PIP01-004-C02 | API-JOB-02 | Playwright | Proposed |
| TC-PIP01-004-C05 | API-JOB-05 | Playwright | Proposed |
| TC-PIP01-004-C04 | API-JOB-04 | Playwright | Proposed |
| TC-PIP01-004-C03 | API-JOB-03 | Playwright | Proposed |

## US-PIP01-005 - Predefined pipelines: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-005-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-005-S01 (proposed) | Proposed |
| PIP01-005-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-005-S02 (proposed) | Proposed |
| PIP01-005-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-PIP01-005-S03 (proposed) | Proposed |
| PIP01-005-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-PIP01-005-S04 (proposed) | Proposed |
| PIP01-005-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-PIP01-005-S05 (proposed) | Proposed |
| PIP01-005-A06 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-005-S06 (proposed) | Proposed |
| PIP01-005-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-005-S07 (proposed) | Proposed |
| PIP01-005-A08 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-PIP01-005-S08 (proposed) | Proposed |
| PIP01-005-A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-PIP01-005-S09 (proposed) | Proposed |
| PIP01-005-A10 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-PIP01-005-S10 (proposed) | Proposed |
| PIP01-005-A11 | Given the pre-requisites of section 7 are met and the caller has the right to use Predefined pipelines (WF-01); when the caller uses it, the caller will be able to name a ready-made pipeline when sending a document. | TC-PIP01-005-J01 (proposed), TC-PIP01-005-P01 (proposed) | Proposed |
| PIP01-005-A12 | Given the pre-requisites of section 7 are met and the caller has the right to use Predefined pipelines (WF-01); when the caller uses it, each ready-made pipeline will be described in the platform's documentation, with its steps and their order. | TC-PIP01-005-J02 (proposed), TC-PIP01-005-P02 (proposed) | Proposed |
| PIP01-005-A13 | Given the pre-requisites of section 7 are met and the caller has the right to use Predefined pipelines (WF-01); when the caller uses it, ready-made pipelines will be available to every tenant and will not be changeable by a tenant; changes are made on a copy. | TC-PIP01-005-J03 (proposed), TC-PIP01-005-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-005-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-005-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-005-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-005-C01 | API-PIP-01 | pytest | Proposed |
| TC-PIP01-005-C02 | API-PIP-02 | pytest | Proposed |
| TC-PIP01-005-C05 | API-PIP-05 | pytest | Proposed |

## US-PIP01-006 - Configurable pipelines: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable pipelines (WF-02); when the caller uses it, a configured pipeline will be saved under a name and be reusable. | TC-PIP01-006-J01 (proposed), TC-PIP01-006-P01 (proposed) | Proposed |
| PIP01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable pipelines (WF-02); when the caller uses it, each change to a pipeline will be saved as a new version, and documents will record which version processed them. | TC-PIP01-006-J02 (proposed), TC-PIP01-006-P02 (proposed) | Proposed |
| PIP01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable pipelines (WF-02); when the caller uses it, a pipeline will be visible and usable only by the tenant that made it. | TC-PIP01-006-J03 (proposed), TC-PIP01-006-P03 (proposed) | Proposed |
| PIP01-006-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-006-S01 (proposed) | Proposed |
| PIP01-006-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-006-S02 (proposed) | Proposed |
| PIP01-006-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-006-S03 (proposed) | Proposed |
| PIP01-006-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-006-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-006-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-006-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-006-C04 | API-PIP-04 | pytest | Proposed |
| TC-PIP01-006-C03 | API-PIP-03 | pytest | Proposed |

## US-PIP01-007 - Asynchronous job processing: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-007-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-007-S01 (proposed) | Proposed |
| PIP01-007-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-007-S02 (proposed) | Proposed |
| PIP01-007-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-PIP01-007-S03 (proposed) | Proposed |
| PIP01-007-A04 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-PIP01-007-S04 (proposed) | Proposed |
| PIP01-007-A05 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-PIP01-007-S05 (proposed) | Proposed |
| PIP01-007-A06 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-PIP01-007-S06 (proposed) | Proposed |
| PIP01-007-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Asynchronous job processing (WF-03); when the caller uses it, the platform will retry a job step that fails and will stop a step that runs beyond its time limit (WF-03). | TC-PIP01-007-J01 (proposed), TC-PIP01-007-P01 (proposed) | Proposed |
| PIP01-007-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Asynchronous job processing (WF-03); when the caller uses it, time limits for steps will be settings that can differ per step and per tenant. | TC-PIP01-007-J02 (proposed), TC-PIP01-007-P02 (proposed) | Proposed |
| PIP01-007-A09 | Given the pre-requisites of section 7 are met and the caller has the right to use Asynchronous job processing (WF-03); when the caller uses it, a job will survive a restart of the platform and continue from its last finished step. | TC-PIP01-007-J03 (proposed), TC-PIP01-007-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-007-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-007-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-007-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-007-C01 | API-JOB-01 | pytest | Proposed |
| TC-PIP01-007-C02 | API-JOB-02 | pytest | Proposed |

## US-PIP01-008 - Error handling & retry: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Error handling & retry (WF-04); when the caller uses it, a job that cannot be completed will be visible as failed together with its reason (WF-04). | TC-PIP01-008-J01 (proposed), TC-PIP01-008-P01 (proposed) | Proposed |
| PIP01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Error handling & retry (WF-04); when the caller uses it, the platform will raise a 'failed' event when a job is finally declared failed. | TC-PIP01-008-J02 (proposed), TC-PIP01-008-P02 (proposed) | Proposed |
| PIP01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Error handling & retry (WF-04); when the caller uses it, the number of retries will be a setting per step and per tenant. | TC-PIP01-008-J03 (proposed), TC-PIP01-008-P03 (proposed) | Proposed |
| PIP01-008-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-008-S01 (proposed) | Proposed |
| PIP01-008-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-008-S02 (proposed) | Proposed |
| PIP01-008-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-008-S03 (proposed) | Proposed |
| PIP01-008-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-008-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-008-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-008-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-008-C03 | API-JOB-03 | pytest | Proposed |

## US-PIP01-009 - Priority & scheduling: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Priority & scheduling (WF-05); when the caller uses it, the platform will support priority lanes per tenant or plan (WF-05). | TC-PIP01-009-J01 (proposed), TC-PIP01-009-P01 (proposed) | Proposed |
| PIP01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Priority & scheduling (WF-05); when the caller uses it, the platform will let a caller schedule batch runs for a chosen time or for off-peak hours (WF-05). | TC-PIP01-009-J02 (proposed), TC-PIP01-009-P02 (proposed) | Proposed |
| PIP01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Priority & scheduling (WF-05); when the caller uses it, a lower-priority job will not be starved forever by higher-priority work. | TC-PIP01-009-J03 (proposed), TC-PIP01-009-P03 (proposed) | Proposed |
| PIP01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Priority & scheduling (WF-05); when the caller uses it, the definition of off-peak hours will be a setting of the platform and of the tenant. | TC-PIP01-009-J04 (proposed), TC-PIP01-009-P04 (proposed) | Proposed |
| PIP01-009-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-009-S01 (proposed) | Proposed |
| PIP01-009-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-009-S02 (proposed) | Proposed |
| PIP01-009-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-009-S03 (proposed) | Proposed |
| PIP01-009-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-009-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-009-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-009-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-009-C05 | API-JOB-05 | pytest | Proposed |

## US-PIP01-010 - Custom steps / plug-ins: platform rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Custom steps / plug-ins (WF-06); when the caller uses it, the platform will let consuming projects add their own processing steps through a published plug-in contract (WF-06). | TC-PIP01-010-J01 (proposed), TC-PIP01-010-P01 (proposed) | Proposed |
| PIP01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Custom steps / plug-ins (WF-06); when the caller uses it, a custom step will run with the same limits, retries and logs as the platform's own steps. | TC-PIP01-010-J02 (proposed), TC-PIP01-010-P02 (proposed) | Proposed |
| PIP01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Custom steps / plug-ins (WF-06); when the caller uses it, a custom step will see only the data of its own tenant. | TC-PIP01-010-J03 (proposed), TC-PIP01-010-P03 (proposed) | Proposed |
| PIP01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Custom steps / plug-ins (WF-06); when the caller uses it, a failing custom step will not stop other tenants' jobs. | TC-PIP01-010-J04 (proposed), TC-PIP01-010-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-010-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-010-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-010-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

## US-PIP01-011 - Conditional routing: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Conditional routing (WF-07); when the caller uses it, a document with low confidence will be sent to review (WF-07). | TC-PIP01-011-J01 (proposed), TC-PIP01-011-P01 (proposed) | Proposed |
| PIP01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Conditional routing (WF-07); when the caller uses it, a rule will be written as a simple condition and an action, and will be testable before use. | TC-PIP01-011-J02 (proposed), TC-PIP01-011-P02 (proposed) | Proposed |
| PIP01-011-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Conditional routing (WF-07); when the caller uses it, the platform will record which route a document took and why. | TC-PIP01-011-J03 (proposed), TC-PIP01-011-P03 (proposed) | Proposed |
| PIP01-011-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-011-S01 (proposed) | Proposed |
| PIP01-011-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-011-S02 (proposed) | Proposed |
| PIP01-011-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-011-S03 (proposed) | Proposed |
| PIP01-011-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-011-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-011-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-011-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-011-C07 | API-PIP-07 | pytest | Proposed |
| TC-PIP01-011-C08 | API-PIP-08 | pytest | Proposed |

## US-PIP01-012 - Processing logs: server rules

Type BE | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-012-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing logs (WF-08); when the caller uses it, each log entry will carry the step, its start and end time, its result and any error. | TC-PIP01-012-J01 (proposed), TC-PIP01-012-P01 (proposed) | Proposed |
| PIP01-012-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing logs (WF-08); when the caller uses it, the log will be available to the tenant's administrators and to support staff of the platform. | TC-PIP01-012-J02 (proposed), TC-PIP01-012-P02 (proposed) | Proposed |
| PIP01-012-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing logs (WF-08); when the caller uses it, processing logs will be kept for a period set per tenant and will be read only. | TC-PIP01-012-J03 (proposed), TC-PIP01-012-P03 (proposed) | Proposed |
| PIP01-012-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-012-S01 (proposed) | Proposed |
| PIP01-012-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-012-S02 (proposed) | Proposed |
| PIP01-012-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-012-S03 (proposed) | Proposed |
| PIP01-012-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-012-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-012-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PIP01-012-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PIP01-012-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PIP01-012-N04 | negative or error | The steps cannot work together, for example a publish step comes before extraction. The platform refuses to save and says why. | Proposed |
| TC-PIP01-012-N05 | negative or error | A running job was started on an earlier version of the pipeline. It finishes on that version and records it. | Proposed |
| TC-PIP01-012-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PIP01-012-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (W19 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PIP01-012-C04 | API-JOB-04 | pytest | Proposed |

## US-PIP01-013 - Check access, input limits and audit of pipelines, profiles, jobs and processing logs end to end

Type INT | workflow W19, W20 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PIP01-013-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PIP01-013-S01 (proposed) | Proposed |
| PIP01-013-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PIP01-013-S02 (proposed) | Proposed |
| PIP01-013-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PIP01-013-S03 (proposed) | Proposed |
| PIP01-013-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PIP01-013-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PIP01-013-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-PIP01-013-W01 | workflow | Journey W19, W20: the steps of the workflow that touch this story (end-to-end run of W19, W20) | Proposed |

