# Test cases - EPIC-AUD-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 9 |
| Acceptance criteria | 62 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 62 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 143 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-AUD01-001 - Audit Trail screen

Type FE | workflow W31 | screens PADM-18

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-001-A01 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: Search and four filters, Clear filters; then filters the records. | TC-AUD01-001-J01 (proposed), TC-AUD01-001-E01 (proposed) | Proposed |
| AUD01-001-A02 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: View; then read-only drawer; no edit or delete exists. | TC-AUD01-001-J02 (proposed), TC-AUD01-001-E02 (proposed) | Proposed |
| AUD01-001-A03 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: Export; then toast; adds an audit row for the export. | TC-AUD01-001-J03 (proposed), TC-AUD01-001-E03 (proposed) | Proposed |
| AUD01-001-A04 | Given the Audit Trail screen is open for an allowed role; then who (Column): A person or an application. | TC-AUD01-001-J04 (proposed), TC-AUD01-001-E04 (proposed) | Proposed |
| AUD01-001-A05 | Given the Audit Trail screen is open for an allowed role; then tenant (Column): Shown to the platform administrator; records of one tenant are never shown to another. | TC-AUD01-001-J05 (proposed), TC-AUD01-001-E05 (proposed) | Proposed |
| AUD01-001-A06 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-001-S01 (proposed) | Proposed |
| AUD01-001-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-001-N01 | negative or error | View - Read-only drawer; no edit or delete exists | Proposed |
| TC-AUD01-001-V01 | validation | Filters: Narrow by person, application, action, result and date. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-AUD01-001-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-001-C01 | API-AUD-01 | Playwright | Proposed |
| TC-AUD01-001-C02 | API-AUD-02 | Playwright | Proposed |

## US-AUD01-002 - Analytics screen

Type FE | workflow W31 | screens PADM-19

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-002-A01 | Given Platform administrator (Full) is on the Analytics screen, when they use: Tabs Processing / Quality / Engagement / Monitoring export; then switches tab. | TC-AUD01-002-J01 (proposed), TC-AUD01-002-E01 (proposed) | Proposed |
| AUD01-002-A02 | Given Platform administrator (Full) is on the Analytics screen, when they use: Period selector; then changes the months shown and the total. | TC-AUD01-002-J02 (proposed), TC-AUD01-002-E02 (proposed) | Proposed |
| AUD01-002-A03 | Given Platform administrator (Full) is on the Analytics screen, when they use: Graph / Table and Export on each chart; then switches view; export toast (proposal). | TC-AUD01-002-J03 (proposed), TC-AUD01-002-E03 (proposed) | Proposed |
| AUD01-002-A04 | Given Platform administrator (Full) is on the Analytics screen, when they use: Export figures / By step Export; then toast. | TC-AUD01-002-J04 (proposed), TC-AUD01-002-E04 (proposed) | Proposed |
| AUD01-002-A05 | Given Platform administrator (Full) is on the Analytics screen, when they use: Monitoring export Save; then validates the address, toast. | TC-AUD01-002-J05 (proposed), TC-AUD01-002-E05 (proposed) | Proposed |
| AUD01-002-A06 | Given the Analytics screen is open for an allowed role; then over time (Chart): By period, tenant, document type and step. | TC-AUD01-002-J06 (proposed), TC-AUD01-002-E06 (proposed) | Proposed |
| AUD01-002-A07 | Given the Analytics screen is open for an allowed role; then accuracy (Chart): Confidence and reviewer corrections by document type and the effect of a new version. | TC-AUD01-002-J07 (proposed), TC-AUD01-002-E07 (proposed) | Proposed |
| AUD01-002-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-002-S01 (proposed) | Proposed |
| AUD01-002-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-AUD01-002-V01 | validation | Monitoring export: Sends logs, metrics and traces of the tenant to its own tool. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-AUD01-002-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 steps of the user) | Proposed |

## US-AUD01-003 - Audit Trail screen

Type FE | workflow W31 | screens TADM-18

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-003-A01 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: Search and four filters, Clear filters; then filters the records. | TC-AUD01-003-J01 (proposed), TC-AUD01-003-E01 (proposed) | Proposed |
| AUD01-003-A02 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: View; then read-only drawer; no edit or delete exists. | TC-AUD01-003-J02 (proposed), TC-AUD01-003-E02 (proposed) | Proposed |
| AUD01-003-A03 | Given Platform administrator (Full), Tenant administrator (View) is on the Audit Trail screen, when they use: Export; then toast; adds an audit row for the export. | TC-AUD01-003-J03 (proposed), TC-AUD01-003-E03 (proposed) | Proposed |
| AUD01-003-A04 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-003-S01 (proposed) | Proposed |
| AUD01-003-A05 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-003-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-003-N01 | negative or error | View - Read-only drawer; no edit or delete exists | Proposed |
| TC-AUD01-003-V01 | validation | Filters: Narrow by person, application, action, result and date. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-AUD01-003-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-003-C01 | API-AUD-01 | Playwright | Proposed |
| TC-AUD01-003-C02 | API-AUD-02 | Playwright | Proposed |

## US-AUD01-004 - Audit trail: server rules

Type BE | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-004-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-004-S01 (proposed) | Proposed |
| AUD01-004-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-004-S02 (proposed) | Proposed |
| AUD01-004-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-AUD01-004-S03 (proposed) | Proposed |
| AUD01-004-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AUD01-004-S04 (proposed) | Proposed |
| AUD01-004-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AUD01-004-S05 (proposed) | Proposed |
| AUD01-004-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-AUD01-004-S06 (proposed) | Proposed |
| AUD01-004-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-004-S07 (proposed) | Proposed |
| AUD01-004-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-004-S08 (proposed) | Proposed |
| AUD01-004-A09 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-AUD01-004-S09 (proposed) | Proposed |
| AUD01-004-A10 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AUD01-004-S10 (proposed) | Proposed |
| AUD01-004-A11 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AUD01-004-S11 (proposed) | Proposed |
| AUD01-004-A12 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-AUD01-004-S12 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AUD01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AUD01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AUD01-004-N04 | negative or error | No record matches: the administrator widens the time window or checks the item name and searches again. | Proposed |
| TC-AUD01-004-N05 | negative or error | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. | Proposed |
| TC-AUD01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AUD01-004-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-004-C01 | API-AUD-01 | pytest | Proposed |
| TC-AUD01-004-C02 | API-AUD-02 | pytest | Proposed |

## US-AUD01-005 - Processing analytics: server rules

Type BE | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-005-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AUD01-005-S01 (proposed) | Proposed |
| AUD01-005-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AUD01-005-S02 (proposed) | Proposed |
| AUD01-005-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-AUD01-005-S03 (proposed) | Proposed |
| AUD01-005-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AUD01-005-S04 (proposed) | Proposed |
| AUD01-005-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AUD01-005-S05 (proposed) | Proposed |
| AUD01-005-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-AUD01-005-S06 (proposed) | Proposed |
| AUD01-005-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing analytics (AUD-02); when the caller uses it, figures will be viewable by period, tenant, document type and processing step. | TC-AUD01-005-J01 (proposed), TC-AUD01-005-P01 (proposed) | Proposed |
| AUD01-005-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing analytics (AUD-02); when the caller uses it, reports will use the same counts as usage metering so that the two never disagree. | TC-AUD01-005-J02 (proposed), TC-AUD01-005-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AUD01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AUD01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AUD01-005-N04 | negative or error | No record matches: the administrator widens the time window or checks the item name and searches again. | Proposed |
| TC-AUD01-005-N05 | negative or error | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. | Proposed |
| TC-AUD01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AUD01-005-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-005-C03 | API-AUD-03 | pytest | Proposed |

## US-AUD01-006 - Quality analytics: server rules

Type BE | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Quality analytics (AUD-03); when the caller uses it, the platform will count each correction made by a reviewer as a signal of where the platform was wrong. | TC-AUD01-006-J01 (proposed), TC-AUD01-006-P01 (proposed) | Proposed |
| AUD01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Quality analytics (AUD-03); when the caller uses it, the platform will let figures be compared before and after a change of prompt version or model. | TC-AUD01-006-J02 (proposed), TC-AUD01-006-P02 (proposed) | Proposed |
| AUD01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Quality analytics (AUD-03); when the caller uses it, the platform will flag a document type whose accuracy falls below a level the tenant sets. | TC-AUD01-006-J03 (proposed), TC-AUD01-006-P03 (proposed) | Proposed |
| AUD01-006-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AUD01-006-S01 (proposed) | Proposed |
| AUD01-006-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AUD01-006-S02 (proposed) | Proposed |
| AUD01-006-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AUD01-006-S03 (proposed) | Proposed |
| AUD01-006-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AUD01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AUD01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AUD01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AUD01-006-N04 | negative or error | No record matches: the administrator widens the time window or checks the item name and searches again. | Proposed |
| TC-AUD01-006-N05 | negative or error | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. | Proposed |
| TC-AUD01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AUD01-006-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-006-C04 | API-AUD-04 | pytest | Proposed |

## US-AUD01-007 - Engagement analytics: server rules

Type BE | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, figures will be viewable by period and will be rolled up to collection and tenant level. | TC-AUD01-007-J01 (proposed), TC-AUD01-007-P01 (proposed) | Proposed |
| AUD01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, counts of views will respect the access rights of the viewer and never include content a person may not see. | TC-AUD01-007-J02 (proposed), TC-AUD01-007-P02 (proposed) | Proposed |
| AUD01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Engagement analytics (AUD-04); when the caller uses it, the platform will let the figures be exported for use in other reports. | TC-AUD01-007-J03 (proposed), TC-AUD01-007-P03 (proposed) | Proposed |
| AUD01-007-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AUD01-007-S01 (proposed) | Proposed |
| AUD01-007-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AUD01-007-S02 (proposed) | Proposed |
| AUD01-007-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AUD01-007-S03 (proposed) | Proposed |
| AUD01-007-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AUD01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AUD01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AUD01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AUD01-007-N04 | negative or error | No record matches: the administrator widens the time window or checks the item name and searches again. | Proposed |
| TC-AUD01-007-N05 | negative or error | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. | Proposed |
| TC-AUD01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AUD01-007-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AUD01-007-C05 | API-AUD-05 | pytest | Proposed |

## US-AUD01-008 - Logs, metrics & tracing export: platform rules

Type BE | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Logs, metrics & tracing export (AUD-05); when the caller uses it, the platform will support the common monitoring tools named in the source and will allow others to be added (AUD-05). | TC-AUD01-008-J01 (proposed), TC-AUD01-008-P01 (proposed) | Proposed |
| AUD01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Logs, metrics & tracing export (AUD-05); when the caller uses it, exported records will include only the tenant's own data and will not contain document text or secrets. | TC-AUD01-008-J02 (proposed), TC-AUD01-008-P02 (proposed) | Proposed |
| AUD01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Logs, metrics & tracing export (AUD-05); when the caller uses it, the platform will report if an export fails and will retry without losing records for an agreed time. | TC-AUD01-008-J03 (proposed), TC-AUD01-008-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AUD01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AUD01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AUD01-008-N04 | negative or error | No record matches: the administrator widens the time window or checks the item name and searches again. | Proposed |
| TC-AUD01-008-N05 | negative or error | A tenant administrator tries to see another tenant: the platform shows only their own tenant's records. | Proposed |
| TC-AUD01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AUD01-008-W01 | workflow | Journey W31: the steps of the workflow that touch this story (W31 server-side steps) | Proposed |

## US-AUD01-009 - Check access, input limits and audit of audit trail, analytics and operational exports end to end

Type INT | workflow W31 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AUD01-009-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AUD01-009-S01 (proposed) | Proposed |
| AUD01-009-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AUD01-009-S02 (proposed) | Proposed |
| AUD01-009-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AUD01-009-S03 (proposed) | Proposed |
| AUD01-009-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AUD01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AUD01-009-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-AUD01-009-W01 | workflow | Journey W31: the steps of the workflow that touch this story (end-to-end run of W31) | Proposed |

