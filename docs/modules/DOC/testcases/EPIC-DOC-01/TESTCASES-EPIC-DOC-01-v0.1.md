# Test cases - EPIC-DOC-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 11 |
| Acceptance criteria | 78 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 78 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 208 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-DOC01-001 - Documents screen

Type FE | workflow W4, W5 | screens TADM-24

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-001-A01 | Given Tenant administrator (Full) is on the Documents screen, when they use: Search, Status and Type filters, sort, pages; then work on the sample documents. | TC-DOC01-001-J01 (proposed), TC-DOC01-001-E01 (proposed) | Proposed |
| DOC01-001-A02 | Given Tenant administrator (Full) is on the Documents screen, when they use: Upload documents; then side panel; title is required; the new document appears first and is highlighted. | TC-DOC01-001-J02 (proposed), TC-DOC01-001-E02 (proposed) | Proposed |
| DOC01-001-A03 | Given Tenant administrator (Full) is on the Documents screen, when they use: Re-run on a failed document; then becomes Processing. | TC-DOC01-001-J03 (proposed), TC-DOC01-001-E03 (proposed) | Proposed |
| DOC01-001-A04 | Given Tenant administrator (Full) is on the Documents screen, when they use: Row menu: legal hold, move to recycle bin; then confirm dialog; a document on hold is refused. | TC-DOC01-001-J04 (proposed), TC-DOC01-001-E04 (proposed) | Proposed |
| DOC01-001-A05 | Given Tenant administrator (Full) is on the Documents screen, when they use: Open on a document; then missing screen - coming soon. | TC-DOC01-001-J05 (proposed), TC-DOC01-001-E05 (proposed) | Proposed |
| DOC01-001-A06 | Given the Documents screen is open for an allowed role; then where it is (Column): The current step, or the reason for a failure in plain words. | TC-DOC01-001-J06 (proposed), TC-DOC01-001-E06 (proposed) | Proposed |
| DOC01-001-A07 | Given the Documents screen is open for an allowed role; then more actions (Menu): Move a document to the recycle bin, or put it on legal hold (FR-022.3). | TC-DOC01-001-J07 (proposed), TC-DOC01-001-E07 (proposed) | Proposed |
| DOC01-001-A08 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DOC01-001-S01 (proposed) | Proposed |
| DOC01-001-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DOC01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-001-N01 | negative or error | Row menu: legal hold, move to recycle bin - Confirm dialog; a document on hold is refused | Proposed |
| TC-DOC01-001-N02 | negative or error | State drawn: Failed only | Proposed |
| TC-DOC01-001-N03 | negative or error | State drawn: Panel - failed | Proposed |
| TC-DOC01-001-V01 | validation | Filters: Narrow the list by status, type and date, and search. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-DOC01-001-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-001-C06 | API-DOC-06 | Playwright | Proposed |
| TC-DOC01-001-C07 | API-DOC-07 | Playwright | Proposed |
| TC-DOC01-001-C09 | API-DOC-09 | Playwright | Proposed |
| TC-DOC01-001-C10 | API-DOC-10 | Playwright | Proposed |

## US-DOC01-002 - Retention and Recycle Bin screen

Type FE | workflow W4, W5 | screens TADM-27

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-002-A01 | Given Tenant administrator (Full) is on the Retention and Recycle Bin screen, when they use: Policy fields and Save policy; then dropdowns; shortening asks to confirm; saved to the shared retention store. | TC-DOC01-002-J01 (proposed), TC-DOC01-002-E01 (proposed) | Proposed |
| DOC01-002-A02 | Given Tenant administrator (Full) is on the Retention and Recycle Bin screen, when they use: Due to be removed; then list derived from the shared docs store; Put on hold or Release hold updates the docs. | TC-DOC01-002-J02 (proposed), TC-DOC01-002-E02 (proposed) | Proposed |
| DOC01-002-A03 | Given Tenant administrator (Full) is on the Retention and Recycle Bin screen, when they use: Recycle bin Restore; then moves the document back into the shared docs store. | TC-DOC01-002-J03 (proposed), TC-DOC01-002-E03 (proposed) | Proposed |
| DOC01-002-A04 | Given Tenant administrator (Full) is on the Retention and Recycle Bin screen, when they use: Row menu > Remove for good; then blocked on hold, otherwise confirm and remove. | TC-DOC01-002-J04 (proposed), TC-DOC01-002-E04 (proposed) | Proposed |
| DOC01-002-A05 | Given Tenant administrator (Full) is on the Retention and Recycle Bin screen, when they use: Open documents; then goes to Documents. | TC-DOC01-002-J05 (proposed), TC-DOC01-002-E05 (proposed) | Proposed |
| DOC01-002-A06 | Given the Retention and Recycle Bin screen is open for an allowed role; then legal hold (Column): Put a document on hold or release it. | TC-DOC01-002-J06 (proposed), TC-DOC01-002-E06 (proposed) | Proposed |
| DOC01-002-A07 | Given the Retention and Recycle Bin screen is open for an allowed role; then audit (Note): Each removal, hold and release is written to the audit record. | TC-DOC01-002-J07 (proposed), TC-DOC01-002-E07 (proposed) | Proposed |
| DOC01-002-A08 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DOC01-002-S01 (proposed) | Proposed |
| DOC01-002-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DOC01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-002-N01 | negative or error | State drawn: Recycle bin empty | Proposed |
| TC-DOC01-002-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-DOC01-002-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-002-C07 | API-DOC-07 | Playwright | Proposed |
| TC-DOC01-002-C12 | API-DOC-12 | Playwright | Proposed |
| TC-DOC01-002-C13 | API-DOC-13 | Playwright | Proposed |

## US-DOC01-003 - Secure document storage: platform rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure document storage (REP-01); when the caller uses it, the platform will store original files and all derived outputs, including text, images and structured data (REP-01). | TC-DOC01-003-J01 (proposed), TC-DOC01-003-P01 (proposed) | Proposed |
| DOC01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure document storage (REP-01); when the caller uses it, all stored content will be encrypted at rest (REP-01). | TC-DOC01-003-J02 (proposed), TC-DOC01-003-P02 (proposed) | Proposed |
| DOC01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure document storage (REP-01); when the caller uses it, stored content will be isolated by tenant, so that no request can reach another tenant's content (REP-01). | TC-DOC01-003-J03 (proposed), TC-DOC01-003-P03 (proposed) | Proposed |
| DOC01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure document storage (REP-01); when the caller uses it, the platform will support keys held by the customer, subject to the answer to the query on key ownership. | TC-DOC01-003-J04 (proposed), TC-DOC01-003-P04 (proposed) | Proposed |
| DOC01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure document storage (REP-01); when the caller uses it, every read and write of stored content will be written to the audit record. | TC-DOC01-003-J05 (proposed), TC-DOC01-003-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-003-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-003-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-003-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

## US-DOC01-004 - Document metadata catalogue: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Document metadata catalogue (REP-02); when the caller uses it, the platform will keep a catalogue entry for every document, with its metadata, uploader, dates, size and page count (REP-02). | TC-DOC01-004-J01 (proposed), TC-DOC01-004-P01 (proposed) | Proposed |
| DOC01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Document metadata catalogue (REP-02); when the caller uses it, the catalogue will be searchable (REP-02). | TC-DOC01-004-J02 (proposed), TC-DOC01-004-P02 (proposed) | Proposed |
| DOC01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document metadata catalogue (REP-02); when the caller uses it, each entry will show the processing history of the document (REP-02). | TC-DOC01-004-J03 (proposed), TC-DOC01-004-P03 (proposed) | Proposed |
| DOC01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document metadata catalogue (REP-02); when the caller uses it, a catalogue search will return only the documents of the caller's tenant that the caller may see. | TC-DOC01-004-J04 (proposed), TC-DOC01-004-P04 (proposed) | Proposed |
| DOC01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Document metadata catalogue (REP-02); when the caller uses it, results will be returned in pages, with an agreed maximum page size. | TC-DOC01-004-J05 (proposed), TC-DOC01-004-P05 (proposed) | Proposed |
| DOC01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DOC01-004-S01 (proposed) | Proposed |
| DOC01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DOC01-004-S02 (proposed) | Proposed |
| DOC01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DOC01-004-S03 (proposed) | Proposed |
| DOC01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-004-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-004-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-004-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-004-C06 | API-DOC-06 | pytest | Proposed |
| TC-DOC01-004-C07 | API-DOC-07 | pytest | Proposed |

## US-DOC01-005 - Version management: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Version management (REP-03); when the caller uses it, the platform will accept a new version of an existing document under the same document number (REP-03). | TC-DOC01-005-J01 (proposed), TC-DOC01-005-P01 (proposed) | Proposed |
| DOC01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Version management (REP-03); when the caller uses it, the platform will keep the version number, date and uploader of every version (REP-03). | TC-DOC01-005-J02 (proposed), TC-DOC01-005-P02 (proposed) | Proposed |
| DOC01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Version management (REP-03); when the caller uses it, the platform will keep the previous files and keep them retrievable (REP-03). | TC-DOC01-005-J03 (proposed), TC-DOC01-005-P03 (proposed) | Proposed |
| DOC01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Version management (REP-03); when the caller uses it, one version of a document will always be marked as the current version, and the caller may ask for any earlier version by number. | TC-DOC01-005-J04 (proposed), TC-DOC01-005-P04 (proposed) | Proposed |
| DOC01-005-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DOC01-005-S01 (proposed) | Proposed |
| DOC01-005-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DOC01-005-S02 (proposed) | Proposed |
| DOC01-005-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DOC01-005-S03 (proposed) | Proposed |
| DOC01-005-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-005-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-005-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-005-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-005-C12 | API-DOC-12 | pytest | Proposed |
| TC-DOC01-005-C14 | API-DOC-14 | pytest | Proposed |
| TC-DOC01-005-C13 | API-DOC-13 | pytest | Proposed |

## US-DOC01-006 - Version linkage for dependent data: platform rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Version linkage for dependent data (REP-04); when the caller uses it, the platform will tie structures, annotations and feedback to the exact version of the document on which they were created (REP-04). | TC-DOC01-006-J01 (proposed), TC-DOC01-006-P01 (proposed) | Proposed |
| DOC01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Version linkage for dependent data (REP-04); when the caller uses it, the platform will preserve this dependent data when a new version of the document arrives (REP-04). | TC-DOC01-006-J02 (proposed), TC-DOC01-006-P02 (proposed) | Proposed |
| DOC01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Version linkage for dependent data (REP-04); when the caller uses it, a request for dependent data will name the version, and will default to the current version when none is named. | TC-DOC01-006-J03 (proposed), TC-DOC01-006-P03 (proposed) | Proposed |
| DOC01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Version linkage for dependent data (REP-04); when the caller uses it, the carrying over of dependent data to a new version will be a separate action that a person chooses, if the customer agrees to it. | TC-DOC01-006-J04 (proposed), TC-DOC01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-006-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-006-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-006-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

## US-DOC01-007 - Document lifecycle states: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Document lifecycle states (REP-05); when the caller uses it, the platform will give every document one of the states Draft, In Review, Approved, Published, Archived or Deleted (REP-05). | TC-DOC01-007-J01 (proposed), TC-DOC01-007-P01 (proposed) | Proposed |
| DOC01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Document lifecycle states (REP-05); when the caller uses it, the allowed transitions between states will be configurable (REP-05). | TC-DOC01-007-J02 (proposed), TC-DOC01-007-P02 (proposed) | Proposed |
| DOC01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document lifecycle states (REP-05); when the caller uses it, a transition that is not allowed will be refused with a clear reason. | TC-DOC01-007-J03 (proposed), TC-DOC01-007-P03 (proposed) | Proposed |
| DOC01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document lifecycle states (REP-05); when the caller uses it, every change of state will be recorded with the person, time and, where given, a comment. | TC-DOC01-007-J04 (proposed), TC-DOC01-007-P04 (proposed) | Proposed |
| DOC01-007-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Document lifecycle states (REP-05); when the caller uses it, moves between states will be limited to the roles that the tenant permits. | TC-DOC01-007-J05 (proposed), TC-DOC01-007-P05 (proposed) | Proposed |
| DOC01-007-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DOC01-007-S01 (proposed) | Proposed |
| DOC01-007-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DOC01-007-S02 (proposed) | Proposed |
| DOC01-007-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DOC01-007-S03 (proposed) | Proposed |
| DOC01-007-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-007-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-007-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-007-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-007-C09 | API-DOC-09 | pytest | Proposed |

## US-DOC01-008 - Retention & legal hold: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DOC01-008-S01 (proposed) | Proposed |
| DOC01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DOC01-008-S02 (proposed) | Proposed |
| DOC01-008-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-DOC01-008-S03 (proposed) | Proposed |
| DOC01-008-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-DOC01-008-S04 (proposed) | Proposed |
| DOC01-008-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-DOC01-008-S05 (proposed) | Proposed |
| DOC01-008-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Retention & legal hold (REP-06); when the caller uses it, the platform will purge documents automatically when their retention period ends (REP-06). | TC-DOC01-008-J01 (proposed), TC-DOC01-008-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-008-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-008-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-008-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-008-C15 | API-DOC-15 | pytest | Proposed |
| TC-DOC01-008-C16 | API-DOC-16 | pytest | Proposed |

## US-DOC01-009 - Soft delete & restore: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-009-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DOC01-009-S01 (proposed) | Proposed |
| DOC01-009-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DOC01-009-S02 (proposed) | Proposed |
| DOC01-009-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-DOC01-009-S03 (proposed) | Proposed |
| DOC01-009-A04 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-DOC01-009-S04 (proposed) | Proposed |
| DOC01-009-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Soft delete & restore (REP-07); when the caller uses it, the platform will allow a deleted document to be restored within a configurable window (REP-07). | TC-DOC01-009-J01 (proposed), TC-DOC01-009-P01 (proposed) | Proposed |
| DOC01-009-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Soft delete & restore (REP-07); when the caller uses it, a document in the recycle bin will not appear in searches or lists except in the recycle bin view. | TC-DOC01-009-J02 (proposed), TC-DOC01-009-P02 (proposed) | Proposed |
| DOC01-009-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Soft delete & restore (REP-07); when the caller uses it, a document on legal hold will not be moved out of the recycle bin to permanent removal. | TC-DOC01-009-J03 (proposed), TC-DOC01-009-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-009-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-009-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-009-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-009-C10 | API-DOC-10 | pytest | Proposed |

## US-DOC01-010 - Pluggable storage backends: server rules

Type BE | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable storage backends (REP-08); when the caller uses it, the platform will offer the same storage features over local disk, NFS, S3-compatible object storage and Azure or GCP storage (REP-08). | TC-DOC01-010-J01 (proposed), TC-DOC01-010-P01 (proposed) | Proposed |
| DOC01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable storage backends (REP-08); when the caller uses it, the storage backend will be chosen for each deployment (REP-08). | TC-DOC01-010-J02 (proposed), TC-DOC01-010-P02 (proposed) | Proposed |
| DOC01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable storage backends (REP-08); when the caller uses it, a new storage backend will be addable without changes to the other modules. | TC-DOC01-010-J03 (proposed), TC-DOC01-010-P03 (proposed) | Proposed |
| DOC01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable storage backends (REP-08); when the caller uses it, the platform will run a connection check on the chosen storage at start-up and report a clear message if it fails. | TC-DOC01-010-J04 (proposed), TC-DOC01-010-P04 (proposed) | Proposed |
| DOC01-010-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DOC01-010-S01 (proposed) | Proposed |
| DOC01-010-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DOC01-010-S02 (proposed) | Proposed |
| DOC01-010-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DOC01-010-S03 (proposed) | Proposed |
| DOC01-010-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DOC01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DOC01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DOC01-010-N04 | negative or error | The new file fails the checks, so no version is added and the current version stays as it was. | Proposed |
| TC-DOC01-010-N05 | negative or error | The document number does not exist for the tenant, so the platform refuses the request. | Proposed |
| TC-DOC01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DOC01-010-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (W4 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DOC01-010-C04 | API-ENG-04 | pytest | Proposed |
| TC-DOC01-010-C05 | API-ENG-05 | pytest | Proposed |
| TC-DOC01-010-C06 | API-ENG-06 | pytest | Proposed |

## US-DOC01-011 - Check access, input limits and audit of document repository, versions, retention and recycle bin end to end

Type INT | workflow W4, W5 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DOC01-011-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DOC01-011-S01 (proposed) | Proposed |
| DOC01-011-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DOC01-011-S02 (proposed) | Proposed |
| DOC01-011-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DOC01-011-S03 (proposed) | Proposed |
| DOC01-011-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DOC01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DOC01-011-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-DOC01-011-W01 | workflow | Journey W4, W5: the steps of the workflow that touch this story (end-to-end run of W4, W5) | Proposed |

