# Test cases - EPIC-RCH-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 8 |
| Acceptance criteria | 46 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 46 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 130 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-RCH01-001 - Table detection & extraction: server rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Table detection & extraction (RICH-01); when the caller uses it, the platform will detect tables in a document, including tables without borders and tables spread over several pages (RICH-01). | TC-RCH01-001-J01 (proposed), TC-RCH01-001-P01 (proposed) | Proposed |
| RCH01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Table detection & extraction (RICH-01); when the caller uses it, the platform will export each table as JSON, CSV or Excel, as the caller chooses (RICH-01). | TC-RCH01-001-J02 (proposed), TC-RCH01-001-P02 (proposed) | Proposed |
| RCH01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Table detection & extraction (RICH-01); when the caller uses it, each table will carry the page and position where it was found, so that it can be traced back to the document. | TC-RCH01-001-J03 (proposed), TC-RCH01-001-P03 (proposed) | Proposed |
| RCH01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Table detection & extraction (RICH-01); when the caller uses it, merged cells and header rows will be reported in the result so that the caller can rebuild the layout. | TC-RCH01-001-J04 (proposed), TC-RCH01-001-P04 (proposed) | Proposed |
| RCH01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Table detection & extraction (RICH-01); when the caller uses it, a table the platform is unsure about will be flagged for human review. | TC-RCH01-001-J05 (proposed), TC-RCH01-001-P05 (proposed) | Proposed |
| RCH01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RCH01-001-S01 (proposed) | Proposed |
| RCH01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RCH01-001-S02 (proposed) | Proposed |
| RCH01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RCH01-001-S03 (proposed) | Proposed |
| RCH01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RCH01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-001-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-001-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-001-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RCH01-001-C03 | API-CNT-03 | pytest | Proposed |

## US-RCH01-002 - Image & figure extraction: server rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Image & figure extraction (RICH-02); when the caller uses it, the platform will extract embedded images and figures from a document (RICH-02). | TC-RCH01-002-J01 (proposed), TC-RCH01-002-P01 (proposed) | Proposed |
| RCH01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Image & figure extraction (RICH-02); when the caller uses it, the platform will return the caption and the page position for each image (RICH-02). | TC-RCH01-002-J02 (proposed), TC-RCH01-002-P02 (proposed) | Proposed |
| RCH01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Image & figure extraction (RICH-02); when the caller uses it, each image will be returned in its original quality, with a smaller preview alongside. | TC-RCH01-002-J03 (proposed), TC-RCH01-002-P03 (proposed) | Proposed |
| RCH01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Image & figure extraction (RICH-02); when the caller uses it, images will be stored with the same tenant isolation as the document they came from. | TC-RCH01-002-J04 (proposed), TC-RCH01-002-P04 (proposed) | Proposed |
| RCH01-002-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RCH01-002-S01 (proposed) | Proposed |
| RCH01-002-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RCH01-002-S02 (proposed) | Proposed |
| RCH01-002-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RCH01-002-S03 (proposed) | Proposed |
| RCH01-002-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RCH01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-002-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-002-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-002-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RCH01-002-C04 | API-CNT-04 | pytest | Proposed |

## US-RCH01-003 - Form field extraction: server rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Form field extraction (RICH-03); when the caller uses it, the platform will read the fields and values of fillable PDF forms of both the AcroForm and XFA kinds (RICH-03). | TC-RCH01-003-J01 (proposed), TC-RCH01-003-P01 (proposed) | Proposed |
| RCH01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Form field extraction (RICH-03); when the caller uses it, the platform will return each field with its name, its type and its value. | TC-RCH01-003-J02 (proposed), TC-RCH01-003-P02 (proposed) | Proposed |
| RCH01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Form field extraction (RICH-03); when the caller uses it, fields left empty will be listed as empty and will not be left out. | TC-RCH01-003-J03 (proposed), TC-RCH01-003-P03 (proposed) | Proposed |
| RCH01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Form field extraction (RICH-03); when the caller uses it, the platform will report when a document has no form fields, instead of returning an empty answer without a reason. | TC-RCH01-003-J04 (proposed), TC-RCH01-003-P04 (proposed) | Proposed |
| RCH01-003-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RCH01-003-S01 (proposed) | Proposed |
| RCH01-003-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RCH01-003-S02 (proposed) | Proposed |
| RCH01-003-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RCH01-003-S03 (proposed) | Proposed |
| RCH01-003-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RCH01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-003-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-003-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-003-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RCH01-003-C05 | API-CNT-05 | pytest | Proposed |

## US-RCH01-004 - Key-value pair extraction: platform rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Key-value pair extraction (RICH-04); when the caller uses it, the platform will extract label and value pairs from semi-structured documents (RICH-04). | TC-RCH01-004-J01 (proposed), TC-RCH01-004-P01 (proposed) | Proposed |
| RCH01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Key-value pair extraction (RICH-04); when the caller uses it, the platform will return the page and position from which each value was read. | TC-RCH01-004-J02 (proposed), TC-RCH01-004-P02 (proposed) | Proposed |
| RCH01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Key-value pair extraction (RICH-04); when the caller uses it, each pair will carry a confidence score, and low-scoring pairs will be flagged for human review. | TC-RCH01-004-J03 (proposed), TC-RCH01-004-P03 (proposed) | Proposed |
| RCH01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Key-value pair extraction (RICH-04); when the caller uses it, a tenant will be able to name the labels it cares about for a given document type. | TC-RCH01-004-J04 (proposed), TC-RCH01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-004-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-004-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-004-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

## US-RCH01-005 - Charts & diagrams understanding: platform rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Charts & diagrams understanding (RICH-05); when the caller uses it, the platform will describe a chart or diagram in text (RICH-05). | TC-RCH01-005-J01 (proposed), TC-RCH01-005-P01 (proposed) | Proposed |
| RCH01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Charts & diagrams understanding (RICH-05); when the caller uses it, the platform will extract the underlying data of a chart where this is possible (RICH-05). | TC-RCH01-005-J02 (proposed), TC-RCH01-005-P02 (proposed) | Proposed |
| RCH01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Charts & diagrams understanding (RICH-05); when the caller uses it, values read from a chart will be marked as estimates and will carry a confidence score. | TC-RCH01-005-J03 (proposed), TC-RCH01-005-P03 (proposed) | Proposed |
| RCH01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Charts & diagrams understanding (RICH-05); when the caller uses it, the AI service used will be chosen through the model gateway and will remain replaceable. | TC-RCH01-005-J04 (proposed), TC-RCH01-005-P04 (proposed) | Proposed |
| RCH01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Charts & diagrams understanding (RICH-05); when the caller uses it, the description will point back to the page and position of the chart. | TC-RCH01-005-J05 (proposed), TC-RCH01-005-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-005-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-005-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-005-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

## US-RCH01-006 - Barcode & QR code reading: platform rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Barcode & QR code reading (RICH-06); when the caller uses it, the platform will detect barcodes and QR codes on document pages (RICH-06). | TC-RCH01-006-J01 (proposed), TC-RCH01-006-P01 (proposed) | Proposed |
| RCH01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Barcode & QR code reading (RICH-06); when the caller uses it, the platform will decode each code and return its content (RICH-06). | TC-RCH01-006-J02 (proposed), TC-RCH01-006-P02 (proposed) | Proposed |
| RCH01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Barcode & QR code reading (RICH-06); when the caller uses it, each result will state the type of code, the page and the position on the page. | TC-RCH01-006-J03 (proposed), TC-RCH01-006-P03 (proposed) | Proposed |
| RCH01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Barcode & QR code reading (RICH-06); when the caller uses it, a code that is found but cannot be decoded will be listed with a reason. | TC-RCH01-006-J04 (proposed), TC-RCH01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-006-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-006-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-006-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

## US-RCH01-007 - Annotation & comment extraction: platform rules

Type BE | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Annotation & comment extraction (RICH-07); when the caller uses it, the platform will extract existing annotations, highlights and comments from a PDF (RICH-07). | TC-RCH01-007-J01 (proposed), TC-RCH01-007-P01 (proposed) | Proposed |
| RCH01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Annotation & comment extraction (RICH-07); when the caller uses it, each item will be returned with its page, its position, the text it marks and its author where the file records one. | TC-RCH01-007-J02 (proposed), TC-RCH01-007-P02 (proposed) | Proposed |
| RCH01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Annotation & comment extraction (RICH-07); when the caller uses it, extracted items will be kept separate from the annotations created inside the platform. | TC-RCH01-007-J03 (proposed), TC-RCH01-007-P03 (proposed) | Proposed |
| RCH01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Annotation & comment extraction (RICH-07); when the caller uses it, the original file will remain unchanged by the extraction. | TC-RCH01-007-J04 (proposed), TC-RCH01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RCH01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RCH01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RCH01-007-N04 | negative or error | The document has no form fields, so the platform says so instead of returning an empty list. | Proposed |
| TC-RCH01-007-N05 | negative or error | A table is doubtful, so it is flagged and a reviewer corrects it later. | Proposed |
| TC-RCH01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RCH01-007-W01 | workflow | Journey W8: the steps of the workflow that touch this story (W8 server-side steps) | Proposed |

## US-RCH01-008 - Check access, input limits and audit of tables, images, forms and rich element extraction end to end

Type INT | workflow W8 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RCH01-008-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RCH01-008-S01 (proposed) | Proposed |
| RCH01-008-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RCH01-008-S02 (proposed) | Proposed |
| RCH01-008-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RCH01-008-S03 (proposed) | Proposed |
| RCH01-008-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RCH01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RCH01-008-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-RCH01-008-W01 | workflow | Journey W8: the steps of the workflow that touch this story (end-to-end run of W8) | Proposed |

