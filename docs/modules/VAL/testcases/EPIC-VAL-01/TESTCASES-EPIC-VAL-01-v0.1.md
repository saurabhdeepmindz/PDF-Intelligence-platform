# Test cases - EPIC-VAL-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 8 |
| Acceptance criteria | 34 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 34 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 115 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-VAL01-001 - File type & signature validation: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use File type & signature validation (VAL-01); when the caller uses it, the platform will check the content signature of every incoming file and not rely on the file extension alone (VAL-01). | TC-VAL01-001-J01 (proposed), TC-VAL01-001-P01 (proposed) | Proposed |
| VAL01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use File type & signature validation (VAL-01); when the caller uses it, a file that is not a genuine PDF will be rejected with a clear reason (VAL-01). | TC-VAL01-001-J02 (proposed), TC-VAL01-001-P02 (proposed) | Proposed |
| VAL01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use File type & signature validation (VAL-01); when the caller uses it, the platform will record the outcome of the check, with the time and the reason, against the upload attempt. | TC-VAL01-001-J03 (proposed), TC-VAL01-001-P03 (proposed) | Proposed |
| VAL01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use File type & signature validation (VAL-01); when the caller uses it, the list of accepted file types will be a setting that can be reviewed once the customer answers the query on other file types. | TC-VAL01-001-J04 (proposed), TC-VAL01-001-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-001-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-001-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-001-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-002 - Size & page-count limits: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Size & page-count limits (VAL-02); when the caller uses it, the platform will enforce a maximum file size and a maximum page count on every incoming document (VAL-02). | TC-VAL01-002-J01 (proposed), TC-VAL01-002-P01 (proposed) | Proposed |
| VAL01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Size & page-count limits (VAL-02); when the caller uses it, both limits will be configurable for each tenant (VAL-02). | TC-VAL01-002-J02 (proposed), TC-VAL01-002-P02 (proposed) | Proposed |
| VAL01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Size & page-count limits (VAL-02); when the caller uses it, a rejection will state which limit was exceeded, the value found and the value allowed. | TC-VAL01-002-J03 (proposed), TC-VAL01-002-P03 (proposed) | Proposed |
| VAL01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Size & page-count limits (VAL-02); when the caller uses it, the platform will apply a default limit to a tenant that has not set its own, agreed with the customer. | TC-VAL01-002-J04 (proposed), TC-VAL01-002-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-002-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-002-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-002-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-003 - Corruption detection & repair: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Corruption detection & repair (VAL-03); when the caller uses it, the platform will detect damaged or malformed PDF files during intake (VAL-03). | TC-VAL01-003-J01 (proposed), TC-VAL01-003-P01 (proposed) | Proposed |
| VAL01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Corruption detection & repair (VAL-03); when the caller uses it, the platform will attempt an automatic repair where one is possible, and continue processing the repaired file (VAL-03). | TC-VAL01-003-J02 (proposed), TC-VAL01-003-P02 (proposed) | Proposed |
| VAL01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Corruption detection & repair (VAL-03); when the caller uses it, a file that cannot be repaired will be rejected with a clear reason. | TC-VAL01-003-J03 (proposed), TC-VAL01-003-P03 (proposed) | Proposed |
| VAL01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Corruption detection & repair (VAL-03); when the caller uses it, the platform will record that a repair was made, and what could not be recovered, in the processing history of the document. | TC-VAL01-003-J04 (proposed), TC-VAL01-003-P04 (proposed) | Proposed |
| VAL01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Corruption detection & repair (VAL-03); when the caller uses it, the original file will be kept unchanged beside any repaired copy, subject to the answer to the query. | TC-VAL01-003-J05 (proposed), TC-VAL01-003-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-003-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-003-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-003-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-004 - Encrypted / password-protected handling: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Encrypted / password-protected handling (VAL-04); when the caller uses it, the platform will detect that a PDF is encrypted or password protected (VAL-04). | TC-VAL01-004-J01 (proposed), TC-VAL01-004-P01 (proposed) | Proposed |
| VAL01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Encrypted / password-protected handling (VAL-04); when the caller uses it, the platform will accept a password supplied by the caller with the request and use it to open the file (VAL-04). | TC-VAL01-004-J02 (proposed), TC-VAL01-004-P02 (proposed) | Proposed |
| VAL01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Encrypted / password-protected handling (VAL-04); when the caller uses it, the platform will reject a protected file with a clear reason when no password, or a wrong password, is supplied (VAL-04). | TC-VAL01-004-J03 (proposed), TC-VAL01-004-P03 (proposed) | Proposed |
| VAL01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Encrypted / password-protected handling (VAL-04); when the caller uses it, a password supplied by the caller will be used only for that request and will not be written to logs. | TC-VAL01-004-J04 (proposed), TC-VAL01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-004-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-004-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-004-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-005 - Malware & active-content scan: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Malware & active-content scan (VAL-05); when the caller uses it, the platform will scan incoming PDFs for malware, embedded scripts, launch actions and embedded files (VAL-05). | TC-VAL01-005-J01 (proposed), TC-VAL01-005-P01 (proposed) | Proposed |
| VAL01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Malware & active-content scan (VAL-05); when the caller uses it, a document in which any of these is found will be placed in quarantine (VAL-05). | TC-VAL01-005-J02 (proposed), TC-VAL01-005-P02 (proposed) | Proposed |
| VAL01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Malware & active-content scan (VAL-05); when the caller uses it, a quarantined document will not be processed, shown or shared until it is released by an authorised person. | TC-VAL01-005-J03 (proposed), TC-VAL01-005-P03 (proposed) | Proposed |
| VAL01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Malware & active-content scan (VAL-05); when the caller uses it, the scanning engine will be replaceable, so that the customer may use its own approved scanner. | TC-VAL01-005-J04 (proposed), TC-VAL01-005-P04 (proposed) | Proposed |
| VAL01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Malware & active-content scan (VAL-05); when the caller uses it, the platform will record each quarantine, with the reason and the time, in the audit record. | TC-VAL01-005-J05 (proposed), TC-VAL01-005-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-005-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-005-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-005-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-006 - Document profiling: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Document profiling (VAL-06); when the caller uses it, the platform will classify each PDF as native or digital, scanned, mixed, form-based or image-only (VAL-06). | TC-VAL01-006-J01 (proposed), TC-VAL01-006-P01 (proposed) | Proposed |
| VAL01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Document profiling (VAL-06); when the caller uses it, the platform will use the classification to choose the extraction path for the document (VAL-06). | TC-VAL01-006-J02 (proposed), TC-VAL01-006-P02 (proposed) | Proposed |
| VAL01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document profiling (VAL-06); when the caller uses it, for a mixed document, the classification will be recorded for each page as well as for the whole file. | TC-VAL01-006-J03 (proposed), TC-VAL01-006-P03 (proposed) | Proposed |
| VAL01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document profiling (VAL-06); when the caller uses it, the platform will allow the caller to see the classification and to override it for a document. | TC-VAL01-006-J04 (proposed), TC-VAL01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-006-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-006-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-006-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-007 - PDF standards conformance check: platform rules

Type BE | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF standards conformance check (VAL-07); when the caller uses it, the platform will report the conformance of a document to PDF/A, PDF/UA and other standards (VAL-07). | TC-VAL01-007-J01 (proposed), TC-VAL01-007-P01 (proposed) | Proposed |
| VAL01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF standards conformance check (VAL-07); when the caller uses it, the report will list each rule that is not met and the pages affected. | TC-VAL01-007-J02 (proposed), TC-VAL01-007-P02 (proposed) | Proposed |
| VAL01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF standards conformance check (VAL-07); when the caller uses it, the standards to be checked will be a choice that can be extended later, in line with the pluggable principle. | TC-VAL01-007-J03 (proposed), TC-VAL01-007-P03 (proposed) | Proposed |
| VAL01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF standards conformance check (VAL-07); when the caller uses it, a failed conformance check will not block a document unless the tenant has set it to do so. | TC-VAL01-007-J04 (proposed), TC-VAL01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-VAL01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-VAL01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-VAL01-007-N04 | negative or error | The file is not a genuine PDF or exceeds a limit, so it is rejected and the reason states what was found and what is allowed. | Proposed |
| TC-VAL01-007-N05 | negative or error | The file is protected and no password, or a wrong one, was supplied, so it is rejected with a clear reason. | Proposed |
| TC-VAL01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-VAL01-007-W01 | workflow | Journey W3: the steps of the workflow that touch this story (W3 server-side steps) | Proposed |

## US-VAL01-008 - Check access, input limits and audit of validation, preflight and security scanning end to end

Type INT | workflow W3 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| VAL01-008-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-VAL01-008-S01 (proposed) | Proposed |
| VAL01-008-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-VAL01-008-S02 (proposed) | Proposed |
| VAL01-008-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-VAL01-008-S03 (proposed) | Proposed |
| VAL01-008-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-VAL01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-VAL01-008-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-VAL01-008-W01 | workflow | Journey W3: the steps of the workflow that touch this story (end-to-end run of W3) | Proposed |

