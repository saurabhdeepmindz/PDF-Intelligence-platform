# Test cases - EPIC-PUB-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 9 |
| Acceptance criteria | 51 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 51 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 149 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-PUB01-001 - Publish / unpublish: server rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Publish / unpublish (VIEW-01); when the caller uses it, the platform will publish an approved version of a document, making it visible to end users (VIEW-01). | TC-PUB01-001-J01 (proposed), TC-PUB01-001-P01 (proposed) | Proposed |
| PUB01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Publish / unpublish (VIEW-01); when the caller uses it, the platform will hide an unpublished document from end users (VIEW-01). | TC-PUB01-001-J02 (proposed), TC-PUB01-001-P02 (proposed) | Proposed |
| PUB01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Publish / unpublish (VIEW-01); when the caller uses it, a version that has not completed its approvals will not be publishable. | TC-PUB01-001-J03 (proposed), TC-PUB01-001-P03 (proposed) | Proposed |
| PUB01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Publish / unpublish (VIEW-01); when the caller uses it, the platform will record who published or unpublished a document, and when. | TC-PUB01-001-J04 (proposed), TC-PUB01-001-P04 (proposed) | Proposed |
| PUB01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Publish / unpublish (VIEW-01); when the caller uses it, only one version of a document will be the published version at any time. | TC-PUB01-001-J05 (proposed), TC-PUB01-001-P05 (proposed) | Proposed |
| PUB01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PUB01-001-S01 (proposed) | Proposed |
| PUB01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PUB01-001-S02 (proposed) | Proposed |
| PUB01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PUB01-001-S03 (proposed) | Proposed |
| PUB01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PUB01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-001-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-001-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-001-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PUB01-001-C09 | API-REV-09 | pytest | Proposed |
| TC-PUB01-001-C10 | API-REV-10 | pytest | Proposed |

## US-PUB01-002 - Audience & access rules: server rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Audience & access rules (VIEW-02); when the caller uses it, the platform will let a document be published to all users, or to chosen roles or groups (VIEW-02). | TC-PUB01-002-J01 (proposed), TC-PUB01-002-P01 (proposed) | Proposed |
| PUB01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Audience & access rules (VIEW-02); when the caller uses it, roles and groups will be the names supplied by the consuming application (VIEW-02). | TC-PUB01-002-J02 (proposed), TC-PUB01-002-P02 (proposed) | Proposed |
| PUB01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Audience & access rules (VIEW-02); when the caller uses it, the platform will check the audience every time a document is opened, not only when it is listed. | TC-PUB01-002-J03 (proposed), TC-PUB01-002-P03 (proposed) | Proposed |
| PUB01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Audience & access rules (VIEW-02); when the caller uses it, a change of audience will take effect for new requests at once. | TC-PUB01-002-J04 (proposed), TC-PUB01-002-P04 (proposed) | Proposed |
| PUB01-002-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PUB01-002-S01 (proposed) | Proposed |
| PUB01-002-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PUB01-002-S02 (proposed) | Proposed |
| PUB01-002-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PUB01-002-S03 (proposed) | Proposed |
| PUB01-002-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PUB01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-002-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-002-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-002-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PUB01-002-C11 | API-REV-11 | pytest | Proposed |
| TC-PUB01-002-C12 | API-REV-12 | pytest | Proposed |

## US-PUB01-003 - Structured document viewer component: platform rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured document viewer component (VIEW-03); when the caller uses it, the platform will provide an embeddable viewer that shows a published document's hierarchy with expand and collapse (VIEW-03). | TC-PUB01-003-J01 (proposed), TC-PUB01-003-P01 (proposed) | Proposed |
| PUB01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured document viewer component (VIEW-03); when the caller uses it, the viewer will show the content of the selected section (VIEW-03). | TC-PUB01-003-J02 (proposed), TC-PUB01-003-P02 (proposed) | Proposed |
| PUB01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured document viewer component (VIEW-03); when the caller uses it, the viewer will show only published versions, and only to people in the audience. | TC-PUB01-003-J03 (proposed), TC-PUB01-003-P03 (proposed) | Proposed |
| PUB01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured document viewer component (VIEW-03); when the caller uses it, the viewer will be embeddable in a host application with a small amount of setup and no separate sign-in. | TC-PUB01-003-J04 (proposed), TC-PUB01-003-P04 (proposed) | Proposed |
| PUB01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured document viewer component (VIEW-03); when the caller uses it, the viewer will be delivered in the client-side stream after the API and the SDK. | TC-PUB01-003-J05 (proposed), TC-PUB01-003-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-003-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-003-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-003-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

## US-PUB01-004 - Original PDF viewer component: platform rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Original PDF viewer component (VIEW-04); when the caller uses it, the platform will provide an embeddable viewer for the original PDF with zoom, search and page navigation (VIEW-04). | TC-PUB01-004-J01 (proposed), TC-PUB01-004-P01 (proposed) | Proposed |
| PUB01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Original PDF viewer component (VIEW-04); when the caller uses it, the viewer will let a reader jump from a section to its page and back (VIEW-04). | TC-PUB01-004-J02 (proposed), TC-PUB01-004-P02 (proposed) | Proposed |
| PUB01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Original PDF viewer component (VIEW-04); when the caller uses it, the viewer will respect the download, print and copy controls set for the document. | TC-PUB01-004-J03 (proposed), TC-PUB01-004-P03 (proposed) | Proposed |
| PUB01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Original PDF viewer component (VIEW-04); when the caller uses it, the viewer will be delivered with the client-side components. | TC-PUB01-004-J04 (proposed), TC-PUB01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-004-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-004-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-004-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

## US-PUB01-005 - Theming & white-labelling: platform rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Theming & white-labelling (VIEW-05); when the caller uses it, the platform will let a tenant set colours, fonts and logo of the viewer to match the host application (VIEW-05). | TC-PUB01-005-J01 (proposed), TC-PUB01-005-P01 (proposed) | Proposed |
| PUB01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Theming & white-labelling (VIEW-05); when the caller uses it, the viewer will adapt to phone, tablet and desktop screen sizes (VIEW-05). | TC-PUB01-005-J02 (proposed), TC-PUB01-005-P02 (proposed) | Proposed |
| PUB01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Theming & white-labelling (VIEW-05); when the caller uses it, theme settings will be stored per tenant and may be overridden by the host application on each use. | TC-PUB01-005-J03 (proposed), TC-PUB01-005-P03 (proposed) | Proposed |
| PUB01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Theming & white-labelling (VIEW-05); when the caller uses it, a theme will be checked so that text stays readable against its background. | TC-PUB01-005-J04 (proposed), TC-PUB01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-005-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-005-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-005-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

## US-PUB01-006 - Download & export controls: platform rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Download & export controls (VIEW-06); when the caller uses it, the platform will let download, print and copy be allowed or blocked for each document (VIEW-06). | TC-PUB01-006-J01 (proposed), TC-PUB01-006-P01 (proposed) | Proposed |
| PUB01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Download & export controls (VIEW-06); when the caller uses it, the platform will refuse a download request for a document where download is blocked, even if the button is hidden. | TC-PUB01-006-J02 (proposed), TC-PUB01-006-P02 (proposed) | Proposed |
| PUB01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Download & export controls (VIEW-06); when the caller uses it, the viewer will hide or disable the blocked actions (VIEW-06). | TC-PUB01-006-J03 (proposed), TC-PUB01-006-P03 (proposed) | Proposed |
| PUB01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Download & export controls (VIEW-06); when the caller uses it, each download will be recorded with who, what and when. | TC-PUB01-006-J04 (proposed), TC-PUB01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-006-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-006-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-006-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

## US-PUB01-007 - Accessibility: platform rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Accessibility (VIEW-07); when the caller uses it, the viewer will meet the WCAG accessibility guidelines at an agreed level (VIEW-07). | TC-PUB01-007-J01 (proposed), TC-PUB01-007-P01 (proposed) | Proposed |
| PUB01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Accessibility (VIEW-07); when the caller uses it, the viewer's structure will be readable by screen readers, with sections as headings and levels (VIEW-07). | TC-PUB01-007-J02 (proposed), TC-PUB01-007-P02 (proposed) | Proposed |
| PUB01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Accessibility (VIEW-07); when the caller uses it, every action in the viewer will be reachable with the keyboard alone. | TC-PUB01-007-J03 (proposed), TC-PUB01-007-P03 (proposed) | Proposed |
| PUB01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Accessibility (VIEW-07); when the caller uses it, accessibility will be checked with automatic tests and with a manual test before each release. | TC-PUB01-007-J04 (proposed), TC-PUB01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-007-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-007-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-007-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

## US-PUB01-008 - Scheduled publishing & expiry: server rules

Type BE | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Scheduled publishing & expiry (VIEW-08); when the caller uses it, the platform will publish an approved document at a future date and time chosen by the user (VIEW-08). | TC-PUB01-008-J01 (proposed), TC-PUB01-008-P01 (proposed) | Proposed |
| PUB01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Scheduled publishing & expiry (VIEW-08); when the caller uses it, the platform will make a document unavailable automatically after an expiry date (VIEW-08). | TC-PUB01-008-J02 (proposed), TC-PUB01-008-P02 (proposed) | Proposed |
| PUB01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Scheduled publishing & expiry (VIEW-08); when the caller uses it, a scheduled change will use the time zone set for the tenant. | TC-PUB01-008-J03 (proposed), TC-PUB01-008-P03 (proposed) | Proposed |
| PUB01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Scheduled publishing & expiry (VIEW-08); when the caller uses it, an expired document will stay stored and be available to administrators, not deleted. | TC-PUB01-008-J04 (proposed), TC-PUB01-008-P04 (proposed) | Proposed |
| PUB01-008-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Scheduled publishing & expiry (VIEW-08); when the caller uses it, the platform will let a schedule be changed or cancelled before it runs. | TC-PUB01-008-J05 (proposed), TC-PUB01-008-P05 (proposed) | Proposed |
| PUB01-008-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PUB01-008-S01 (proposed) | Proposed |
| PUB01-008-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PUB01-008-S02 (proposed) | Proposed |
| PUB01-008-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PUB01-008-S03 (proposed) | Proposed |
| PUB01-008-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PUB01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-PUB01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-PUB01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-PUB01-008-N04 | negative or error | The structure is not approved, so publishing is refused. | Proposed |
| TC-PUB01-008-N05 | negative or error | A reader outside the audience tries to open it and is refused. | Proposed |
| TC-PUB01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-PUB01-008-W01 | workflow | Journey W14: the steps of the workflow that touch this story (W14 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-PUB01-008-C13 | API-REV-13 | pytest | Proposed |

## US-PUB01-009 - Check access, input limits and audit of publishing and document viewer (apis) end to end

Type INT | workflow W14 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| PUB01-009-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-PUB01-009-S01 (proposed) | Proposed |
| PUB01-009-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-PUB01-009-S02 (proposed) | Proposed |
| PUB01-009-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-PUB01-009-S03 (proposed) | Proposed |
| PUB01-009-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-PUB01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-PUB01-009-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-PUB01-009-W01 | workflow | Journey W14: the steps of the workflow that touch this story (end-to-end run of W14) | Proposed |

