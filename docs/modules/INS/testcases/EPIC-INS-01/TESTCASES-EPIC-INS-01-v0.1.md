# Test cases - EPIC-INS-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 11 |
| Acceptance criteria | 60 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 60 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 180 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-INS01-001 - Document classification: server rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Document classification (AI-01); when the caller uses it, the platform will classify documents into types and categories defined by the tenant (AI-01). | TC-INS01-001-J01 (proposed), TC-INS01-001-P01 (proposed) | Proposed |
| INS01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Document classification (AI-01); when the caller uses it, the platform will return the chosen type with a confidence score. | TC-INS01-001-J02 (proposed), TC-INS01-001-P02 (proposed) | Proposed |
| INS01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document classification (AI-01); when the caller uses it, a document that fits no defined type, or scores below a set limit, will be marked as unclassified and flagged for human review. | TC-INS01-001-J03 (proposed), TC-INS01-001-P03 (proposed) | Proposed |
| INS01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document classification (AI-01); when the caller uses it, type definitions will belong to one tenant and will not be visible to another. | TC-INS01-001-J04 (proposed), TC-INS01-001-P04 (proposed) | Proposed |
| INS01-001-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-INS01-001-S01 (proposed) | Proposed |
| INS01-001-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-INS01-001-S02 (proposed) | Proposed |
| INS01-001-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-INS01-001-S03 (proposed) | Proposed |
| INS01-001-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-INS01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-001-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-001-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-001-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-INS01-001-C09 | API-CNT-09 | pytest | Proposed |
| TC-INS01-001-C10 | API-CNT-10 | pytest | Proposed |

## US-INS01-002 - Summarisation: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Summarisation (AI-02); when the caller uses it, the platform will produce summaries of a whole document, a section or a page (AI-02). | TC-INS01-002-J01 (proposed), TC-INS01-002-P01 (proposed) | Proposed |
| INS01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Summarisation (AI-02); when the caller uses it, the caller will be able to set the length and the audience of the summary (AI-02). | TC-INS01-002-J02 (proposed), TC-INS01-002-P02 (proposed) | Proposed |
| INS01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Summarisation (AI-02); when the caller uses it, each summary will point back to the pages and sections it was drawn from. | TC-INS01-002-J03 (proposed), TC-INS01-002-P03 (proposed) | Proposed |
| INS01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Summarisation (AI-02); when the caller uses it, a summary will be marked as produced by AI, with the model and the date, and saved only when the caller asks. | TC-INS01-002-J04 (proposed), TC-INS01-002-P04 (proposed) | Proposed |
| INS01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Summarisation (AI-02); when the caller uses it, the AI service will be reached through the model gateway so that it can be changed without changing the request. | TC-INS01-002-J05 (proposed), TC-INS01-002-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-002-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-002-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-002-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-003 - Entity extraction: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Entity extraction (AI-03); when the caller uses it, the platform will extract people, organisations, dates, amounts, addresses, identifiers and clauses from a document (AI-03). | TC-INS01-003-J01 (proposed), TC-INS01-003-P01 (proposed) | Proposed |
| INS01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Entity extraction (AI-03); when the caller uses it, each entity will be returned with its kind, its text, its page and position, and a confidence score. | TC-INS01-003-J02 (proposed), TC-INS01-003-P02 (proposed) | Proposed |
| INS01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Entity extraction (AI-03); when the caller uses it, the caller will be able to choose which kinds of entity are wanted. | TC-INS01-003-J03 (proposed), TC-INS01-003-P03 (proposed) | Proposed |
| INS01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Entity extraction (AI-03); when the caller uses it, the same entity written in different ways, such as two spellings of a name, will be grouped when the platform is sure they are one. | TC-INS01-003-J04 (proposed), TC-INS01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-003-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-003-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-003-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-004 - Schema-driven data extraction: server rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Schema-driven data extraction (AI-04); when the caller uses it, the platform will accept a target schema from the caller describing the values wanted (AI-04). | TC-INS01-004-J01 (proposed), TC-INS01-004-P01 (proposed) | Proposed |
| INS01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Schema-driven data extraction (AI-04); when the caller uses it, the platform will return the values filled from the document, each with a citation to its source (AI-04). | TC-INS01-004-J02 (proposed), TC-INS01-004-P02 (proposed) | Proposed |
| INS01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Schema-driven data extraction (AI-04); when the caller uses it, a value that is not found will be returned empty with a reason, and will never be invented. | TC-INS01-004-J03 (proposed), TC-INS01-004-P03 (proposed) | Proposed |
| INS01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Schema-driven data extraction (AI-04); when the caller uses it, each value will carry a confidence score, and low scores will be flagged for human review. | TC-INS01-004-J04 (proposed), TC-INS01-004-P04 (proposed) | Proposed |
| INS01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Schema-driven data extraction (AI-04); when the caller uses it, the returned values will be checked against the supplied schema before they are sent back. | TC-INS01-004-J05 (proposed), TC-INS01-004-P05 (proposed) | Proposed |
| INS01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-INS01-004-S01 (proposed) | Proposed |
| INS01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-INS01-004-S02 (proposed) | Proposed |
| INS01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-INS01-004-S03 (proposed) | Proposed |
| INS01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-INS01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-004-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-004-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-004-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-INS01-004-C11 | API-CNT-11 | pytest | Proposed |

## US-INS01-005 - Question answering over a document: server rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses it, the platform will answer questions asked in natural language about a document (AI-05). | TC-INS01-005-J01 (proposed), TC-INS01-005-P01 (proposed) | Proposed |
| INS01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses it, each answer will cite the page and the section it is based on (AI-05). | TC-INS01-005-J02 (proposed), TC-INS01-005-P02 (proposed) | Proposed |
| INS01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses it, the platform will answer only from the content of the document and will say so plainly when the answer is not there. | TC-INS01-005-J03 (proposed), TC-INS01-005-P03 (proposed) | Proposed |
| INS01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses it, the platform will be able to answer in the language of the question where the model supports it. | TC-INS01-005-J04 (proposed), TC-INS01-005-P04 (proposed) | Proposed |
| INS01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Question answering over a document (AI-05); when the caller uses it, each question and answer will be recorded for audit with the user and the model used. | TC-INS01-005-J05 (proposed), TC-INS01-005-P05 (proposed) | Proposed |
| INS01-005-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-INS01-005-S01 (proposed) | Proposed |
| INS01-005-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-INS01-005-S02 (proposed) | Proposed |
| INS01-005-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-INS01-005-S03 (proposed) | Proposed |
| INS01-005-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-INS01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-005-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-005-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-005-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-INS01-005-C12 | API-CNT-12 | pytest | Proposed |

## US-INS01-006 - Translation: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Translation (AI-06); when the caller uses it, the platform will translate a document or a section into a chosen language (AI-06). | TC-INS01-006-J01 (proposed), TC-INS01-006-P01 (proposed) | Proposed |
| INS01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Translation (AI-06); when the caller uses it, the translation will keep the structure, numbering and order of the original (AI-06). | TC-INS01-006-J02 (proposed), TC-INS01-006-P02 (proposed) | Proposed |
| INS01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Translation (AI-06); when the caller uses it, a translation will be marked as machine-produced and will be linked to the original it was made from. | TC-INS01-006-J03 (proposed), TC-INS01-006-P03 (proposed) | Proposed |
| INS01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Translation (AI-06); when the caller uses it, the caller will be able to send a translation for human review before it is released. | TC-INS01-006-J04 (proposed), TC-INS01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-006-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-006-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-006-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-007 - Key points, obligations & risks: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Key points, obligations & risks (AI-07); when the caller uses it, the platform will identify obligations, deadlines, risks and action items in a document (AI-07). | TC-INS01-007-J01 (proposed), TC-INS01-007-P01 (proposed) | Proposed |
| INS01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Key points, obligations & risks (AI-07); when the caller uses it, each item will link to the page and clause it comes from. | TC-INS01-007-J02 (proposed), TC-INS01-007-P02 (proposed) | Proposed |
| INS01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Key points, obligations & risks (AI-07); when the caller uses it, deadlines found will be returned as dates that other systems can use, together with the text they were read from. | TC-INS01-007-J03 (proposed), TC-INS01-007-P03 (proposed) | Proposed |
| INS01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Key points, obligations & risks (AI-07); when the caller uses it, the result will state that it is a reading of the text and not legal advice. | TC-INS01-007-J04 (proposed), TC-INS01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-007-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-007-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-007-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-008 - Plain-language rewrite: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Plain-language rewrite (AI-08); when the caller uses it, the platform will produce a simplified version of a section, or a version at another reading level, on request (AI-08). | TC-INS01-008-J01 (proposed), TC-INS01-008-P01 (proposed) | Proposed |
| INS01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Plain-language rewrite (AI-08); when the caller uses it, the rewritten text will be labelled as a rewrite and will be linked to the original section. | TC-INS01-008-J02 (proposed), TC-INS01-008-P02 (proposed) | Proposed |
| INS01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Plain-language rewrite (AI-08); when the caller uses it, the original text will never be changed or replaced by the rewrite. | TC-INS01-008-J03 (proposed), TC-INS01-008-P03 (proposed) | Proposed |
| INS01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Plain-language rewrite (AI-08); when the caller uses it, the caller will be able to set the reading level wanted. | TC-INS01-008-J04 (proposed), TC-INS01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-008-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-008-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-008-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-009 - Feedback analytics: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback analytics (AI-09); when the caller uses it, the platform will summarise and group the feedback received on a document (AI-09). | TC-INS01-009-J01 (proposed), TC-INS01-009-P01 (proposed) | Proposed |
| INS01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback analytics (AI-09); when the caller uses it, the platform will detect the sentiment and the recurring themes in the feedback (AI-09). | TC-INS01-009-J02 (proposed), TC-INS01-009-P02 (proposed) | Proposed |
| INS01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback analytics (AI-09); when the caller uses it, each theme will show how many comments belong to it and a few examples. | TC-INS01-009-J03 (proposed), TC-INS01-009-P03 (proposed) | Proposed |
| INS01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback analytics (AI-09); when the caller uses it, each theme will link back to the comments and the parts of the document they refer to. | TC-INS01-009-J04 (proposed), TC-INS01-009-P04 (proposed) | Proposed |
| INS01-009-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback analytics (AI-09); when the caller uses it, feedback analysis will cover only the comments of the tenant that owns the document. | TC-INS01-009-J05 (proposed), TC-INS01-009-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-009-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-009-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-009-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-010 - Source citations & grounding: platform rules

Type BE | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Source citations & grounding (AI-10); when the caller uses it, every AI answer will link back to the page, section and text it came from (AI-10). | TC-INS01-010-J01 (proposed), TC-INS01-010-P01 (proposed) | Proposed |
| INS01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Source citations & grounding (AI-10); when the caller uses it, the platform will refuse to give an AI statement that cannot be tied to a source, or will mark it as unsupported. | TC-INS01-010-J02 (proposed), TC-INS01-010-P02 (proposed) | Proposed |
| INS01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Source citations & grounding (AI-10); when the caller uses it, a citation will give the page, the section and the position of the quoted text on the page. | TC-INS01-010-J03 (proposed), TC-INS01-010-P03 (proposed) | Proposed |
| INS01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Source citations & grounding (AI-10); when the caller uses it, citations will be kept with the saved result so that they can be checked later. | TC-INS01-010-J04 (proposed), TC-INS01-010-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-INS01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-INS01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-INS01-010-N04 | negative or error | The document does not contain the answer, so the platform says so instead of guessing. | Proposed |
| TC-INS01-010-N05 | negative or error | The preferred AI provider is not available, so another one is used. | Proposed |
| TC-INS01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-INS01-010-W01 | workflow | Journey W10: the steps of the workflow that touch this story (W10 server-side steps) | Proposed |

## US-INS01-011 - Check access, input limits and audit of ai understanding, answers and insights end to end

Type INT | workflow W10 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| INS01-011-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-INS01-011-S01 (proposed) | Proposed |
| INS01-011-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-INS01-011-S02 (proposed) | Proposed |
| INS01-011-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-INS01-011-S03 (proposed) | Proposed |
| INS01-011-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-INS01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-INS01-011-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-INS01-011-W01 | workflow | Journey W10: the steps of the workflow that touch this story (end-to-end run of W10) | Proposed |

