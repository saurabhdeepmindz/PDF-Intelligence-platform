# Test cases - EPIC-OCR-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 10 |
| Acceptance criteria | 59 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 59 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 155 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-OCR01-001 - Engines and Storage screen

Type FE | workflow none (no IA workflow of its own) | screens PADM-22

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-001-A01 | Given Platform administrator (Full) is on the Engines and Storage screen, when they use: Tabs engines / storage; then switch tab. | TC-OCR01-001-J01 (proposed), TC-OCR01-001-E01 (proposed) | Proposed |
| OCR01-001-A02 | Given Platform administrator (Full) is on the Engines and Storage screen, when they use: Edit (engine); then drawer: allowance, tenants that allow it, make default; validation that the default is allowed. | TC-OCR01-001-J02 (proposed), TC-OCR01-001-E02 (proposed) | Proposed |
| OCR01-001-A03 | Given Platform administrator (Full) is on the Engines and Storage screen, when they use: Row menu > Make the default; then sets default engine or warns. | TC-OCR01-001-J03 (proposed), TC-OCR01-001-E03 (proposed) | Proposed |
| OCR01-001-A04 | Given Platform administrator (Full) is on the Engines and Storage screen, when they use: Add an engine / Add a back end; then drawer with name (duplicate check), kind; toast. | TC-OCR01-001-J04 (proposed), TC-OCR01-001-E04 (proposed) | Proposed |
| OCR01-001-A05 | Given Platform administrator (Full) is on the Engines and Storage screen, when they use: Test connection; then short wait then a success or failure toast and status change. | TC-OCR01-001-J05 (proposed), TC-OCR01-001-E05 (proposed) | Proposed |
| OCR01-001-A06 | Given the Engines and Storage screen is open for an allowed role; then allowed (Column): Which tenants may use each engine. | TC-OCR01-001-J06 (proposed), TC-OCR01-001-E06 (proposed) | Proposed |
| OCR01-001-A07 | Given the Engines and Storage screen is open for an allowed role; then storage back ends (Tab): Where files are kept: local disk, S3-compatible storage or a network folder. | TC-OCR01-001-J07 (proposed), TC-OCR01-001-E07 (proposed) | Proposed |
| OCR01-001-A08 | Given the Engines and Storage screen is open for an allowed role; then connection check (Column): Checked at start-up and on request. | TC-OCR01-001-J08 (proposed), TC-OCR01-001-E08 (proposed) | Proposed |
| OCR01-001-A09 | Given the Engines and Storage screen is open for an allowed role; then clouds (Note): The clouds and engines to support are still to be agreed. | TC-OCR01-001-J09 (proposed), TC-OCR01-001-E09 (proposed) | Proposed |
| OCR01-001-A10 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-OCR01-001-S01 (proposed) | Proposed |
| OCR01-001-A11 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-OCR01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-001-N01 | negative or error | Test connection - Short wait then a success or failure toast and status change | Proposed |
| TC-OCR01-001-N02 | negative or error | State drawn: Connection failed | Proposed |
| TC-OCR01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-OCR01-001-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OCR01-001-C01 | API-ENG-01 | Playwright | Proposed |
| TC-OCR01-001-C02 | API-ENG-02 | Playwright | Proposed |
| TC-OCR01-001-C03 | API-ENG-03 | Playwright | Proposed |

## US-OCR01-002 - OCR for scanned pages: server rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use OCR for scanned pages (OCR-01); when the caller uses it, the platform will convert every image-only page into text, with the position of each word on the page (OCR-01). | TC-OCR01-002-J01 (proposed), TC-OCR01-002-P01 (proposed) | Proposed |
| OCR01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use OCR for scanned pages (OCR-01); when the caller uses it, the platform will attach a confidence score to each recognised word (OCR-01). | TC-OCR01-002-J02 (proposed), TC-OCR01-002-P02 (proposed) | Proposed |
| OCR01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use OCR for scanned pages (OCR-01); when the caller uses it, the recognised text will be stored against the page number of the original document so that it can be traced back to the page. | TC-OCR01-002-J03 (proposed), TC-OCR01-002-P03 (proposed) | Proposed |
| OCR01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use OCR for scanned pages (OCR-01); when the caller uses it, a page that cannot be read at all will be reported with a clear reason and will not stop the other pages of the document. | TC-OCR01-002-J04 (proposed), TC-OCR01-002-P04 (proposed) | Proposed |
| OCR01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use OCR for scanned pages (OCR-01); when the caller uses it, the platform will record which engine and which settings produced the text for each page. | TC-OCR01-002-J05 (proposed), TC-OCR01-002-P05 (proposed) | Proposed |
| OCR01-002-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OCR01-002-S01 (proposed) | Proposed |
| OCR01-002-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OCR01-002-S02 (proposed) | Proposed |
| OCR01-002-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OCR01-002-S03 (proposed) | Proposed |
| OCR01-002-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OCR01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-002-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OCR01-002-C08 | API-CNT-08 | pytest | Proposed |

## US-OCR01-003 - Automatic OCR routing: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Automatic OCR routing (OCR-02); when the caller uses it, the platform will decide for each page whether it already holds usable text or is only an image (OCR-02). | TC-OCR01-003-J01 (proposed), TC-OCR01-003-P01 (proposed) | Proposed |
| OCR01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Automatic OCR routing (OCR-02); when the caller uses it, the platform will apply text recognition only to the pages that need it, in documents that mix both kinds (OCR-02). | TC-OCR01-003-J02 (proposed), TC-OCR01-003-P02 (proposed) | Proposed |
| OCR01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Automatic OCR routing (OCR-02); when the caller uses it, the platform will record, for every page, whether its text came from the file itself or from text recognition. | TC-OCR01-003-J03 (proposed), TC-OCR01-003-P03 (proposed) | Proposed |
| OCR01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Automatic OCR routing (OCR-02); when the caller uses it, a caller will be able to force text recognition on chosen pages, or switch routing off, for a request. | TC-OCR01-003-J04 (proposed), TC-OCR01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-003-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-004 - Image pre-processing: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Image pre-processing (OCR-03); when the caller uses it, the platform will straighten tilted pages, remove speckle noise and rotate pages to the upright position before reading (OCR-03). | TC-OCR01-004-J01 (proposed), TC-OCR01-004-P01 (proposed) | Proposed |
| OCR01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Image pre-processing (OCR-03); when the caller uses it, the platform will convert pages to black and white and correct contrast before reading (OCR-03). | TC-OCR01-004-J02 (proposed), TC-OCR01-004-P02 (proposed) | Proposed |
| OCR01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Image pre-processing (OCR-03); when the caller uses it, each clean-up step will be switchable on or off through a profile, so that a tenant can match it to its own scans. | TC-OCR01-004-J03 (proposed), TC-OCR01-004-P03 (proposed) | Proposed |
| OCR01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Image pre-processing (OCR-03); when the caller uses it, the original page image will never be changed; clean-up will work on a copy. | TC-OCR01-004-J04 (proposed), TC-OCR01-004-P04 (proposed) | Proposed |
| OCR01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Image pre-processing (OCR-03); when the caller uses it, the platform will record which clean-up steps were applied to each page. | TC-OCR01-004-J05 (proposed), TC-OCR01-004-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-004-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-005 - Multi-language OCR: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language OCR (OCR-04); when the caller uses it, the platform will support configurable language packs for text recognition, including Indian languages (OCR-04). | TC-OCR01-005-J01 (proposed), TC-OCR01-005-P01 (proposed) | Proposed |
| OCR01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language OCR (OCR-04); when the caller uses it, a tenant will be able to choose the languages for its documents, and a caller will be able to override the choice for one request. | TC-OCR01-005-J02 (proposed), TC-OCR01-005-P02 (proposed) | Proposed |
| OCR01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language OCR (OCR-04); when the caller uses it, the platform will report the language detected for each recognised block of text. | TC-OCR01-005-J03 (proposed), TC-OCR01-005-P03 (proposed) | Proposed |
| OCR01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-language OCR (OCR-04); when the caller uses it, a request that names a language with no active pack will be refused with a reason that lists the languages available. | TC-OCR01-005-J04 (proposed), TC-OCR01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-005-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-006 - Searchable PDF output: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Searchable PDF output (OCR-05); when the caller uses it, the platform will produce a searchable PDF in which an invisible text layer sits over the original page image (OCR-05). | TC-OCR01-006-J01 (proposed), TC-OCR01-006-P01 (proposed) | Proposed |
| OCR01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Searchable PDF output (OCR-05); when the caller uses it, the visible appearance of every page in the searchable PDF will be identical to the original. | TC-OCR01-006-J02 (proposed), TC-OCR01-006-P02 (proposed) | Proposed |
| OCR01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Searchable PDF output (OCR-05); when the caller uses it, the searchable PDF will be stored as a new version linked to the original, and the original will be kept. | TC-OCR01-006-J03 (proposed), TC-OCR01-006-P03 (proposed) | Proposed |
| OCR01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Searchable PDF output (OCR-05); when the caller uses it, the platform will place each word of the text layer at the position recorded during reading. | TC-OCR01-006-J04 (proposed), TC-OCR01-006-P04 (proposed) | Proposed |
| OCR01-006-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Searchable PDF output (OCR-05); when the caller uses it, a page that could not be read will be left as an image and listed in the result. | TC-OCR01-006-J05 (proposed), TC-OCR01-006-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-006-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-007 - Handwriting recognition: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Handwriting recognition (OCR-06); when the caller uses it, the platform will read handwritten text on a page and return it with positions and confidence scores (OCR-06). | TC-OCR01-007-J01 (proposed), TC-OCR01-007-P01 (proposed) | Proposed |
| OCR01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Handwriting recognition (OCR-06); when the caller uses it, the platform will detect whether a signature is present on a page and where it sits (OCR-06). | TC-OCR01-007-J02 (proposed), TC-OCR01-007-P02 (proposed) | Proposed |
| OCR01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Handwriting recognition (OCR-06); when the caller uses it, handwritten text will be marked as handwritten in the result, so that users can tell it apart from printed text. | TC-OCR01-007-J03 (proposed), TC-OCR01-007-P03 (proposed) | Proposed |
| OCR01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Handwriting recognition (OCR-06); when the caller uses it, the platform will not state who a signature belongs to; presence only will be reported. | TC-OCR01-007-J04 (proposed), TC-OCR01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-007-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-008 - Pluggable OCR engines: server rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-OCR01-008-S01 (proposed) | Proposed |
| OCR01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-OCR01-008-S02 (proposed) | Proposed |
| OCR01-008-A03 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-OCR01-008-S03 (proposed) | Proposed |
| OCR01-008-A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-OCR01-008-S04 (proposed) | Proposed |
| OCR01-008-A05 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-OCR01-008-S05 (proposed) | Proposed |
| OCR01-008-A06 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-OCR01-008-S06 (proposed) | Proposed |
| OCR01-008-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable OCR engines (OCR-07); when the caller uses it, a cloud engine will be used only when the tenant has allowed it, and an offline engine will remain available. | TC-OCR01-008-J01 (proposed), TC-OCR01-008-P01 (proposed) | Proposed |
| OCR01-008-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Pluggable OCR engines (OCR-07); when the caller uses it, the platform will record which engine read each page, for audit. | TC-OCR01-008-J02 (proposed), TC-OCR01-008-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-008-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OCR01-008-C01 | API-ENG-01 | pytest | Proposed |
| TC-OCR01-008-C02 | API-ENG-02 | pytest | Proposed |
| TC-OCR01-008-C03 | API-ENG-03 | pytest | Proposed |

## US-OCR01-009 - Low-confidence flagging: platform rules

Type BE | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Low-confidence flagging (OCR-08); when the caller uses it, the platform will flag any page or region whose confidence is below a threshold (OCR-08). | TC-OCR01-009-J01 (proposed), TC-OCR01-009-P01 (proposed) | Proposed |
| OCR01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Low-confidence flagging (OCR-08); when the caller uses it, the flagged pages and regions will be made available for human review (OCR-08). | TC-OCR01-009-J02 (proposed), TC-OCR01-009-P02 (proposed) | Proposed |
| OCR01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Low-confidence flagging (OCR-08); when the caller uses it, the threshold will be a value set per tenant, and a profile will be able to override it. | TC-OCR01-009-J03 (proposed), TC-OCR01-009-P03 (proposed) | Proposed |
| OCR01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Low-confidence flagging (OCR-08); when the caller uses it, each flag will state the page, the region, the score and the reason for flagging. | TC-OCR01-009-J04 (proposed), TC-OCR01-009-P04 (proposed) | Proposed |
| OCR01-009-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Low-confidence flagging (OCR-08); when the caller uses it, when a reviewer corrects a flagged region, the platform will record who changed it and when. | TC-OCR01-009-J05 (proposed), TC-OCR01-009-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OCR01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OCR01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OCR01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OCR01-009-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

## US-OCR01-010 - Check access, input limits and audit of ocr processing and the engines and storage settings end to end

Type INT | workflow none (no IA workflow of its own) | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OCR01-010-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OCR01-010-S01 (proposed) | Proposed |
| OCR01-010-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OCR01-010-S02 (proposed) | Proposed |
| OCR01-010-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OCR01-010-S03 (proposed) | Proposed |
| OCR01-010-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OCR01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OCR01-010-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-OCR01-010-W01 | workflow | Journey none (no IA workflow of its own): the steps of the workflow that touch this story (none) | Proposed |

