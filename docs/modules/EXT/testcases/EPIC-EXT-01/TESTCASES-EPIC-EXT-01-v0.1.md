# Test cases - EPIC-EXT-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 10 |
| Acceptance criteria | 49 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 49 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 153 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-EXT01-001 - Text extraction: server rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Text extraction (EXT-01); when the caller uses it, the platform will extract all text from a native PDF (EXT-01). | TC-EXT01-001-J01 (proposed), TC-EXT01-001-P01 (proposed) | Proposed |
| EXT01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Text extraction (EXT-01); when the caller uses it, the platform will record, for each piece of text, its page number and its position as a bounding box (EXT-01). | TC-EXT01-001-J02 (proposed), TC-EXT01-001-P02 (proposed) | Proposed |
| EXT01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Text extraction (EXT-01); when the caller uses it, the platform will return the text in reading order (EXT-01). | TC-EXT01-001-J03 (proposed), TC-EXT01-001-P03 (proposed) | Proposed |
| EXT01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Text extraction (EXT-01); when the caller uses it, the position will be given in a stated unit and origin, so that any viewer can place a highlight exactly. | TC-EXT01-001-J04 (proposed), TC-EXT01-001-P04 (proposed) | Proposed |
| EXT01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Text extraction (EXT-01); when the caller uses it, the extraction will be replaceable by another engine without changes to the form of the answer. | TC-EXT01-001-J05 (proposed), TC-EXT01-001-P05 (proposed) | Proposed |
| EXT01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-EXT01-001-S01 (proposed) | Proposed |
| EXT01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-EXT01-001-S02 (proposed) | Proposed |
| EXT01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-EXT01-001-S03 (proposed) | Proposed |
| EXT01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-EXT01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-001-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-001-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-001-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-EXT01-001-C01 | API-CNT-01 | pytest | Proposed |

## US-EXT01-002 - Layout analysis: server rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Layout analysis (EXT-02); when the caller uses it, the platform will identify blocks of type title, heading, paragraph, list, header, footer, footnote and caption (EXT-02). | TC-EXT01-002-J01 (proposed), TC-EXT01-002-P01 (proposed) | Proposed |
| EXT01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Layout analysis (EXT-02); when the caller uses it, the platform will identify multi-column regions and read them in the correct order (EXT-02). | TC-EXT01-002-J02 (proposed), TC-EXT01-002-P02 (proposed) | Proposed |
| EXT01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Layout analysis (EXT-02); when the caller uses it, each block will carry its type, its page and its position. | TC-EXT01-002-J03 (proposed), TC-EXT01-002-P03 (proposed) | Proposed |
| EXT01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Layout analysis (EXT-02); when the caller uses it, the platform will give a confidence value for each block type, so that doubtful blocks can be sent for human review. | TC-EXT01-002-J04 (proposed), TC-EXT01-002-P04 (proposed) | Proposed |
| EXT01-002-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-EXT01-002-S01 (proposed) | Proposed |
| EXT01-002-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-EXT01-002-S02 (proposed) | Proposed |
| EXT01-002-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-EXT01-002-S03 (proposed) | Proposed |
| EXT01-002-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-EXT01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-002-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-002-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-002-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-EXT01-002-C02 | API-CNT-02 | pytest | Proposed |

## US-EXT01-003 - Font & style signals: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Font & style signals (EXT-03); when the caller uses it, the platform will capture the font size, weight and style of each piece of text (EXT-03). | TC-EXT01-003-J01 (proposed), TC-EXT01-003-P01 (proposed) | Proposed |
| EXT01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Font & style signals (EXT-03); when the caller uses it, the captured font signals will be made available as cues for heading detection (EXT-03). | TC-EXT01-003-J02 (proposed), TC-EXT01-003-P02 (proposed) | Proposed |
| EXT01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Font & style signals (EXT-03); when the caller uses it, the platform will also record the typeface name and the text colour. | TC-EXT01-003-J03 (proposed), TC-EXT01-003-P03 (proposed) | Proposed |
| EXT01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Font & style signals (EXT-03); when the caller uses it, the font signals will be returned with the text, so that no second reading of the file is needed. | TC-EXT01-003-J04 (proposed), TC-EXT01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-003-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-003-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-003-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-004 - Header/footer & noise removal: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Header/footer & noise removal (EXT-04); when the caller uses it, the platform will detect repeating headers, footers, page numbers and watermarks (EXT-04). | TC-EXT01-004-J01 (proposed), TC-EXT01-004-P01 (proposed) | Proposed |
| EXT01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Header/footer & noise removal (EXT-04); when the caller uses it, the platform will remove these items from the body content (EXT-04). | TC-EXT01-004-J02 (proposed), TC-EXT01-004-P02 (proposed) | Proposed |
| EXT01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Header/footer & noise removal (EXT-04); when the caller uses it, the removed items will be kept in a separate list with their page and position, and not discarded. | TC-EXT01-004-J03 (proposed), TC-EXT01-004-P03 (proposed) | Proposed |
| EXT01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Header/footer & noise removal (EXT-04); when the caller uses it, a caller will be able to switch the removal off for a document. | TC-EXT01-004-J04 (proposed), TC-EXT01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-004-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-004-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-004-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-005 - Native outline / bookmark extraction: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Native outline / bookmark extraction (EXT-05); when the caller uses it, the platform will read the bookmarks of a PDF where they exist (EXT-05). | TC-EXT01-005-J01 (proposed), TC-EXT01-005-P01 (proposed) | Proposed |
| EXT01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Native outline / bookmark extraction (EXT-05); when the caller uses it, the platform will read the tagged structure of a PDF where it exists (EXT-05). | TC-EXT01-005-J02 (proposed), TC-EXT01-005-P02 (proposed) | Proposed |
| EXT01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Native outline / bookmark extraction (EXT-05); when the caller uses it, the platform will report clearly when a document has no bookmarks or tags, so the next step knows to detect the structure instead. | TC-EXT01-005-J03 (proposed), TC-EXT01-005-P03 (proposed) | Proposed |
| EXT01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Native outline / bookmark extraction (EXT-05); when the caller uses it, each bookmark returned will carry its title, level and target page. | TC-EXT01-005-J04 (proposed), TC-EXT01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-005-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-005-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-005-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-006 - Hyperlink & cross-reference extraction: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Hyperlink & cross-reference extraction (EXT-06); when the caller uses it, the platform will extract hyperlinks from a PDF, with their target (EXT-06). | TC-EXT01-006-J01 (proposed), TC-EXT01-006-P01 (proposed) | Proposed |
| EXT01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Hyperlink & cross-reference extraction (EXT-06); when the caller uses it, the platform will extract internal references and footnote anchors, and join each anchor to its note (EXT-06). | TC-EXT01-006-J02 (proposed), TC-EXT01-006-P02 (proposed) | Proposed |
| EXT01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Hyperlink & cross-reference extraction (EXT-06); when the caller uses it, the platform will list links to outside addresses without opening them. | TC-EXT01-006-J03 (proposed), TC-EXT01-006-P03 (proposed) | Proposed |
| EXT01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Hyperlink & cross-reference extraction (EXT-06); when the caller uses it, each link or reference will carry the page and position of the text it is attached to. | TC-EXT01-006-J04 (proposed), TC-EXT01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-006-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-006-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-006-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-007 - Metadata extraction: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Metadata extraction (EXT-07); when the caller uses it, the platform will extract the author, dates, producer, language and page size of a PDF (EXT-07). | TC-EXT01-007-J01 (proposed), TC-EXT01-007-P01 (proposed) | Proposed |
| EXT01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Metadata extraction (EXT-07); when the caller uses it, the extracted properties will be stored in the metadata catalogue of the document. | TC-EXT01-007-J02 (proposed), TC-EXT01-007-P02 (proposed) | Proposed |
| EXT01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Metadata extraction (EXT-07); when the caller uses it, the platform will show a property as 'not available' when the file does not carry it, and not guess it. | TC-EXT01-007-J03 (proposed), TC-EXT01-007-P03 (proposed) | Proposed |
| EXT01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Metadata extraction (EXT-07); when the caller uses it, the properties will be kept separately from any custom metadata the caller supplied at upload. | TC-EXT01-007-J04 (proposed), TC-EXT01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-007-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-007-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-007-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-008 - Multi-language & right-to-left text: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language & right-to-left text (EXT-08); when the caller uses it, the platform will extract text correctly for Indic, CJK and Arabic scripts, and other scripts (EXT-08). | TC-EXT01-008-J01 (proposed), TC-EXT01-008-P01 (proposed) | Proposed |
| EXT01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language & right-to-left text (EXT-08); when the caller uses it, the platform will handle right-to-left text in its correct reading order (EXT-08). | TC-EXT01-008-J02 (proposed), TC-EXT01-008-P02 (proposed) | Proposed |
| EXT01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language & right-to-left text (EXT-08); when the caller uses it, the platform will report the language detected for each block of text. | TC-EXT01-008-J03 (proposed), TC-EXT01-008-P03 (proposed) | Proposed |
| EXT01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language & right-to-left text (EXT-08); when the caller uses it, a document that mixes scripts will be extracted block by block, each in its own language. | TC-EXT01-008-J04 (proposed), TC-EXT01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-008-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-008-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-008-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-009 - Mathematical & special content: platform rules

Type BE | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Mathematical & special content (EXT-09); when the caller uses it, the platform will extract formulae, symbols and special characters faithfully (EXT-09). | TC-EXT01-009-J01 (proposed), TC-EXT01-009-P01 (proposed) | Proposed |
| EXT01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Mathematical & special content (EXT-09); when the caller uses it, the platform will give formulae in a form that keeps their structure, such as powers and fractions. | TC-EXT01-009-J02 (proposed), TC-EXT01-009-P02 (proposed) | Proposed |
| EXT01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Mathematical & special content (EXT-09); when the caller uses it, a formula that cannot be read with confidence will be marked for human review and not guessed. | TC-EXT01-009-J03 (proposed), TC-EXT01-009-P03 (proposed) | Proposed |
| EXT01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Mathematical & special content (EXT-09); when the caller uses it, the platform will keep the page and position of every formula, as for ordinary text. | TC-EXT01-009-J04 (proposed), TC-EXT01-009-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-EXT01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-EXT01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-EXT01-009-N04 | negative or error | A page cannot be read at all, so it is reported with a reason and the other pages carry on. | Proposed |
| TC-EXT01-009-N05 | negative or error | The caller forces recognition on chosen pages, or switches routing off for the document. | Proposed |
| TC-EXT01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-EXT01-009-W01 | workflow | Journey W7: the steps of the workflow that touch this story (W7 server-side steps) | Proposed |

## US-EXT01-010 - Check access, input limits and audit of text and layout extraction from native pdfs end to end

Type INT | workflow W7 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| EXT01-010-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-EXT01-010-S01 (proposed) | Proposed |
| EXT01-010-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-EXT01-010-S02 (proposed) | Proposed |
| EXT01-010-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-EXT01-010-S03 (proposed) | Proposed |
| EXT01-010-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-EXT01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-EXT01-010-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-EXT01-010-W01 | workflow | Journey W7: the steps of the workflow that touch this story (end-to-end run of W7) | Proposed |

