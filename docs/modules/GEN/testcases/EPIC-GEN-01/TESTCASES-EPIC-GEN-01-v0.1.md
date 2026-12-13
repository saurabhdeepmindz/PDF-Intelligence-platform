# Test cases - EPIC-GEN-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 6 |
| Acceptance criteria | 38 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 38 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 100 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-GEN01-001 - Export structured output: server rules

Type BE | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Export structured output (GEN-01); when the caller uses it, the platform will export the structured content of a document as JSON, Markdown, HTML, DOCX and plain text (GEN-01). | TC-GEN01-001-J01 (proposed), TC-GEN01-001-P01 (proposed) | Proposed |
| GEN01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Export structured output (GEN-01); when the caller uses it, the caller will choose the format at the time of the request. | TC-GEN01-001-J02 (proposed), TC-GEN01-001-P02 (proposed) | Proposed |
| GEN01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Export structured output (GEN-01); when the caller uses it, an export will carry the document number and the version of the content it was made from. | TC-GEN01-001-J03 (proposed), TC-GEN01-001-P03 (proposed) | Proposed |
| GEN01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Export structured output (GEN-01); when the caller uses it, every export will keep the link back to the page and position the content came from, where the format allows it. | TC-GEN01-001-J04 (proposed), TC-GEN01-001-P04 (proposed) | Proposed |
| GEN01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Export structured output (GEN-01); when the caller uses it, a request for a document that is not yet complete will be refused with a reason. | TC-GEN01-001-J05 (proposed), TC-GEN01-001-P05 (proposed) | Proposed |
| GEN01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-GEN01-001-S01 (proposed) | Proposed |
| GEN01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-GEN01-001-S02 (proposed) | Proposed |
| GEN01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-GEN01-001-S03 (proposed) | Proposed |
| GEN01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-GEN01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-GEN01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-GEN01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-GEN01-001-N04 | negative or error | The format is not supported, so the platform lists the formats that are. | Proposed |
| TC-GEN01-001-N05 | negative or error | Export is switched off for the document, so the request is refused. | Proposed |
| TC-GEN01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-GEN01-001-W01 | workflow | Journey W17: the steps of the workflow that touch this story (W17 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-GEN01-001-C26 | API-DOC-26 | pytest | Proposed |

## US-GEN01-002 - PDF to Office formats: platform rules

Type BE | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF to Office formats (GEN-02); when the caller uses it, the platform will convert a PDF into an editable Word, Excel or PowerPoint file (GEN-02). | TC-GEN01-002-J01 (proposed), TC-GEN01-002-P01 (proposed) | Proposed |
| GEN01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF to Office formats (GEN-02); when the caller uses it, tables will become tables in the converted file, with the cell contents kept. | TC-GEN01-002-J02 (proposed), TC-GEN01-002-P02 (proposed) | Proposed |
| GEN01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF to Office formats (GEN-02); when the caller uses it, the platform will tell the caller which parts could not be converted faithfully. | TC-GEN01-002-J03 (proposed), TC-GEN01-002-P03 (proposed) | Proposed |
| GEN01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use PDF to Office formats (GEN-02); when the caller uses it, a conversion will run as a background job, with the same status tracking as other jobs. | TC-GEN01-002-J04 (proposed), TC-GEN01-002-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-GEN01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-GEN01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-GEN01-002-N04 | negative or error | The format is not supported, so the platform lists the formats that are. | Proposed |
| TC-GEN01-002-N05 | negative or error | Export is switched off for the document, so the request is refused. | Proposed |
| TC-GEN01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-GEN01-002-W01 | workflow | Journey W17: the steps of the workflow that touch this story (W17 server-side steps) | Proposed |

## US-GEN01-003 - Office/HTML/images to PDF: server rules

Type BE | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Office/HTML/images to PDF (GEN-03); when the caller uses it, the platform will convert DOCX, XLSX, PPTX, HTML and image files into PDF (GEN-03). | TC-GEN01-003-J01 (proposed), TC-GEN01-003-P01 (proposed) | Proposed |
| GEN01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Office/HTML/images to PDF (GEN-03); when the caller uses it, the converted PDF will be offered for the usual checking and processing steps. | TC-GEN01-003-J02 (proposed), TC-GEN01-003-P02 (proposed) | Proposed |
| GEN01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Office/HTML/images to PDF (GEN-03); when the caller uses it, a file in an unsupported format will be refused with a reason that names the format. | TC-GEN01-003-J03 (proposed), TC-GEN01-003-P03 (proposed) | Proposed |
| GEN01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Office/HTML/images to PDF (GEN-03); when the caller uses it, the platform will keep the original file's name and the date of conversion with the result. | TC-GEN01-003-J04 (proposed), TC-GEN01-003-P04 (proposed) | Proposed |
| GEN01-003-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-GEN01-003-S01 (proposed) | Proposed |
| GEN01-003-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-GEN01-003-S02 (proposed) | Proposed |
| GEN01-003-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-GEN01-003-S03 (proposed) | Proposed |
| GEN01-003-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-GEN01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-GEN01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-GEN01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-GEN01-003-N04 | negative or error | The format is not supported, so the platform lists the formats that are. | Proposed |
| TC-GEN01-003-N05 | negative or error | Export is switched off for the document, so the request is refused. | Proposed |
| TC-GEN01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-GEN01-003-W01 | workflow | Journey W17: the steps of the workflow that touch this story (W17 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-GEN01-003-C27 | API-DOC-27 | pytest | Proposed |

## US-GEN01-004 - Template-based PDF generation: server rules

Type BE | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Template-based PDF generation (GEN-04); when the caller uses it, the platform will generate a PDF from a template and a set of data supplied by the caller (GEN-04). | TC-GEN01-004-J01 (proposed), TC-GEN01-004-P01 (proposed) | Proposed |
| GEN01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Template-based PDF generation (GEN-04); when the caller uses it, the platform will support letters, certificates and reports as template types (GEN-04). | TC-GEN01-004-J02 (proposed), TC-GEN01-004-P02 (proposed) | Proposed |
| GEN01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Template-based PDF generation (GEN-04); when the caller uses it, a template will belong to a tenant and be visible only to that tenant. | TC-GEN01-004-J03 (proposed), TC-GEN01-004-P03 (proposed) | Proposed |
| GEN01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Template-based PDF generation (GEN-04); when the caller uses it, the platform will be able to generate many PDFs from a list of data rows in one request. | TC-GEN01-004-J04 (proposed), TC-GEN01-004-P04 (proposed) | Proposed |
| GEN01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Template-based PDF generation (GEN-04); when the caller uses it, a request with data missing for a blank in the template will be refused, naming the missing item. | TC-GEN01-004-J05 (proposed), TC-GEN01-004-P05 (proposed) | Proposed |
| GEN01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-GEN01-004-S01 (proposed) | Proposed |
| GEN01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-GEN01-004-S02 (proposed) | Proposed |
| GEN01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-GEN01-004-S03 (proposed) | Proposed |
| GEN01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-GEN01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-GEN01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-GEN01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-GEN01-004-N04 | negative or error | The format is not supported, so the platform lists the formats that are. | Proposed |
| TC-GEN01-004-N05 | negative or error | Export is switched off for the document, so the request is refused. | Proposed |
| TC-GEN01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-GEN01-004-W01 | workflow | Journey W17: the steps of the workflow that touch this story (W17 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-GEN01-004-C28 | API-DOC-28 | pytest | Proposed |

## US-GEN01-005 - Re-assemble edited document: platform rules

Type BE | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-assemble edited document (GEN-05); when the caller uses it, the platform will produce a clean PDF or DOCX from the reviewed and edited structure of a document (GEN-05). | TC-GEN01-005-J01 (proposed), TC-GEN01-005-P01 (proposed) | Proposed |
| GEN01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-assemble edited document (GEN-05); when the caller uses it, the result will use the approved version of the content, and will say which version it came from. | TC-GEN01-005-J02 (proposed), TC-GEN01-005-P02 (proposed) | Proposed |
| GEN01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-assemble edited document (GEN-05); when the caller uses it, the produced file will be stored as a new version and will not replace the original. | TC-GEN01-005-J03 (proposed), TC-GEN01-005-P03 (proposed) | Proposed |
| GEN01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-assemble edited document (GEN-05); when the caller uses it, a document whose review is not complete will be refused unless the tenant allows drafts. | TC-GEN01-005-J04 (proposed), TC-GEN01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-GEN01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-GEN01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-GEN01-005-N04 | negative or error | The format is not supported, so the platform lists the formats that are. | Proposed |
| TC-GEN01-005-N05 | negative or error | Export is switched off for the document, so the request is refused. | Proposed |
| TC-GEN01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-GEN01-005-W01 | workflow | Journey W17: the steps of the workflow that touch this story (W17 server-side steps) | Proposed |

## US-GEN01-006 - Check access, input limits and audit of generation, conversion and export end to end

Type INT | workflow W17 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| GEN01-006-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-GEN01-006-S01 (proposed) | Proposed |
| GEN01-006-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-GEN01-006-S02 (proposed) | Proposed |
| GEN01-006-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-GEN01-006-S03 (proposed) | Proposed |
| GEN01-006-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-GEN01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-GEN01-006-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-GEN01-006-W01 | workflow | Journey W17: the steps of the workflow that touch this story (end-to-end run of W17) | Proposed |

