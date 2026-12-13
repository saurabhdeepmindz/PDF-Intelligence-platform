# Test cases - EPIC-USG-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 9 |
| Acceptance criteria | 72 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 72 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 173 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-USG01-001 - Plans and Quotas screen

Type FE | workflow W29, W30 | screens PADM-15

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-001-A01 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Tabs Plans / Limits of a tenant; then switches the tab. | TC-USG01-001-J01 (proposed), TC-USG01-001-E01 (proposed) | Proposed |
| USG01-001-A02 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Edit (plan row); then drawer with validation (numbers or Agreed, pages not below documents, unique name), confirm, saves, highlights row, adds audit row. | TC-USG01-001-J02 (proposed), TC-USG01-001-E02 (proposed) | Proposed |
| USG01-001-A03 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: New plan; then same drawer, creates a plan, audit row. | TC-USG01-001-J03 (proposed), TC-USG01-001-E03 (proposed) | Proposed |
| USG01-001-A04 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Plan row menu > Show its tenants; then opens Tenants. | TC-USG01-001-J04 (proposed), TC-USG01-001-E04 (proposed) | Proposed |
| USG01-001-A05 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Change tenant selector; then shows that tenant's plan and limits. | TC-USG01-001-J05 (proposed), TC-USG01-001-E05 (proposed) | Proposed |
| USG01-001-A06 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Limit Edit; then drawer; warn below stop, stop within plan allowance; marks row Changed. | TC-USG01-001-J06 (proposed), TC-USG01-001-E06 (proposed) | Proposed |
| USG01-001-A07 | Given Platform administrator (Full) is on the Plans and Quotas screen, when they use: Save; then confirm, commits limits, audit row. | TC-USG01-001-J07 (proposed), TC-USG01-001-E07 (proposed) | Proposed |
| USG01-001-A08 | Given the Plans and Quotas screen is open for an allowed role; then modules on (Column): Which modules each plan switches on. | TC-USG01-001-J08 (proposed), TC-USG01-001-E08 (proposed) | Proposed |
| USG01-001-A09 | Given the Plans and Quotas screen is open for an allowed role; then tenant limits (Tab): Limits of one tenant and the amount used. | TC-USG01-001-J09 (proposed), TC-USG01-001-E09 (proposed) | Proposed |
| USG01-001-A10 | Given the Plans and Quotas screen is open for an allowed role; then warn at (Column): The share of a limit at which the tenant is warned; new work stops at the limit. | TC-USG01-001-J10 (proposed), TC-USG01-001-E10 (proposed) | Proposed |
| USG01-001-A11 | Given the Plans and Quotas screen is open for an allowed role; then plan change (Note): A change takes effect at once or at the start of the next period, as the operator chooses; it is recorded. | TC-USG01-001-J11 (proposed), TC-USG01-001-E11 (proposed) | Proposed |
| USG01-001-A12 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-001-S01 (proposed) | Proposed |
| USG01-001-A13 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-001-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-USG01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-USG01-001-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-001-C09 | API-USG-09 | Playwright | Proposed |
| TC-USG01-001-C10 | API-USG-10 | Playwright | Proposed |
| TC-USG01-001-C01 | API-USG-01 | Playwright | Proposed |
| TC-USG01-001-C02 | API-USG-02 | Playwright | Proposed |
| TC-USG01-001-C03 | API-USG-03 | Playwright | Proposed |
| TC-USG01-001-C04 | API-USG-04 | Playwright | Proposed |
| TC-USG01-001-C05 | API-USG-05 | Playwright | Proposed |

## US-USG01-002 - Usage and Billing Export screen

Type FE | workflow W29, W30 | screens PADM-16

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-002-A01 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Tabs Usage / Monthly statements / Licences (A3 only); then switches tab. | TC-USG01-002-J01 (proposed), TC-USG01-002-E01 (proposed) | Proposed |
| USG01-002-A02 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Records / Show records; then drawer with sample usage records. | TC-USG01-002-J02 (proposed), TC-USG01-002-E02 (proposed) | Proposed |
| USG01-002-A03 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Download (statement); then toast: statement would be downloaded; audit row. | TC-USG01-002-J03 (proposed), TC-USG01-002-E03 (proposed) | Proposed |
| USG01-002-A04 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Export for billing / Export; then confirm, toast about spreadsheet, audit row. | TC-USG01-002-J04 (proposed), TC-USG01-002-E04 (proposed) | Proposed |
| USG01-002-A05 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Installation selector (licences); then shows expiry, features, volume. | TC-USG01-002-J05 (proposed), TC-USG01-002-E05 (proposed) | Proposed |
| USG01-002-A06 | Given the Usage and Billing Export screen is open for an allowed role; then records behind a figure (Button): Every figure can be traced to the records behind it. | TC-USG01-002-J06 (proposed), TC-USG01-002-E06 (proposed) | Proposed |
| USG01-002-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-002-S01 (proposed) | Proposed |
| USG01-002-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-002-S02 (proposed) | Proposed |
| USG01-002-A09 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-USG01-002-S03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-USG01-002-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-USG01-002-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-002-C07 | API-USG-07 | Playwright | Proposed |
| TC-USG01-002-C08 | API-USG-08 | Playwright | Proposed |
| TC-USG01-002-C06 | API-USG-06 | Playwright | Proposed |

## US-USG01-003 - Usage and Billing Export screen

Type FE | workflow W29, W30 | screens TADM-16

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-003-A01 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Tabs Usage / Monthly statements / Licences (A3 only); then switches tab. | TC-USG01-003-J01 (proposed), TC-USG01-003-E01 (proposed) | Proposed |
| USG01-003-A02 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Records / Show records; then drawer with sample usage records. | TC-USG01-003-J02 (proposed), TC-USG01-003-E02 (proposed) | Proposed |
| USG01-003-A03 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Download (statement); then toast: statement would be downloaded; audit row. | TC-USG01-003-J03 (proposed), TC-USG01-003-E03 (proposed) | Proposed |
| USG01-003-A04 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Export for billing / Export; then confirm, toast about spreadsheet, audit row. | TC-USG01-003-J04 (proposed), TC-USG01-003-E04 (proposed) | Proposed |
| USG01-003-A05 | Given Platform administrator (Full), Tenant administrator (View) is on the Usage and Billing Export screen, when they use: Installation selector (licences); then shows expiry, features, volume. | TC-USG01-003-J05 (proposed), TC-USG01-003-E05 (proposed) | Proposed |
| USG01-003-A06 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-003-S01 (proposed) | Proposed |
| USG01-003-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-003-S02 (proposed) | Proposed |
| USG01-003-A08 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-USG01-003-S03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-003-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-USG01-003-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-USG01-003-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-003-C07 | API-USG-07 | Playwright | Proposed |
| TC-USG01-003-C08 | API-USG-08 | Playwright | Proposed |
| TC-USG01-003-C06 | API-USG-06 | Playwright | Proposed |

## US-USG01-004 - Usage metering: server rules

Type BE | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-004-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-004-S01 (proposed) | Proposed |
| USG01-004-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-004-S02 (proposed) | Proposed |
| USG01-004-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-USG01-004-S03 (proposed) | Proposed |
| USG01-004-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-USG01-004-S04 (proposed) | Proposed |
| USG01-004-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-USG01-004-S05 (proposed) | Proposed |
| USG01-004-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-USG01-004-S06 (proposed) | Proposed |
| USG01-004-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (View)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-004-S07 (proposed) | Proposed |
| USG01-004-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-004-S08 (proposed) | Proposed |
| USG01-004-A09 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-USG01-004-S09 (proposed) | Proposed |
| USG01-004-A10 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-USG01-004-S10 (proposed) | Proposed |
| USG01-004-A11 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-USG01-004-S11 (proposed) | Proposed |
| USG01-004-A12 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-USG01-004-S12 (proposed) | Proposed |
| USG01-004-A13 | Given the pre-requisites of section 7 are met and the caller has the right to use Usage metering (BIL-01); when the caller uses it, a job that is re-run after a platform fault will not be counted twice. | TC-USG01-004-J01 (proposed), TC-USG01-004-P01 (proposed) | Proposed |
| USG01-004-A14 | Given the pre-requisites of section 7 are met and the caller has the right to use Usage metering (BIL-01); when the caller uses it, counts will be available to the tenant administrator and the platform operator within a short agreed time. | TC-USG01-004-J02 (proposed), TC-USG01-004-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-USG01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-USG01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-USG01-004-N04 | negative or error | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. | Proposed |
| TC-USG01-004-N05 | negative or error | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. | Proposed |
| TC-USG01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-USG01-004-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-004-C06 | API-USG-06 | pytest | Proposed |

## US-USG01-005 - Quotas & limits: server rules

Type BE | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Quotas & limits (BIL-02); when the caller uses it, a tenant will be told clearly which limit was reached and how to raise it when a request is refused. | TC-USG01-005-J01 (proposed), TC-USG01-005-P01 (proposed) | Proposed |
| USG01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Quotas & limits (BIL-02); when the caller uses it, work already accepted before a hard limit is reached will be allowed to finish. | TC-USG01-005-J02 (proposed), TC-USG01-005-P02 (proposed) | Proposed |
| USG01-005-A03 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-USG01-005-S01 (proposed) | Proposed |
| USG01-005-A04 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-USG01-005-S02 (proposed) | Proposed |
| USG01-005-A05 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-USG01-005-S03 (proposed) | Proposed |
| USG01-005-A06 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-USG01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-USG01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-USG01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-USG01-005-N04 | negative or error | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. | Proposed |
| TC-USG01-005-N05 | negative or error | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. | Proposed |
| TC-USG01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-USG01-005-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-005-C04 | API-USG-04 | pytest | Proposed |
| TC-USG01-005-C05 | API-USG-05 | pytest | Proposed |

## US-USG01-006 - Plans & entitlements: server rules

Type BE | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-006-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-USG01-006-S01 (proposed) | Proposed |
| USG01-006-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-USG01-006-S02 (proposed) | Proposed |
| USG01-006-A03 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-USG01-006-S03 (proposed) | Proposed |
| USG01-006-A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-USG01-006-S04 (proposed) | Proposed |
| USG01-006-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Plans & entitlements (BIL-03); when the caller uses it, a request for a feature not in the tenant's plan will be refused with a message naming the plan needed. | TC-USG01-006-J01 (proposed), TC-USG01-006-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-USG01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-USG01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-USG01-006-N04 | negative or error | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. | Proposed |
| TC-USG01-006-N05 | negative or error | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. | Proposed |
| TC-USG01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-USG01-006-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-006-C01 | API-USG-01 | pytest | Proposed |
| TC-USG01-006-C02 | API-USG-02 | pytest | Proposed |
| TC-USG01-006-C03 | API-USG-03 | pytest | Proposed |

## US-USG01-007 - Usage reports & export: server rules

Type BE | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Usage reports & export (BIL-04); when the caller uses it, the platform will export usage in a form that billing systems can read (BIL-04). | TC-USG01-007-J01 (proposed), TC-USG01-007-P01 (proposed) | Proposed |
| USG01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Usage reports & export (BIL-04); when the caller uses it, the platform will let a statement be broken down by workspace, feature or document type where the data allows. | TC-USG01-007-J02 (proposed), TC-USG01-007-P02 (proposed) | Proposed |
| USG01-007-A03 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-USG01-007-S01 (proposed) | Proposed |
| USG01-007-A04 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-USG01-007-S02 (proposed) | Proposed |
| USG01-007-A05 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-USG01-007-S03 (proposed) | Proposed |
| USG01-007-A06 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-USG01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-USG01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-USG01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-USG01-007-N04 | negative or error | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. | Proposed |
| TC-USG01-007-N05 | negative or error | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. | Proposed |
| TC-USG01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-USG01-007-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-007-C07 | API-USG-07 | pytest | Proposed |
| TC-USG01-007-C08 | API-USG-08 | pytest | Proposed |

## US-USG01-008 - Licence management (on-premise): server rules

Type BE | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, the platform will warn administrators well before a licence expires. | TC-USG01-008-J01 (proposed), TC-USG01-008-P01 (proposed) | Proposed |
| USG01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, the platform will continue to serve existing documents read-only after expiry, and will say so clearly. | TC-USG01-008-J02 (proposed), TC-USG01-008-P02 (proposed) | Proposed |
| USG01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Licence management (on-premise) (BIL-05); when the caller uses it, a licence will be checkable without any connection to the internet. | TC-USG01-008-J03 (proposed), TC-USG01-008-P03 (proposed) | Proposed |
| USG01-008-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-USG01-008-S01 (proposed) | Proposed |
| USG01-008-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-USG01-008-S02 (proposed) | Proposed |
| USG01-008-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-USG01-008-S03 (proposed) | Proposed |
| USG01-008-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-USG01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-USG01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-USG01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-USG01-008-N04 | negative or error | The tenant asks for a feature that is not in its plan: the request is refused with a message that names the plan needed. | Proposed |
| TC-USG01-008-N05 | negative or error | A hard limit is reached: new requests are refused with the limit named and how to raise it, but work already accepted finishes. | Proposed |
| TC-USG01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-USG01-008-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (W29 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-USG01-008-C09 | API-USG-09 | pytest | Proposed |
| TC-USG01-008-C10 | API-USG-10 | pytest | Proposed |

## US-USG01-009 - Check access, input limits and audit of usage metering, plans, quotas and billing export end to end

Type INT | workflow W29, W30 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| USG01-009-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-USG01-009-S01 (proposed) | Proposed |
| USG01-009-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-USG01-009-S02 (proposed) | Proposed |
| USG01-009-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-USG01-009-S03 (proposed) | Proposed |
| USG01-009-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-USG01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-USG01-009-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-USG01-009-W01 | workflow | Journey W29, W30: the steps of the workflow that touch this story (end-to-end run of W29, W30) | Proposed |

