# Test cases - EPIC-FBK-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 13 |
| Acceptance criteria | 85 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 85 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 234 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-FBK01-001 - Feedback Console screen

Type FE | workflow W15 | screens TADM-25

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-001-A01 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Stat tiles; then set the filter to everything, pending or past due. | TC-FBK01-001-J01 (proposed), TC-FBK01-001-E01 (proposed) | Proposed |
| FBK01-001-A02 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Filters and search; then status, type, person, date, search. | TC-FBK01-001-J02 (proposed), TC-FBK01-001-E02 (proposed) | Proposed |
| FBK01-001-A03 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Open (section); then shows items of that section through the route view/<section>. | TC-FBK01-001-J03 (proposed), TC-FBK01-001-E03 (proposed) | Proposed |
| FBK01-001-A04 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: All sections; then back to the section list. | TC-FBK01-001-J04 (proposed), TC-FBK01-001-E04 (proposed) | Proposed |
| FBK01-001-A05 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Reply; then drawer with required reply and status after the reply; toast. | TC-FBK01-001-J05 (proposed), TC-FBK01-001-E05 (proposed) | Proposed |
| FBK01-001-A06 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Row menu; then mark as another status; Assign an owner (drawer with owner and due date, validated). | TC-FBK01-001-J06 (proposed), TC-FBK01-001-E06 (proposed) | Proposed |
| FBK01-001-A07 | Given Tenant administrator (Full) is on the Feedback Console screen, when they use: Export; then toast saying the filtered list would be downloaded. | TC-FBK01-001-J07 (proposed), TC-FBK01-001-E07 (proposed) | Proposed |
| FBK01-001-A08 | Given the Feedback Console screen is open for an allowed role; then status (Tag): Pending, Reviewed and Resolved, with a history of each change (FR-110.3). | TC-FBK01-001-J08 (proposed), TC-FBK01-001-E08 (proposed) | Proposed |
| FBK01-001-A09 | Given the Feedback Console screen is open for an allowed role; then past due (Tile): Items still open after their due date; escalated by a tenant rule. | TC-FBK01-001-J09 (proposed), TC-FBK01-001-E09 (proposed) | Proposed |
| FBK01-001-A10 | Given the Feedback Console screen is open for an allowed role; then own tenant only (Note): Only the feedback of the tenant is shown; anonymous authors stay hidden (FR-114.3). | TC-FBK01-001-J10 (proposed), TC-FBK01-001-E10 (proposed) | Proposed |
| FBK01-001-A11 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-FBK01-001-S01 (proposed) | Proposed |
| FBK01-001-A12 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-FBK01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-001-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-FBK01-001-V01 | validation | Filters: Narrow by status, type, person and date. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-FBK01-001-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-001-C01 | API-FBK-01 | Playwright | Proposed |
| TC-FBK01-001-C02 | API-FBK-02 | Playwright | Proposed |
| TC-FBK01-001-C06 | API-FBK-06 | Playwright | Proposed |
| TC-FBK01-001-C07 | API-FBK-07 | Playwright | Proposed |
| TC-FBK01-001-C03 | API-FBK-03 | Playwright | Proposed |
| TC-FBK01-001-C04 | API-FBK-04 | Playwright | Proposed |
| TC-FBK01-001-C05 | API-FBK-05 | Playwright | Proposed |

## US-FBK01-002 - Anchored feedback: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform will store feedback attached to a document, section, subsection or selected text (FB-01). | TC-FBK01-002-J01 (proposed), TC-FBK01-002-P01 (proposed) | Proposed |
| FBK01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform will keep the exact selected text and its position with the feedback. | TC-FBK01-002-J02 (proposed), TC-FBK01-002-P02 (proposed) | Proposed |
| FBK01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, feedback will be accepted only on documents the person may see. | TC-FBK01-002-J03 (proposed), TC-FBK01-002-P03 (proposed) | Proposed |
| FBK01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the platform will refuse empty feedback and feedback longer than an agreed limit. | TC-FBK01-002-J04 (proposed), TC-FBK01-002-P04 (proposed) | Proposed |
| FBK01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Anchored feedback (FB-01); when the caller uses it, the feedback box will be an embeddable component delivered in the client-side stream. | TC-FBK01-002-J05 (proposed), TC-FBK01-002-P05 (proposed) | Proposed |
| FBK01-002-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-002-S01 (proposed) | Proposed |
| FBK01-002-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-002-S02 (proposed) | Proposed |
| FBK01-002-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-002-S03 (proposed) | Proposed |
| FBK01-002-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-002-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-002-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-002-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-002-C01 | API-FBK-01 | pytest | Proposed |

## US-FBK01-003 - Feedback types: platform rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the platform will let each tenant define the list of feedback types (FB-02). | TC-FBK01-003-J01 (proposed), TC-FBK01-003-P01 (proposed) | Proposed |
| FBK01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the platform will start each tenant with the types Suggestion, Question, Concern and General Comment (FB-02). | TC-FBK01-003-J02 (proposed), TC-FBK01-003-P02 (proposed) | Proposed |
| FBK01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, a type that is no longer wanted will be retired, not deleted, so that old feedback keeps its type. | TC-FBK01-003-J03 (proposed), TC-FBK01-003-P03 (proposed) | Proposed |
| FBK01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback types (FB-02); when the caller uses it, the names of types will be translatable for tenants with more than one language. | TC-FBK01-003-J04 (proposed), TC-FBK01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-003-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-003-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-003-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

## US-FBK01-004 - Context linkage: platform rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Context linkage (FB-03); when the caller uses it, the platform will record the document, version, section, user and time for every feedback item (FB-03). | TC-FBK01-004-J01 (proposed), TC-FBK01-004-P01 (proposed) | Proposed |
| FBK01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Context linkage (FB-03); when the caller uses it, the platform will keep the link to the version even when a newer version is published. | TC-FBK01-004-J02 (proposed), TC-FBK01-004-P02 (proposed) | Proposed |
| FBK01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Context linkage (FB-03); when the caller uses it, the recorded details will not be changeable by the person who wrote the feedback. | TC-FBK01-004-J03 (proposed), TC-FBK01-004-P03 (proposed) | Proposed |
| FBK01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Context linkage (FB-03); when the caller uses it, where feedback is anonymous, the author will be hidden from readers but kept for administrators according to the tenant's rule. | TC-FBK01-004-J04 (proposed), TC-FBK01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-004-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-004-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-004-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

## US-FBK01-005 - Threaded replies: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform will let administrators and permitted users reply to a feedback item (FB-04). | TC-FBK01-005-J01 (proposed), TC-FBK01-005-P01 (proposed) | Proposed |
| FBK01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform will keep the full history of a conversation, in order (FB-04). | TC-FBK01-005-J02 (proposed), TC-FBK01-005-P02 (proposed) | Proposed |
| FBK01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, a reply will carry the same context details as feedback, with its author and time. | TC-FBK01-005-J03 (proposed), TC-FBK01-005-P03 (proposed) | Proposed |
| FBK01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, the platform will notify the original author when a reply is added, through the notification module. | TC-FBK01-005-J04 (proposed), TC-FBK01-005-P04 (proposed) | Proposed |
| FBK01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Threaded replies (FB-04); when the caller uses it, a reply will not be editable after a set time, and edits will be shown as edited. | TC-FBK01-005-J05 (proposed), TC-FBK01-005-P05 (proposed) | Proposed |
| FBK01-005-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-005-S01 (proposed) | Proposed |
| FBK01-005-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-005-S02 (proposed) | Proposed |
| FBK01-005-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-005-S03 (proposed) | Proposed |
| FBK01-005-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-005-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-005-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-005-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-005-C04 | API-FBK-04 | pytest | Proposed |

## US-FBK01-006 - Status workflow: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Status workflow (FB-05); when the caller uses it, the platform will let a tenant configure its own list of statuses (FB-05). | TC-FBK01-006-J01 (proposed), TC-FBK01-006-P01 (proposed) | Proposed |
| FBK01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Status workflow (FB-05); when the caller uses it, the platform will keep a history of each status change with who, when and an optional note (FB-05). | TC-FBK01-006-J02 (proposed), TC-FBK01-006-P02 (proposed) | Proposed |
| FBK01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Status workflow (FB-05); when the caller uses it, only administrators and permitted users will be able to change a status. | TC-FBK01-006-J03 (proposed), TC-FBK01-006-P03 (proposed) | Proposed |
| FBK01-006-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-006-S01 (proposed) | Proposed |
| FBK01-006-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-006-S02 (proposed) | Proposed |
| FBK01-006-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-006-S03 (proposed) | Proposed |
| FBK01-006-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-006-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-006-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-006-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-006-C05 | API-FBK-05 | pytest | Proposed |

## US-FBK01-007 - Visibility rules: platform rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Visibility rules (FB-06); when the caller uses it, the platform will let a tenant set, for each document, whether feedback is private, visible to all members or anonymous (FB-06). | TC-FBK01-007-J01 (proposed), TC-FBK01-007-P01 (proposed) | Proposed |
| FBK01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Visibility rules (FB-06); when the caller uses it, private feedback will be visible only to its author and administrators (FB-06). | TC-FBK01-007-J02 (proposed), TC-FBK01-007-P02 (proposed) | Proposed |
| FBK01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Visibility rules (FB-06); when the caller uses it, in anonymous mode the platform will not show the author to other readers. | TC-FBK01-007-J03 (proposed), TC-FBK01-007-P03 (proposed) | Proposed |
| FBK01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Visibility rules (FB-06); when the caller uses it, the rule will be applied by the platform on every read, not only by the screens. | TC-FBK01-007-J04 (proposed), TC-FBK01-007-P04 (proposed) | Proposed |
| FBK01-007-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Visibility rules (FB-06); when the caller uses it, changing a rule will not expose feedback that was sent under an earlier, stricter rule. | TC-FBK01-007-J05 (proposed), TC-FBK01-007-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-007-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-007-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-007-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

## US-FBK01-008 - Admin feedback console: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-FBK01-008-S01 (proposed) | Proposed |
| FBK01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-FBK01-008-S02 (proposed) | Proposed |
| FBK01-008-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-FBK01-008-S03 (proposed) | Proposed |
| FBK01-008-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-FBK01-008-S04 (proposed) | Proposed |
| FBK01-008-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-FBK01-008-S05 (proposed) | Proposed |
| FBK01-008-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-FBK01-008-S06 (proposed) | Proposed |
| FBK01-008-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Admin feedback console (FB-07); when the caller uses it, the console will show counts per section so that busy sections stand out. | TC-FBK01-008-J01 (proposed), TC-FBK01-008-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-008-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-008-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-008-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-008-C02 | API-FBK-02 | pytest | Proposed |
| TC-FBK01-008-C03 | API-FBK-03 | pytest | Proposed |

## US-FBK01-009 - Feedback windows: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback windows (FB-08); when the caller uses it, the platform will let a window for accepting feedback be opened and closed for a document or a version (FB-08). | TC-FBK01-009-J01 (proposed), TC-FBK01-009-P01 (proposed) | Proposed |
| FBK01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback windows (FB-08); when the caller uses it, the platform will refuse new feedback outside an open window, with a clear message. | TC-FBK01-009-J02 (proposed), TC-FBK01-009-P02 (proposed) | Proposed |
| FBK01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback windows (FB-08); when the caller uses it, a window will be able to start and end automatically on set dates. | TC-FBK01-009-J03 (proposed), TC-FBK01-009-P03 (proposed) | Proposed |
| FBK01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Feedback windows (FB-08); when the caller uses it, existing feedback will remain readable after a window closes. | TC-FBK01-009-J04 (proposed), TC-FBK01-009-P04 (proposed) | Proposed |
| FBK01-009-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-009-S01 (proposed) | Proposed |
| FBK01-009-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-009-S02 (proposed) | Proposed |
| FBK01-009-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-009-S03 (proposed) | Proposed |
| FBK01-009-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-009-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-009-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-009-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-009-C07 | API-FBK-07 | pytest | Proposed |

## US-FBK01-010 - Export & reports: server rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Export & reports (FB-09); when the caller uses it, the platform will export feedback to a spreadsheet and to a PDF file (FB-09). | TC-FBK01-010-J01 (proposed), TC-FBK01-010-P01 (proposed) | Proposed |
| FBK01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Export & reports (FB-09); when the caller uses it, the platform will produce a report of feedback grouped section by section (FB-09). | TC-FBK01-010-J02 (proposed), TC-FBK01-010-P02 (proposed) | Proposed |
| FBK01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Export & reports (FB-09); when the caller uses it, an export will respect the visibility rules and will not reveal authors of anonymous feedback. | TC-FBK01-010-J03 (proposed), TC-FBK01-010-P03 (proposed) | Proposed |
| FBK01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Export & reports (FB-09); when the caller uses it, a large export will run in the background and notify the requester when ready. | TC-FBK01-010-J04 (proposed), TC-FBK01-010-P04 (proposed) | Proposed |
| FBK01-010-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-010-S01 (proposed) | Proposed |
| FBK01-010-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-010-S02 (proposed) | Proposed |
| FBK01-010-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-010-S03 (proposed) | Proposed |
| FBK01-010-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-010-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-010-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-010-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-FBK01-010-C06 | API-FBK-06 | pytest | Proposed |

## US-FBK01-011 - Assignments & SLAs: platform rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Assignments & SLAs (FB-10); when the caller uses it, the platform will let feedback be assigned to an owner with a due date (FB-10). | TC-FBK01-011-J01 (proposed), TC-FBK01-011-P01 (proposed) | Proposed |
| FBK01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Assignments & SLAs (FB-10); when the caller uses it, the platform will tell the owner when an item is assigned and when it is nearly due. | TC-FBK01-011-J02 (proposed), TC-FBK01-011-P02 (proposed) | Proposed |
| FBK01-011-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Assignments & SLAs (FB-10); when the caller uses it, response times and escalation steps will be settings per tenant. | TC-FBK01-011-J03 (proposed), TC-FBK01-011-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-011-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-011-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-011-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

## US-FBK01-012 - Highlights & private notes: platform rules

Type BE | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-012-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, the platform will let a user keep personal highlights and notes on published documents (FB-11). | TC-FBK01-012-J01 (proposed), TC-FBK01-012-P01 (proposed) | Proposed |
| FBK01-012-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, highlights and notes will be visible only to their owner. | TC-FBK01-012-J02 (proposed), TC-FBK01-012-P02 (proposed) | Proposed |
| FBK01-012-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, they will be available on every device the person signs in on. | TC-FBK01-012-J03 (proposed), TC-FBK01-012-P03 (proposed) | Proposed |
| FBK01-012-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, they will be removed with the person's account when a tenant asks for personal data to be erased. | TC-FBK01-012-J04 (proposed), TC-FBK01-012-P04 (proposed) | Proposed |
| FBK01-012-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Highlights & private notes (FB-11); when the caller uses it, the marking tools will be a client-side component in the viewer. | TC-FBK01-012-J05 (proposed), TC-FBK01-012-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-012-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-FBK01-012-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-FBK01-012-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-FBK01-012-N04 | negative or error | The feedback window is closed, so the platform asks the reader to wait for the next window. | Proposed |
| TC-FBK01-012-N05 | negative or error | The answer is not enough, so the reader replies and the status goes back to open. | Proposed |
| TC-FBK01-012-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-FBK01-012-W01 | workflow | Journey W15: the steps of the workflow that touch this story (W15 server-side steps) | Proposed |

## US-FBK01-013 - Check access, input limits and audit of feedback, annotations and collaboration end to end

Type INT | workflow W15 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| FBK01-013-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-FBK01-013-S01 (proposed) | Proposed |
| FBK01-013-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-FBK01-013-S02 (proposed) | Proposed |
| FBK01-013-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-FBK01-013-S03 (proposed) | Proposed |
| FBK01-013-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-FBK01-013-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-FBK01-013-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-FBK01-013-W01 | workflow | Journey W15: the steps of the workflow that touch this story (end-to-end run of W15) | Proposed |

