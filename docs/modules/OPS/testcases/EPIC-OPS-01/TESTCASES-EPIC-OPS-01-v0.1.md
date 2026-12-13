# Test cases - EPIC-OPS-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 10 |
| Acceptance criteria | 72 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 72 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 182 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-OPS01-001 - Merge & split: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Merge & split (OPS-01); when the caller uses it, the platform will combine several PDFs into one document, in the order given by the caller (OPS-01). | TC-OPS01-001-J01 (proposed), TC-OPS01-001-P01 (proposed) | Proposed |
| OPS01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Merge & split (OPS-01); when the caller uses it, the platform will split a PDF by page ranges, bookmarks, size or detected sections (OPS-01). | TC-OPS01-001-J02 (proposed), TC-OPS01-001-P02 (proposed) | Proposed |
| OPS01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Merge & split (OPS-01); when the caller uses it, the results will be stored as new documents, and the source documents will be left unchanged, subject to the answer to the query. | TC-OPS01-001-J03 (proposed), TC-OPS01-001-P03 (proposed) | Proposed |
| OPS01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Merge & split (OPS-01); when the caller uses it, the platform will refuse a request whose page ranges fall outside the document, with a clear reason. | TC-OPS01-001-J04 (proposed), TC-OPS01-001-P04 (proposed) | Proposed |
| OPS01-001-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-001-S01 (proposed) | Proposed |
| OPS01-001-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-001-S02 (proposed) | Proposed |
| OPS01-001-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-001-S03 (proposed) | Proposed |
| OPS01-001-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-001-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-001-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-001-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-001-C18 | API-DOC-18 | pytest | Proposed |
| TC-OPS01-001-C19 | API-DOC-19 | pytest | Proposed |

## US-OPS01-002 - Page operations: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Page operations (OPS-02); when the caller uses it, the platform will extract, delete, insert, reorder, rotate and crop pages of a PDF (OPS-02). | TC-OPS01-002-J01 (proposed), TC-OPS01-002-P01 (proposed) | Proposed |
| OPS01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Page operations (OPS-02); when the caller uses it, several page operations will be possible in one request, applied in the order given. | TC-OPS01-002-J02 (proposed), TC-OPS01-002-P02 (proposed) | Proposed |
| OPS01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Page operations (OPS-02); when the caller uses it, each operation will be recorded in the processing history of the document. | TC-OPS01-002-J03 (proposed), TC-OPS01-002-P03 (proposed) | Proposed |
| OPS01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Page operations (OPS-02); when the caller uses it, the platform will confirm the result by returning the new page count. | TC-OPS01-002-J04 (proposed), TC-OPS01-002-P04 (proposed) | Proposed |
| OPS01-002-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-002-S01 (proposed) | Proposed |
| OPS01-002-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-002-S02 (proposed) | Proposed |
| OPS01-002-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-002-S03 (proposed) | Proposed |
| OPS01-002-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-002-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-002-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-002-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-002-C20 | API-DOC-20 | pytest | Proposed |

## US-OPS01-003 - Compression & optimisation: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Compression & optimisation (OPS-03); when the caller uses it, the platform will reduce the size of a PDF by compressing its content and downsampling its images (OPS-03). | TC-OPS01-003-J01 (proposed), TC-OPS01-003-P01 (proposed) | Proposed |
| OPS01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Compression & optimisation (OPS-03); when the caller uses it, the platform will prepare a file for fast viewing on the web (OPS-03). | TC-OPS01-003-J02 (proposed), TC-OPS01-003-P02 (proposed) | Proposed |
| OPS01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Compression & optimisation (OPS-03); when the caller uses it, the caller will choose a quality level, and the platform will report the size before and after. | TC-OPS01-003-J03 (proposed), TC-OPS01-003-P03 (proposed) | Proposed |
| OPS01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Compression & optimisation (OPS-03); when the caller uses it, the original file will be kept unchanged unless the caller asks for it to be replaced. | TC-OPS01-003-J04 (proposed), TC-OPS01-003-P04 (proposed) | Proposed |
| OPS01-003-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-003-S01 (proposed) | Proposed |
| OPS01-003-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-003-S02 (proposed) | Proposed |
| OPS01-003-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-003-S03 (proposed) | Proposed |
| OPS01-003-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-003-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-003-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-003-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-003-C21 | API-DOC-21 | pytest | Proposed |

## US-OPS01-004 - Watermarking & stamping: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Watermarking & stamping (OPS-04); when the caller uses it, the platform will add text or image watermarks to the pages of a PDF (OPS-04). | TC-OPS01-004-J01 (proposed), TC-OPS01-004-P01 (proposed) | Proposed |
| OPS01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Watermarking & stamping (OPS-04); when the caller uses it, the platform will add headers, footers and page numbers, including Bates numbering (OPS-04). | TC-OPS01-004-J02 (proposed), TC-OPS01-004-P02 (proposed) | Proposed |
| OPS01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Watermarking & stamping (OPS-04); when the caller uses it, the position, size and transparency of a stamp will be chosen by the caller. | TC-OPS01-004-J03 (proposed), TC-OPS01-004-P03 (proposed) | Proposed |
| OPS01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Watermarking & stamping (OPS-04); when the caller uses it, a stamped document will be created as a new document, leaving the original unchanged. | TC-OPS01-004-J04 (proposed), TC-OPS01-004-P04 (proposed) | Proposed |
| OPS01-004-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-004-S01 (proposed) | Proposed |
| OPS01-004-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-004-S02 (proposed) | Proposed |
| OPS01-004-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-004-S03 (proposed) | Proposed |
| OPS01-004-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-004-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-004-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-004-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-004-C22 | API-DOC-22 | pytest | Proposed |

## US-OPS01-005 - Password protection & permissions: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Password protection & permissions (OPS-05); when the caller uses it, the platform will encrypt a PDF with a password supplied by the caller (OPS-05). | TC-OPS01-005-J01 (proposed), TC-OPS01-005-P01 (proposed) | Proposed |
| OPS01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Password protection & permissions (OPS-05); when the caller uses it, the platform will decrypt a PDF when the correct password is supplied (OPS-05). | TC-OPS01-005-J02 (proposed), TC-OPS01-005-P02 (proposed) | Proposed |
| OPS01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Password protection & permissions (OPS-05); when the caller uses it, the platform will set print, copy and edit permissions on a PDF (OPS-05). | TC-OPS01-005-J03 (proposed), TC-OPS01-005-P03 (proposed) | Proposed |
| OPS01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Password protection & permissions (OPS-05); when the caller uses it, passwords supplied for these operations will not be stored or written to logs. | TC-OPS01-005-J04 (proposed), TC-OPS01-005-P04 (proposed) | Proposed |
| OPS01-005-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-005-S01 (proposed) | Proposed |
| OPS01-005-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-005-S02 (proposed) | Proposed |
| OPS01-005-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-005-S03 (proposed) | Proposed |
| OPS01-005-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-005-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-005-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-005-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-005-C23 | API-DOC-23 | pytest | Proposed |

## US-OPS01-006 - Bookmarks & outline: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Bookmarks & outline (OPS-06); when the caller uses it, the platform will read, create and edit the bookmarks of a PDF (OPS-06). | TC-OPS01-006-J01 (proposed), TC-OPS01-006-P01 (proposed) | Proposed |
| OPS01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Bookmarks & outline (OPS-06); when the caller uses it, the platform will generate bookmarks automatically from the detected structure of the document (OPS-06). | TC-OPS01-006-J02 (proposed), TC-OPS01-006-P02 (proposed) | Proposed |
| OPS01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Bookmarks & outline (OPS-06); when the caller uses it, generated bookmarks will be marked as generated, so that a person can tell them apart from those the author made. | TC-OPS01-006-J03 (proposed), TC-OPS01-006-P03 (proposed) | Proposed |
| OPS01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Bookmarks & outline (OPS-06); when the caller uses it, each bookmark will carry its title, its page number and its level in the outline. | TC-OPS01-006-J04 (proposed), TC-OPS01-006-P04 (proposed) | Proposed |
| OPS01-006-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-006-S01 (proposed) | Proposed |
| OPS01-006-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-006-S02 (proposed) | Proposed |
| OPS01-006-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-006-S03 (proposed) | Proposed |
| OPS01-006-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-006-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-006-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-006-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-006-C25 | API-DOC-25 | pytest | Proposed |

## US-OPS01-007 - Flatten & sanitise: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Flatten & sanitise (OPS-07); when the caller uses it, the platform will flatten forms and annotations into the page content (OPS-07). | TC-OPS01-007-J01 (proposed), TC-OPS01-007-P01 (proposed) | Proposed |
| OPS01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Flatten & sanitise (OPS-07); when the caller uses it, the platform will remove metadata, scripts and hidden content from a PDF (OPS-07). | TC-OPS01-007-J02 (proposed), TC-OPS01-007-P02 (proposed) | Proposed |
| OPS01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Flatten & sanitise (OPS-07); when the caller uses it, the platform will report what was removed, by kind and count. | TC-OPS01-007-J03 (proposed), TC-OPS01-007-P03 (proposed) | Proposed |
| OPS01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Flatten & sanitise (OPS-07); when the caller uses it, the caller will choose which of these actions to apply, so that, for example, metadata can be kept. | TC-OPS01-007-J04 (proposed), TC-OPS01-007-P04 (proposed) | Proposed |
| OPS01-007-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-007-S01 (proposed) | Proposed |
| OPS01-007-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-007-S02 (proposed) | Proposed |
| OPS01-007-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-007-S03 (proposed) | Proposed |
| OPS01-007-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-007-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-007-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-007-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-007-C24 | API-DOC-24 | pytest | Proposed |

## US-OPS01-008 - PDF/A conversion: platform rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF/A conversion (OPS-08); when the caller uses it, the platform will convert a PDF to an archival PDF/A format (OPS-08). | TC-OPS01-008-J01 (proposed), TC-OPS01-008-P01 (proposed) | Proposed |
| OPS01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF/A conversion (OPS-08); when the caller uses it, the platform will report whether the conversion succeeded and what had to be changed. | TC-OPS01-008-J02 (proposed), TC-OPS01-008-P02 (proposed) | Proposed |
| OPS01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF/A conversion (OPS-08); when the caller uses it, the converted file will be a new document linked to its source, leaving the source unchanged. | TC-OPS01-008-J03 (proposed), TC-OPS01-008-P03 (proposed) | Proposed |
| OPS01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF/A conversion (OPS-08); when the caller uses it, the PDF/A level to be produced will be a choice made by the caller. | TC-OPS01-008-J04 (proposed), TC-OPS01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-008-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-008-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-008-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

## US-OPS01-009 - Thumbnails & page rendering: server rules

Type BE | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Thumbnails & page rendering (OPS-09); when the caller uses it, the platform will render the pages of a PDF as images in PNG, JPEG or WebP format (OPS-09). | TC-OPS01-009-J01 (proposed), TC-OPS01-009-P01 (proposed) | Proposed |
| OPS01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Thumbnails & page rendering (OPS-09); when the caller uses it, the caller will be able to choose the resolution of the rendered image (OPS-09). | TC-OPS01-009-J02 (proposed), TC-OPS01-009-P02 (proposed) | Proposed |
| OPS01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Thumbnails & page rendering (OPS-09); when the caller uses it, the platform will render a single page, a range of pages or the whole document on request. | TC-OPS01-009-J03 (proposed), TC-OPS01-009-P03 (proposed) | Proposed |
| OPS01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Thumbnails & page rendering (OPS-09); when the caller uses it, rendered images will be kept for reuse, so that the same request is answered quickly the second time. | TC-OPS01-009-J04 (proposed), TC-OPS01-009-P04 (proposed) | Proposed |
| OPS01-009-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-009-S01 (proposed) | Proposed |
| OPS01-009-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-009-S02 (proposed) | Proposed |
| OPS01-009-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-009-S03 (proposed) | Proposed |
| OPS01-009-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPS01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPS01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPS01-009-N04 | negative or error | A page range falls outside the document, so the platform refuses the request and says which range is wrong. | Proposed |
| TC-OPS01-009-N05 | negative or error | A source document is quarantined or not yet checked, so it cannot be used. | Proposed |
| TC-OPS01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPS01-009-W01 | workflow | Journey W6: the steps of the workflow that touch this story (W6 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPS01-009-C17 | API-DOC-17 | pytest | Proposed |

## US-OPS01-010 - Check access, input limits and audit of pdf core operations: merge, split, rotate, stamp and more end to end

Type INT | workflow W6 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPS01-010-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPS01-010-S01 (proposed) | Proposed |
| OPS01-010-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPS01-010-S02 (proposed) | Proposed |
| OPS01-010-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPS01-010-S03 (proposed) | Proposed |
| OPS01-010-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPS01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPS01-010-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-OPS01-010-W01 | workflow | Journey W6: the steps of the workflow that touch this story (end-to-end run of W6) | Proposed |

