# Test cases - EPIC-STR-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 12 |
| Acceptance criteria | 61 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 61 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 191 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-STR01-001 - Heading & hierarchy detection: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Heading & hierarchy detection (STR-01); when the caller uses it, the platform will identify main sections, subsections and nested subsections of a document (STR-01). | TC-STR01-001-J01 (proposed), TC-STR01-001-P01 (proposed) | Proposed |
| STR01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Heading & hierarchy detection (STR-01); when the caller uses it, the platform will support nesting to any depth found in the document (STR-01). | TC-STR01-001-J02 (proposed), TC-STR01-001-P02 (proposed) | Proposed |
| STR01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Heading & hierarchy detection (STR-01); when the caller uses it, each heading will be tied to its page and position in the source. | TC-STR01-001-J03 (proposed), TC-STR01-001-P03 (proposed) | Proposed |
| STR01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Heading & hierarchy detection (STR-01); when the caller uses it, a document with no recognisable headings will be returned as a single section with a note, not refused. | TC-STR01-001-J04 (proposed), TC-STR01-001-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-001-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-001-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-001-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-002 - Content-to-section association: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Content-to-section association (STR-02); when the caller uses it, the platform will attach each paragraph, list, table and image to the correct section (STR-02). | TC-STR01-002-J01 (proposed), TC-STR01-002-P01 (proposed) | Proposed |
| STR01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Content-to-section association (STR-02); when the caller uses it, content will keep its original order within each section. | TC-STR01-002-J02 (proposed), TC-STR01-002-P02 (proposed) | Proposed |
| STR01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Content-to-section association (STR-02); when the caller uses it, no piece of content will be left without a section; content before the first heading will be placed in an opening section. | TC-STR01-002-J03 (proposed), TC-STR01-002-P03 (proposed) | Proposed |
| STR01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Content-to-section association (STR-02); when the caller uses it, content that cannot be placed with certainty will be flagged for human review. | TC-STR01-002-J04 (proposed), TC-STR01-002-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-002-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-002-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-002-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-003 - Numbering & sequence preservation: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Numbering & sequence preservation (STR-03); when the caller uses it, the platform will preserve the original section numbering exactly as it appears, including forms such as 1.1.a and Annexure A (STR-03). | TC-STR01-003-J01 (proposed), TC-STR01-003-P01 (proposed) | Proposed |
| STR01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Numbering & sequence preservation (STR-03); when the caller uses it, the platform will preserve the original order of sections and content (STR-03). | TC-STR01-003-J02 (proposed), TC-STR01-003-P02 (proposed) | Proposed |
| STR01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Numbering & sequence preservation (STR-03); when the caller uses it, the printed number will be stored separately from any internal identifier given by the platform. | TC-STR01-003-J03 (proposed), TC-STR01-003-P03 (proposed) | Proposed |
| STR01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Numbering & sequence preservation (STR-03); when the caller uses it, gaps and repeats in the original numbering will be kept as found and listed as observations. | TC-STR01-003-J04 (proposed), TC-STR01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-003-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-003-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-003-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-004 - Hybrid rule + AI approach: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid rule + AI approach (STR-04); when the caller uses it, the platform will use the file's native outline, font and layout rules first when building the structure (STR-04). | TC-STR01-004-J01 (proposed), TC-STR01-004-P01 (proposed) | Proposed |
| STR01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid rule + AI approach (STR-04); when the caller uses it, the platform will use AI reasoning only for the parts the rules cannot settle, to control cost (STR-04). | TC-STR01-004-J02 (proposed), TC-STR01-004-P02 (proposed) | Proposed |
| STR01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid rule + AI approach (STR-04); when the caller uses it, the result will record, for each node, whether it came from rules or from AI. | TC-STR01-004-J03 (proposed), TC-STR01-004-P03 (proposed) | Proposed |
| STR01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid rule + AI approach (STR-04); when the caller uses it, the AI service will be called through the model gateway and will be replaceable, including by a service installed offline. | TC-STR01-004-J04 (proposed), TC-STR01-004-P04 (proposed) | Proposed |
| STR01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid rule + AI approach (STR-04); when the caller uses it, a tenant will be able to set a limit on AI use per document. | TC-STR01-004-J05 (proposed), TC-STR01-004-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-004-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-004-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-004-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-005 - Large document handling: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Large document handling (STR-05); when the caller uses it, the platform will process very large documents by dividing them into chunks that overlap (STR-05). | TC-STR01-005-J01 (proposed), TC-STR01-005-P01 (proposed) | Proposed |
| STR01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Large document handling (STR-05); when the caller uses it, the platform will join the results of all chunks into one consistent hierarchy (STR-05). | TC-STR01-005-J02 (proposed), TC-STR01-005-P02 (proposed) | Proposed |
| STR01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Large document handling (STR-05); when the caller uses it, a section that crosses a chunk boundary will appear once in the final result. | TC-STR01-005-J03 (proposed), TC-STR01-005-P03 (proposed) | Proposed |
| STR01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Large document handling (STR-05); when the caller uses it, if one chunk fails, the platform will retry that chunk and report the failure without discarding the others. | TC-STR01-005-J04 (proposed), TC-STR01-005-P04 (proposed) | Proposed |
| STR01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Large document handling (STR-05); when the caller uses it, the chunk size and overlap will be settings that can be changed per profile. | TC-STR01-005-J05 (proposed), TC-STR01-005-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-005-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-005-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-005-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-006 - Canonical structured output: server rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Canonical structured output (STR-06); when the caller uses it, the platform will produce the structure in one documented, versioned schema made of document, sections and blocks (STR-06). | TC-STR01-006-J01 (proposed), TC-STR01-006-P01 (proposed) | Proposed |
| STR01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Canonical structured output (STR-06); when the caller uses it, the platform will offer the same content as Markdown or HTML when requested (STR-06). | TC-STR01-006-J02 (proposed), TC-STR01-006-P02 (proposed) | Proposed |
| STR01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Canonical structured output (STR-06); when the caller uses it, a caller will be able to ask for a specific schema version, and an older version will remain available for an agreed period. | TC-STR01-006-J03 (proposed), TC-STR01-006-P03 (proposed) | Proposed |
| STR01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Canonical structured output (STR-06); when the caller uses it, the schema will be published to developers with examples. | TC-STR01-006-J04 (proposed), TC-STR01-006-P04 (proposed) | Proposed |
| STR01-006-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Canonical structured output (STR-06); when the caller uses it, every block will carry its page and position, so that it can be traced to the source. | TC-STR01-006-J05 (proposed), TC-STR01-006-P05 (proposed) | Proposed |
| STR01-006-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-STR01-006-S01 (proposed) | Proposed |
| STR01-006-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-STR01-006-S02 (proposed) | Proposed |
| STR01-006-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-STR01-006-S03 (proposed) | Proposed |
| STR01-006-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-STR01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-006-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-006-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-006-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-STR01-006-C06 | API-CNT-06 | pytest | Proposed |

## US-STR01-007 - Output validation: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Output validation (STR-07); when the caller uses it, the platform will validate the AI output against the published schema before saving it (STR-07). | TC-STR01-007-J01 (proposed), TC-STR01-007-P01 (proposed) | Proposed |
| STR01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Output validation (STR-07); when the caller uses it, the platform will compare the output with the source text to detect invented or lost content before saving (STR-07). | TC-STR01-007-J02 (proposed), TC-STR01-007-P02 (proposed) | Proposed |
| STR01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Output validation (STR-07); when the caller uses it, output that fails the check will not be saved as final and will be retried within an agreed number of attempts. | TC-STR01-007-J03 (proposed), TC-STR01-007-P03 (proposed) | Proposed |
| STR01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Output validation (STR-07); when the caller uses it, when retries are used up, the document will be marked for human review, with the reason shown. | TC-STR01-007-J04 (proposed), TC-STR01-007-P04 (proposed) | Proposed |
| STR01-007-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Output validation (STR-07); when the caller uses it, the platform will keep a record of each check made and its result. | TC-STR01-007-J05 (proposed), TC-STR01-007-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-007-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-007-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-007-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-008 - Confidence & ambiguity flags: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the platform will give every node of the structure a confidence score (STR-08). | TC-STR01-008-J01 (proposed), TC-STR01-008-P01 (proposed) | Proposed |
| STR01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the platform will flag unclear or ambiguous structure for human review (STR-08). | TC-STR01-008-J02 (proposed), TC-STR01-008-P02 (proposed) | Proposed |
| STR01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, each flag will state what is unclear and the page and position concerned. | TC-STR01-008-J03 (proposed), TC-STR01-008-P03 (proposed) | Proposed |
| STR01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Confidence & ambiguity flags (STR-08); when the caller uses it, the score that triggers a flag will be a setting per tenant and per profile. | TC-STR01-008-J04 (proposed), TC-STR01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-008-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-008-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-008-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-009 - Re-generation: server rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-generation (STR-09); when the caller uses it, the platform will re-run structuring for a whole document, a page range or a single section (STR-09). | TC-STR01-009-J01 (proposed), TC-STR01-009-P01 (proposed) | Proposed |
| STR01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-generation (STR-09); when the caller uses it, the caller will be able to choose a different profile or model for the re-run (STR-09). | TC-STR01-009-J02 (proposed), TC-STR01-009-P02 (proposed) | Proposed |
| STR01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-generation (STR-09); when the caller uses it, a re-run will not change parts of the document outside the chosen range. | TC-STR01-009-J03 (proposed), TC-STR01-009-P03 (proposed) | Proposed |
| STR01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-generation (STR-09); when the caller uses it, the earlier result will be kept as a version so that it can be compared or restored. | TC-STR01-009-J04 (proposed), TC-STR01-009-P04 (proposed) | Proposed |
| STR01-009-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Re-generation (STR-09); when the caller uses it, the platform will record who asked for the re-run, the range and the model used. | TC-STR01-009-J05 (proposed), TC-STR01-009-P05 (proposed) | Proposed |
| STR01-009-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-STR01-009-S01 (proposed) | Proposed |
| STR01-009-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-STR01-009-S02 (proposed) | Proposed |
| STR01-009-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-STR01-009-S03 (proposed) | Proposed |
| STR01-009-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-STR01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-009-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-009-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-009-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-STR01-009-C07 | API-CNT-07 | pytest | Proposed |

## US-STR01-010 - Document templates / type profiles: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Document templates / type profiles (STR-10); when the caller uses it, a tenant will be able to define profiles for known document types such as policy, contract, tender and bye-law (STR-10). | TC-STR01-010-J01 (proposed), TC-STR01-010-P01 (proposed) | Proposed |
| STR01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Document templates / type profiles (STR-10); when the caller uses it, the platform will use the chosen profile to improve structuring accuracy for documents of that type (STR-10). | TC-STR01-010-J02 (proposed), TC-STR01-010-P02 (proposed) | Proposed |
| STR01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document templates / type profiles (STR-10); when the caller uses it, a profile will be owned by one tenant and will not be visible to another. | TC-STR01-010-J03 (proposed), TC-STR01-010-P03 (proposed) | Proposed |
| STR01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document templates / type profiles (STR-10); when the caller uses it, profiles will be versioned, and each structured result will record the profile version used. | TC-STR01-010-J04 (proposed), TC-STR01-010-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-010-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-010-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-010-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-011 - Learning from corrections: platform rules

Type BE | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Learning from corrections (STR-11); when the caller uses it, the platform will use reviewer corrections to improve future structuring for the same tenant or document type (STR-11). | TC-STR01-011-J01 (proposed), TC-STR01-011-P01 (proposed) | Proposed |
| STR01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Learning from corrections (STR-11); when the caller uses it, learning from corrections will stay within the tenant that made them and will never be used for another tenant. | TC-STR01-011-J02 (proposed), TC-STR01-011-P02 (proposed) | Proposed |
| STR01-011-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Learning from corrections (STR-11); when the caller uses it, a tenant will be able to switch learning off and to remove what has been learned. | TC-STR01-011-J03 (proposed), TC-STR01-011-P03 (proposed) | Proposed |
| STR01-011-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Learning from corrections (STR-11); when the caller uses it, the platform will show which learned corrections influenced a result. | TC-STR01-011-J04 (proposed), TC-STR01-011-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-STR01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-STR01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-STR01-011-N04 | negative or error | The check finds a problem, so the platform corrects the structure once more before storing it. | Proposed |
| TC-STR01-011-N05 | negative or error | Many items are flagged as uncertain, so the document is sent to review. | Proposed |
| TC-STR01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-STR01-011-W01 | workflow | Journey W9: the steps of the workflow that touch this story (W9 server-side steps) | Proposed |

## US-STR01-012 - Check access, input limits and audit of ai document structuring end to end

Type INT | workflow W9 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| STR01-012-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-STR01-012-S01 (proposed) | Proposed |
| STR01-012-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-STR01-012-S02 (proposed) | Proposed |
| STR01-012-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-STR01-012-S03 (proposed) | Proposed |
| STR01-012-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-STR01-012-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-STR01-012-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-STR01-012-W01 | workflow | Journey W9: the steps of the workflow that touch this story (end-to-end run of W9) | Proposed |

