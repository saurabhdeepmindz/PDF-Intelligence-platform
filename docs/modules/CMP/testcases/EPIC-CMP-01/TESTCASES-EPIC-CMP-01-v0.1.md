# Test cases - EPIC-CMP-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 6 |
| Acceptance criteria | 29 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 29 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 89 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-CMP01-001 - Version-to-version text diff: server rules

Type BE | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Version-to-version text diff (CMP-01); when the caller uses it, the platform will compare two versions of a document and list the text that was added, deleted or changed (CMP-01). | TC-CMP01-001-J01 (proposed), TC-CMP01-001-P01 (proposed) | Proposed |
| CMP01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Version-to-version text diff (CMP-01); when the caller uses it, each difference will point to its page and, where known, its section in both versions. | TC-CMP01-001-J02 (proposed), TC-CMP01-001-P02 (proposed) | Proposed |
| CMP01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Version-to-version text diff (CMP-01); when the caller uses it, the platform will present differences in a form that a viewer can display with highlighting. | TC-CMP01-001-J03 (proposed), TC-CMP01-001-P03 (proposed) | Proposed |
| CMP01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Version-to-version text diff (CMP-01); when the caller uses it, a comparison will be limited to documents of the same tenant. | TC-CMP01-001-J04 (proposed), TC-CMP01-001-P04 (proposed) | Proposed |
| CMP01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Version-to-version text diff (CMP-01); when the caller uses it, the largest pair of documents that can be compared at once will be a limit set per tenant. | TC-CMP01-001-J05 (proposed), TC-CMP01-001-P05 (proposed) | Proposed |
| CMP01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-CMP01-001-S01 (proposed) | Proposed |
| CMP01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-CMP01-001-S02 (proposed) | Proposed |
| CMP01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-CMP01-001-S03 (proposed) | Proposed |
| CMP01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-CMP01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-CMP01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-CMP01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-CMP01-001-N04 | negative or error | A version has no structure yet, so only the text is compared. | Proposed |
| TC-CMP01-001-N05 | negative or error | The two versions are the same, so the platform reports no changes. | Proposed |
| TC-CMP01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-CMP01-001-W01 | workflow | Journey W12: the steps of the workflow that touch this story (W12 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-CMP01-001-C32 | API-DOC-32 | pytest | Proposed |
| TC-CMP01-001-C33 | API-DOC-33 | pytest | Proposed |

## US-CMP01-002 - Structure-aware comparison: platform rules

Type BE | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Structure-aware comparison (CMP-02); when the caller uses it, the platform will compare two versions section by section and identify sections that are added, removed, moved or renumbered (CMP-02). | TC-CMP01-002-J01 (proposed), TC-CMP01-002-P01 (proposed) | Proposed |
| CMP01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Structure-aware comparison (CMP-02); when the caller uses it, the platform will match sections by their content as well as their position. | TC-CMP01-002-J02 (proposed), TC-CMP01-002-P02 (proposed) | Proposed |
| CMP01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Structure-aware comparison (CMP-02); when the caller uses it, for each matched pair, the platform will also give the text changes inside the section. | TC-CMP01-002-J03 (proposed), TC-CMP01-002-P03 (proposed) | Proposed |
| CMP01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Structure-aware comparison (CMP-02); when the caller uses it, the platform will report a match score for each pair, so that a doubtful match can be reviewed by a person. | TC-CMP01-002-J04 (proposed), TC-CMP01-002-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-CMP01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-CMP01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-CMP01-002-N04 | negative or error | A version has no structure yet, so only the text is compared. | Proposed |
| TC-CMP01-002-N05 | negative or error | The two versions are the same, so the platform reports no changes. | Proposed |
| TC-CMP01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-CMP01-002-W01 | workflow | Journey W12: the steps of the workflow that touch this story (W12 server-side steps) | Proposed |

## US-CMP01-003 - AI change summary: platform rules

Type BE | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use AI change summary (CMP-03); when the caller uses it, the platform will produce a short plain-language summary of the material changes between two versions (CMP-03). | TC-CMP01-003-J01 (proposed), TC-CMP01-003-P01 (proposed) | Proposed |
| CMP01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use AI change summary (CMP-03); when the caller uses it, each statement in the summary will link to the differences it is based on. | TC-CMP01-003-J02 (proposed), TC-CMP01-003-P02 (proposed) | Proposed |
| CMP01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use AI change summary (CMP-03); when the caller uses it, the summary will be marked as machine-written until a person approves it. | TC-CMP01-003-J03 (proposed), TC-CMP01-003-P03 (proposed) | Proposed |
| CMP01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use AI change summary (CMP-03); when the caller uses it, the AI service that writes the summary will be selected through the model gateway. | TC-CMP01-003-J04 (proposed), TC-CMP01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-CMP01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-CMP01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-CMP01-003-N04 | negative or error | A version has no structure yet, so only the text is compared. | Proposed |
| TC-CMP01-003-N05 | negative or error | The two versions are the same, so the platform reports no changes. | Proposed |
| TC-CMP01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-CMP01-003-W01 | workflow | Journey W12: the steps of the workflow that touch this story (W12 server-side steps) | Proposed |

## US-CMP01-004 - Feedback carry-forward: platform rules

Type BE | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback carry-forward (CMP-04); when the caller uses it, the platform will map feedback from the sections of an old version to the matching sections of the new version (CMP-04). | TC-CMP01-004-J01 (proposed), TC-CMP01-004-P01 (proposed) | Proposed |
| CMP01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback carry-forward (CMP-04); when the caller uses it, feedback whose section cannot be matched will be flagged for a person to decide, and will not be dropped. | TC-CMP01-004-J02 (proposed), TC-CMP01-004-P02 (proposed) | Proposed |
| CMP01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback carry-forward (CMP-04); when the caller uses it, carried feedback will show that it came from an earlier version. | TC-CMP01-004-J03 (proposed), TC-CMP01-004-P03 (proposed) | Proposed |
| CMP01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback carry-forward (CMP-04); when the caller uses it, the mapping will use the section matching of structure-aware comparison. | TC-CMP01-004-J04 (proposed), TC-CMP01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-CMP01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-CMP01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-CMP01-004-N04 | negative or error | A version has no structure yet, so only the text is compared. | Proposed |
| TC-CMP01-004-N05 | negative or error | The two versions are the same, so the platform reports no changes. | Proposed |
| TC-CMP01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-CMP01-004-W01 | workflow | Journey W12: the steps of the workflow that touch this story (W12 server-side steps) | Proposed |

## US-CMP01-005 - Visual comparison: platform rules

Type BE | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Visual comparison (CMP-05); when the caller uses it, the platform will provide page images of two versions together with the regions that differ (CMP-05). | TC-CMP01-005-J01 (proposed), TC-CMP01-005-P01 (proposed) | Proposed |
| CMP01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Visual comparison (CMP-05); when the caller uses it, the platform will offer a side-by-side view and an overlay view of the two pages. | TC-CMP01-005-J02 (proposed), TC-CMP01-005-P02 (proposed) | Proposed |
| CMP01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Visual comparison (CMP-05); when the caller uses it, each highlighted region will give its page and position so that a viewer can draw it. | TC-CMP01-005-J03 (proposed), TC-CMP01-005-P03 (proposed) | Proposed |
| CMP01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Visual comparison (CMP-05); when the caller uses it, the side-by-side screen will be built with the client-side components, after the API and SDK. | TC-CMP01-005-J04 (proposed), TC-CMP01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-CMP01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-CMP01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-CMP01-005-N04 | negative or error | A version has no structure yet, so only the text is compared. | Proposed |
| TC-CMP01-005-N05 | negative or error | The two versions are the same, so the platform reports no changes. | Proposed |
| TC-CMP01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-CMP01-005-W01 | workflow | Journey W12: the steps of the workflow that touch this story (W12 server-side steps) | Proposed |

## US-CMP01-006 - Check access, input limits and audit of document comparison and change detection end to end

Type INT | workflow W12 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| CMP01-006-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-CMP01-006-S01 (proposed) | Proposed |
| CMP01-006-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-CMP01-006-S02 (proposed) | Proposed |
| CMP01-006-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-CMP01-006-S03 (proposed) | Proposed |
| CMP01-006-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-CMP01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-CMP01-006-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-CMP01-006-W01 | workflow | Journey W12: the steps of the workflow that touch this story (end-to-end run of W12) | Proposed |

