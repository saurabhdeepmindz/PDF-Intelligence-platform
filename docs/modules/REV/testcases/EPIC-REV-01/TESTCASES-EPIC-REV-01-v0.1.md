# Test cases - EPIC-REV-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 9 |
| Acceptance criteria | 70 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 70 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 174 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-REV01-001 - Hierarchical structure editor: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Hierarchical structure editor (REV-01); when the caller uses it, the platform will give a review screen the section tree of a document, with each section's title, number and page (REV-01). | TC-REV01-001-J01 (proposed), TC-REV01-001-P01 (proposed) | Proposed |
| REV01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Hierarchical structure editor (REV-01); when the caller uses it, the review screen will show the tree beside the original PDF page (REV-01). | TC-REV01-001-J02 (proposed), TC-REV01-001-P02 (proposed) | Proposed |
| REV01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Hierarchical structure editor (REV-01); when the caller uses it, selecting a section in the tree will move the page view to that section. | TC-REV01-001-J03 (proposed), TC-REV01-001-P03 (proposed) | Proposed |
| REV01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Hierarchical structure editor (REV-01); when the caller uses it, only a person with a reviewer right will be able to open a document in the editor. | TC-REV01-001-J04 (proposed), TC-REV01-001-P04 (proposed) | Proposed |
| REV01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Hierarchical structure editor (REV-01); when the caller uses it, the screen will be delivered with the client-side components, after the API and the SDK. | TC-REV01-001-J05 (proposed), TC-REV01-001-P05 (proposed) | Proposed |
| REV01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-001-S01 (proposed) | Proposed |
| REV01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-001-S02 (proposed) | Proposed |
| REV01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-001-S03 (proposed) | Proposed |
| REV01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-001-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-001-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-001-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-001-C02 | API-REV-02 | pytest | Proposed |

## US-REV01-002 - Edit headings & content: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Edit headings & content (REV-02); when the caller uses it, the platform will let a reviewer change the title, number and text of a section (REV-02). | TC-REV01-002-J01 (proposed), TC-REV01-002-P01 (proposed) | Proposed |
| REV01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Edit headings & content (REV-02); when the caller uses it, the platform will keep the original machine output alongside the corrected value. | TC-REV01-002-J02 (proposed), TC-REV01-002-P02 (proposed) | Proposed |
| REV01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Edit headings & content (REV-02); when the caller uses it, a change will be saved as part of a working draft until the document is approved. | TC-REV01-002-J03 (proposed), TC-REV01-002-P03 (proposed) | Proposed |
| REV01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Edit headings & content (REV-02); when the caller uses it, two reviewers editing the same section at once will be warned, and neither will silently overwrite the other. | TC-REV01-002-J04 (proposed), TC-REV01-002-P04 (proposed) | Proposed |
| REV01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Edit headings & content (REV-02); when the caller uses it, the editing screen will be delivered in the client-side stream. | TC-REV01-002-J05 (proposed), TC-REV01-002-P05 (proposed) | Proposed |
| REV01-002-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-002-S01 (proposed) | Proposed |
| REV01-002-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-002-S02 (proposed) | Proposed |
| REV01-002-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-002-S03 (proposed) | Proposed |
| REV01-002-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-002-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-002-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-002-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-002-C03 | API-REV-03 | pytest | Proposed |

## US-REV01-003 - Add, remove, reorder, merge, split nodes: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller uses it, the platform will let a reviewer add, remove, reorder, merge and split sections of the hierarchy (REV-03). | TC-REV01-003-J01 (proposed), TC-REV01-003-P01 (proposed) | Proposed |
| REV01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller uses it, the platform will renumber the affected sections after each change. | TC-REV01-003-J02 (proposed), TC-REV01-003-P02 (proposed) | Proposed |
| REV01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller uses it, the platform will keep each section's link to its source page and position after a merge or a split. | TC-REV01-003-J03 (proposed), TC-REV01-003-P03 (proposed) | Proposed |
| REV01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller uses it, the screen will offer both drag-and-drop and plain action buttons (REV-03). | TC-REV01-003-J04 (proposed), TC-REV01-003-P04 (proposed) | Proposed |
| REV01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Add, remove, reorder, merge, split nodes (REV-03); when the caller uses it, a removed section will be recoverable until the document is approved. | TC-REV01-003-J05 (proposed), TC-REV01-003-P05 (proposed) | Proposed |
| REV01-003-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-003-S01 (proposed) | Proposed |
| REV01-003-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-003-S02 (proposed) | Proposed |
| REV01-003-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-003-S03 (proposed) | Proposed |
| REV01-003-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-003-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-003-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-003-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-003-C04 | API-REV-04 | pytest | Proposed |

## US-REV01-004 - Review queue: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Review queue (REV-04); when the caller uses it, the platform will keep a queue of documents and sections flagged for human review (REV-04). | TC-REV01-004-J01 (proposed), TC-REV01-004-P01 (proposed) | Proposed |
| REV01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Review queue (REV-04); when the caller uses it, the platform will let a caller filter the queue by confidence and by status (REV-04). | TC-REV01-004-J02 (proposed), TC-REV01-004-P02 (proposed) | Proposed |
| REV01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Review queue (REV-04); when the caller uses it, the platform will let an item be assigned to a named reviewer and claimed so that two people do not take the same item. | TC-REV01-004-J03 (proposed), TC-REV01-004-P03 (proposed) | Proposed |
| REV01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Review queue (REV-04); when the caller uses it, the platform will show how many items are waiting, in progress and done. | TC-REV01-004-J04 (proposed), TC-REV01-004-P04 (proposed) | Proposed |
| REV01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Review queue (REV-04); when the caller uses it, the confidence level below which an item is flagged will be a setting per tenant. | TC-REV01-004-J05 (proposed), TC-REV01-004-P05 (proposed) | Proposed |
| REV01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-004-S01 (proposed) | Proposed |
| REV01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-004-S02 (proposed) | Proposed |
| REV01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-004-S03 (proposed) | Proposed |
| REV01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-004-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-004-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-004-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-004-C01 | API-REV-01 | pytest | Proposed |

## US-REV01-005 - Approval workflow: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Approval workflow (REV-05); when the caller uses it, the platform will support approval by one person or by several levels in turn before a document can be published (REV-05). | TC-REV01-005-J01 (proposed), TC-REV01-005-P01 (proposed) | Proposed |
| REV01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Approval workflow (REV-05); when the caller uses it, the platform will let each tenant set the number of levels and who approves at each level (REV-05). | TC-REV01-005-J02 (proposed), TC-REV01-005-P02 (proposed) | Proposed |
| REV01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Approval workflow (REV-05); when the caller uses it, an approver will be able to approve, or return the document with a reason. | TC-REV01-005-J03 (proposed), TC-REV01-005-P03 (proposed) | Proposed |
| REV01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Approval workflow (REV-05); when the caller uses it, a document will not be publishable until its last approval has been given. | TC-REV01-005-J04 (proposed), TC-REV01-005-P04 (proposed) | Proposed |
| REV01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Approval workflow (REV-05); when the caller uses it, the platform will record who approved, at which level and when. | TC-REV01-005-J05 (proposed), TC-REV01-005-P05 (proposed) | Proposed |
| REV01-005-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-005-S01 (proposed) | Proposed |
| REV01-005-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-005-S02 (proposed) | Proposed |
| REV01-005-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-005-S03 (proposed) | Proposed |
| REV01-005-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-005-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-005-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-005-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-005-C07 | API-REV-07 | pytest | Proposed |
| TC-REV01-005-C08 | API-REV-08 | pytest | Proposed |

## US-REV01-006 - Change history: server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Change history (REV-06); when the caller uses it, the platform will record each change made during review with who made it, what changed and when (REV-06). | TC-REV01-006-J01 (proposed), TC-REV01-006-P01 (proposed) | Proposed |
| REV01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Change history (REV-06); when the caller uses it, the platform will let a reviewer undo a change, and will record the undo as a change too (REV-06). | TC-REV01-006-J02 (proposed), TC-REV01-006-P02 (proposed) | Proposed |
| REV01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Change history (REV-06); when the caller uses it, the history of a document will be viewable by authorised reviewers and administrators. | TC-REV01-006-J03 (proposed), TC-REV01-006-P03 (proposed) | Proposed |
| REV01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Change history (REV-06); when the caller uses it, the history will not be editable or deletable by reviewers. | TC-REV01-006-J04 (proposed), TC-REV01-006-P04 (proposed) | Proposed |
| REV01-006-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-006-S01 (proposed) | Proposed |
| REV01-006-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-006-S02 (proposed) | Proposed |
| REV01-006-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-006-S03 (proposed) | Proposed |
| REV01-006-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-006-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-006-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-006-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-006-C06 | API-REV-06 | pytest | Proposed |

## US-REV01-007 - Side-by-side source verification: platform rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Side-by-side source verification (REV-07); when the caller uses it, the platform will give each section and value the page and position of its source region (REV-07). | TC-REV01-007-J01 (proposed), TC-REV01-007-P01 (proposed) | Proposed |
| REV01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Side-by-side source verification (REV-07); when the caller uses it, the review screen will highlight that region on the original page when a section is selected (REV-07). | TC-REV01-007-J02 (proposed), TC-REV01-007-P02 (proposed) | Proposed |
| REV01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Side-by-side source verification (REV-07); when the caller uses it, a section with no known source region will be shown as such, and will not point to a wrong place. | TC-REV01-007-J03 (proposed), TC-REV01-007-P03 (proposed) | Proposed |
| REV01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Side-by-side source verification (REV-07); when the caller uses it, the screen will be delivered in the client-side stream after the API and the SDK. | TC-REV01-007-J04 (proposed), TC-REV01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-007-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-007-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-007-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

## US-REV01-008 - Extraction correction (tables, fields): server rules

Type BE | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Extraction correction (tables, fields) (REV-08); when the caller uses it, the platform will let a reviewer correct cells, rows and columns of an extracted table (REV-08). | TC-REV01-008-J01 (proposed), TC-REV01-008-P01 (proposed) | Proposed |
| REV01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Extraction correction (tables, fields) (REV-08); when the caller uses it, the platform will let a reviewer correct the label and value of extracted form fields (REV-08). | TC-REV01-008-J02 (proposed), TC-REV01-008-P02 (proposed) | Proposed |
| REV01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Extraction correction (tables, fields) (REV-08); when the caller uses it, a corrected value will be marked as human-verified and will keep the original machine value in the history. | TC-REV01-008-J03 (proposed), TC-REV01-008-P03 (proposed) | Proposed |
| REV01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Extraction correction (tables, fields) (REV-08); when the caller uses it, the correction screen will show the table or field beside its source region on the page. | TC-REV01-008-J04 (proposed), TC-REV01-008-P04 (proposed) | Proposed |
| REV01-008-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Extraction correction (tables, fields) (REV-08); when the caller uses it, the screen will be delivered with the client-side components. | TC-REV01-008-J05 (proposed), TC-REV01-008-P05 (proposed) | Proposed |
| REV01-008-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-008-S01 (proposed) | Proposed |
| REV01-008-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-008-S02 (proposed) | Proposed |
| REV01-008-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-008-S03 (proposed) | Proposed |
| REV01-008-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-REV01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-REV01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-REV01-008-N04 | negative or error | The approver sends the structure back, so the reviewer corrects it and submits again. | Proposed |
| TC-REV01-008-N05 | negative or error | Another person is editing the same structure, so the platform warns and shows the latest version. | Proposed |
| TC-REV01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-REV01-008-W01 | workflow | Journey W13: the steps of the workflow that touch this story (W13 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-REV01-008-C05 | API-REV-05 | pytest | Proposed |

## US-REV01-009 - Check access, input limits and audit of human review and editing (apis) end to end

Type INT | workflow W13 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| REV01-009-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-REV01-009-S01 (proposed) | Proposed |
| REV01-009-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-REV01-009-S02 (proposed) | Proposed |
| REV01-009-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-REV01-009-S03 (proposed) | Proposed |
| REV01-009-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-REV01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-REV01-009-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-REV01-009-W01 | workflow | Journey W13: the steps of the workflow that touch this story (end-to-end run of W13) | Proposed |

