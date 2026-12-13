# Test cases - EPIC-IDN-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 15 |
| Acceptance criteria | 122 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 122 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 296 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-IDN01-001 - LGN-01 screen

Type FE | workflow W24, W25 | screens LGN-01

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-001-A01 | Given a signed-in user whose role is not in the access list of this screen (A3 Platform administrator, A4 Tenant administrator, A1 Consuming application (system), A2 Developer / integrator), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-001-S01 (proposed) | Proposed |
| IDN01-001-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-001-N01 | negative or error | State drawn: Sign-in failed | Proposed |
| TC-IDN01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-IDN01-001-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

## US-IDN01-002 - Users and Roles screen

Type FE | workflow W24, W25 | screens PADM-07

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-002-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Add user; then side panel with checks for the name, a valid e-mail and a duplicate e-mail. | TC-IDN01-002-J01 (proposed), TC-IDN01-002-E01 (proposed) | Proposed |
| IDN01-002-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Change role / Suspend access / Send the invitation again; then updates the user and says it is recorded. | TC-IDN01-002-J02 (proposed), TC-IDN01-002-E02 (proposed) | Proposed |
| IDN01-002-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Roles tab: New custom role; then side panel; name required; rights ticked; the role appears in the list. | TC-IDN01-002-J03 (proposed), TC-IDN01-002-E03 (proposed) | Proposed |
| IDN01-002-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Search, Role and Status filters, sort; then work on the sample users. | TC-IDN01-002-J04 (proposed), TC-IDN01-002-E04 (proposed) | Proposed |
| IDN01-002-A05 | Given the Users and Roles screen is open for an allowed role; then host role mapping (Tab): Maps each role of the consuming application to platform roles. | TC-IDN01-002-J05 (proposed), TC-IDN01-002-E05 (proposed) | Proposed |
| IDN01-002-A06 | Given the Users and Roles screen is open for an allowed role; then tenant picker (Selector): Platform administrator only: chooses which tenant's users are shown. | TC-IDN01-002-J06 (proposed), TC-IDN01-002-E06 (proposed) | Proposed |
| IDN01-002-A07 | Given the Users and Roles screen is open for an allowed role; then unmapped roles (Note): An unmapped host role gets only the minimum rights; a changed mapping applies at the next sign-in. | TC-IDN01-002-J07 (proposed), TC-IDN01-002-E07 (proposed) | Proposed |
| IDN01-002-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-002-S01 (proposed) | Proposed |
| IDN01-002-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-002-S02 (proposed) | Proposed |
| IDN01-002-A10 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-IDN01-002-S03 (proposed) | Proposed |
| IDN01-002-A11 | Given the Users and Roles screen is open for an allowed role; then session notice (Note): The confirm dialog for Change role and Suspend access says that the user's open sessions end immediately. | TC-IDN01-002-J08 (proposed), TC-IDN01-002-E08 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-IDN01-002-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-IDN01-002-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-002-C13 | API-ACC-13 | Playwright | Proposed |
| TC-IDN01-002-C14 | API-ACC-14 | Playwright | Proposed |
| TC-IDN01-002-C01 | API-ACC-01 | Playwright | Proposed |
| TC-IDN01-002-C02 | API-ACC-02 | Playwright | Proposed |
| TC-IDN01-002-C03 | API-ACC-03 | Playwright | Proposed |

## US-IDN01-003 - Sign-in and Application Keys screen

Type FE | workflow W24, W25 | screens PADM-08

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-003-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Tabs Application keys / Single sign-in; then switch tab. | TC-IDN01-003-J01 (proposed), TC-IDN01-003-E01 (proposed) | Proposed |
| IDN01-003-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: New key; then drawer with validation (name, duplicate, expiry date); then a drawer shows the secret once; afterwards only a masked value is shown. | TC-IDN01-003-J02 (proposed), TC-IDN01-003-E02 (proposed) | Proposed |
| IDN01-003-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Cancel key; then danger confirm, status becomes Cancelled. | TC-IDN01-003-J03 (proposed), TC-IDN01-003-E03 (proposed) | Proposed |
| IDN01-003-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Single sign-in Save / Test the connection; then validates issuer, certificate and attributes, saves, toast; test shows a toast. | TC-IDN01-003-J04 (proposed), TC-IDN01-003-E04 (proposed) | Proposed |
| IDN01-003-A05 | Given the Sign-in and Application Keys screen is open for an allowed role; then last used (Column): Shows when each key was last used. | TC-IDN01-003-J05 (proposed), TC-IDN01-003-E05 (proposed) | Proposed |
| IDN01-003-A06 | Given the Sign-in and Application Keys screen is open for an allowed role; then application name (Field): Keys are issued per tenant and per application. | TC-IDN01-003-J06 (proposed), TC-IDN01-003-E06 (proposed) | Proposed |
| IDN01-003-A07 | Given the Sign-in and Application Keys screen is open for an allowed role; then method (Choice): Access key, client credential or signed request. | TC-IDN01-003-J07 (proposed), TC-IDN01-003-E07 (proposed) | Proposed |
| IDN01-003-A08 | Given the Sign-in and Application Keys screen is open for an allowed role; then allowed operations and expiry (Fields): Optional list of operations and optional expiry date. | TC-IDN01-003-J08 (proposed), TC-IDN01-003-E08 (proposed) | Proposed |
| IDN01-003-A09 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-003-S01 (proposed) | Proposed |
| IDN01-003-A10 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-003-S02 (proposed) | Proposed |
| IDN01-003-A11 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-IDN01-003-S03 (proposed) | Proposed |
| IDN01-003-A12 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-IDN01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-003-N01 | negative or error | State drawn: Expired key | Proposed |
| TC-IDN01-003-N02 | negative or error | State drawn: Sign-in test failed | Proposed |
| TC-IDN01-003-V01 | validation | Application name: Keys are issued per tenant and per application. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-003-V02 | validation | Allowed operations and expiry: Optional list of operations and optional expiry date. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-003-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-003-C08 | API-ACC-08 | Playwright | Proposed |
| TC-IDN01-003-C04 | API-ACC-04 | Playwright | Proposed |
| TC-IDN01-003-C05 | API-ACC-05 | Playwright | Proposed |
| TC-IDN01-003-C06 | API-ACC-06 | Playwright | Proposed |
| TC-IDN01-003-C07 | API-ACC-07 | Playwright | Proposed |

## US-IDN01-004 - Security Settings screen

Type FE | workflow W24, W25 | screens PADM-09

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-004-A01 | Given Platform administrator (Full) is on the Security Settings screen, when they use: Encryption and secure-link lists; then editable; Save checks default lifetime is not longer than the longest. | TC-IDN01-004-J01 (proposed), TC-IDN01-004-E01 (proposed) | Proposed |
| IDN01-004-A02 | Given Platform administrator (Full) is on the Security Settings screen, when they use: Add address / Remove; then drawer with address or range validation and duplicate check; Remove asks to confirm. | TC-IDN01-004-J02 (proposed), TC-IDN01-004-E02 (proposed) | Proposed |
| IDN01-004-A03 | Given Platform administrator (Full) is on the Security Settings screen, when they use: Save; then if the list would not include the admin's own address a warning dialog offers Back or Save anyway. | TC-IDN01-004-J03 (proposed), TC-IDN01-004-E03 (proposed) | Proposed |
| IDN01-004-A04 | Given Platform administrator (Full) is on the Security Settings screen, when they use: Discard changes; then restores the saved settings. | TC-IDN01-004-J04 (proposed), TC-IDN01-004-E04 (proposed) | Proposed |
| IDN01-004-A05 | Given the Security Settings screen is open for an allowed role; then link lifetimes (Fields): Default and longest lifetime of signed download and preview links. | TC-IDN01-004-J05 (proposed), TC-IDN01-004-E05 (proposed) | Proposed |
| IDN01-004-A06 | Given the Security Settings screen is open for an allowed role; then link rules (Note): One item per link; expired or changed links refused; links can be cancelled and every use recorded. | TC-IDN01-004-J06 (proposed), TC-IDN01-004-E06 (proposed) | Proposed |
| IDN01-004-A07 | Given the Security Settings screen is open for an allowed role; then network allow-list (Table): Addresses or ranges that may reach the console or the interface. | TC-IDN01-004-J07 (proposed), TC-IDN01-004-E07 (proposed) | Proposed |
| IDN01-004-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-004-S01 (proposed) | Proposed |
| IDN01-004-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-004-S02 (proposed) | Proposed |
| IDN01-004-A10 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-IDN01-004-S03 (proposed) | Proposed |
| IDN01-004-A11 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-IDN01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-004-N01 | negative or error | State drawn: Blocked attempts | Proposed |
| TC-IDN01-004-V01 | validation | Encryption: Key rotation period and source; keys never appear in screens, logs or exports (FR-164.4). -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-004-V02 | validation | Link lifetimes: Default and longest lifetime of signed download and preview links. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-004-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-004-C15 | API-ACC-15 | Playwright | Proposed |
| TC-IDN01-004-C16 | API-ACC-16 | Playwright | Proposed |

## US-IDN01-005 - Users and Roles screen

Type FE | workflow W24, W25 | screens TADM-07

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-005-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Add user; then side panel with checks for the name, a valid e-mail and a duplicate e-mail. | TC-IDN01-005-J01 (proposed), TC-IDN01-005-E01 (proposed) | Proposed |
| IDN01-005-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Change role / Suspend access / Send the invitation again; then updates the user and says it is recorded. | TC-IDN01-005-J02 (proposed), TC-IDN01-005-E02 (proposed) | Proposed |
| IDN01-005-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Roles tab: New custom role; then side panel; name required; rights ticked; the role appears in the list. | TC-IDN01-005-J03 (proposed), TC-IDN01-005-E03 (proposed) | Proposed |
| IDN01-005-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Users and Roles screen, when they use: Search, Role and Status filters, sort; then work on the sample users. | TC-IDN01-005-J04 (proposed), TC-IDN01-005-E04 (proposed) | Proposed |
| IDN01-005-A05 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-005-S01 (proposed) | Proposed |
| IDN01-005-A06 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-005-S02 (proposed) | Proposed |
| IDN01-005-A07 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-IDN01-005-S03 (proposed) | Proposed |
| IDN01-005-A08 | Given the Users and Roles screen is open for an allowed role; then session notice (Note): The confirm dialog for Change role and Suspend access says that the user's open sessions end immediately. | TC-IDN01-005-J05 (proposed), TC-IDN01-005-E05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-005-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-IDN01-005-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-IDN01-005-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-005-C13 | API-ACC-13 | Playwright | Proposed |
| TC-IDN01-005-C14 | API-ACC-14 | Playwright | Proposed |
| TC-IDN01-005-C01 | API-ACC-01 | Playwright | Proposed |
| TC-IDN01-005-C02 | API-ACC-02 | Playwright | Proposed |
| TC-IDN01-005-C03 | API-ACC-03 | Playwright | Proposed |

## US-IDN01-006 - Sign-in and Application Keys screen

Type FE | workflow W24, W25 | screens TADM-08

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-006-A01 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Tabs Application keys / Single sign-in; then switch tab. | TC-IDN01-006-J01 (proposed), TC-IDN01-006-E01 (proposed) | Proposed |
| IDN01-006-A02 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: New key; then drawer with validation (name, duplicate, expiry date); then a drawer shows the secret once; afterwards only a masked value is shown. | TC-IDN01-006-J02 (proposed), TC-IDN01-006-E02 (proposed) | Proposed |
| IDN01-006-A03 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Cancel key; then danger confirm, status becomes Cancelled. | TC-IDN01-006-J03 (proposed), TC-IDN01-006-E03 (proposed) | Proposed |
| IDN01-006-A04 | Given Platform administrator (Full), Tenant administrator (Full) is on the Sign-in and Application Keys screen, when they use: Single sign-in Save / Test the connection; then validates issuer, certificate and attributes, saves, toast; test shows a toast. | TC-IDN01-006-J04 (proposed), TC-IDN01-006-E04 (proposed) | Proposed |
| IDN01-006-A05 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-006-S01 (proposed) | Proposed |
| IDN01-006-A06 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-006-S02 (proposed) | Proposed |
| IDN01-006-A07 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-IDN01-006-S03 (proposed) | Proposed |
| IDN01-006-A08 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-IDN01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-006-N01 | negative or error | State drawn: Expired key | Proposed |
| TC-IDN01-006-N02 | negative or error | State drawn: Sign-in test failed | Proposed |
| TC-IDN01-006-V01 | validation | Application name: Keys are issued per tenant and per application. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-006-V02 | validation | Allowed operations and expiry: Optional list of operations and optional expiry date. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-IDN01-006-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-006-C08 | API-ACC-08 | Playwright | Proposed |
| TC-IDN01-006-C04 | API-ACC-04 | Playwright | Proposed |
| TC-IDN01-006-C05 | API-ACC-05 | Playwright | Proposed |
| TC-IDN01-006-C06 | API-ACC-06 | Playwright | Proposed |
| TC-IDN01-006-C07 | API-ACC-07 | Playwright | Proposed |

## US-IDN01-007 - Application authentication: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-007-A01 | Given a signed-in user whose role is not in the access list of this screen (A3 Platform administrator, A4 Tenant administrator, A1 Consuming application (system), A2 Developer / integrator), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-007-S01 (proposed) | Proposed |
| IDN01-007-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-007-S02 (proposed) | Proposed |
| IDN01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Application authentication (SEC-01); when the caller uses it, the platform will refuse any request that carries no valid proof of identity and will say which check failed without revealing secrets. | TC-IDN01-007-J01 (proposed), TC-IDN01-007-P01 (proposed) | Proposed |
| IDN01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Application authentication (SEC-01); when the caller uses it, a key will belong to one tenant, will be shown in full only once at creation, and will be revocable at any time. | TC-IDN01-007-J02 (proposed), TC-IDN01-007-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-007-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-007-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-007-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-007-C17 | API-ACC-17 | pytest | Proposed |

## US-IDN01-008 - User identity federation: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-008-S01 (proposed) | Proposed |
| IDN01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-008-S02 (proposed) | Proposed |
| IDN01-008-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-IDN01-008-S03 (proposed) | Proposed |
| IDN01-008-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-IDN01-008-S04 (proposed) | Proposed |
| IDN01-008-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-IDN01-008-S05 (proposed) | Proposed |
| IDN01-008-A06 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-IDN01-008-S06 (proposed) | Proposed |
| IDN01-008-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-008-S07 (proposed) | Proposed |
| IDN01-008-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-008-S08 (proposed) | Proposed |
| IDN01-008-A09 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-IDN01-008-S09 (proposed) | Proposed |
| IDN01-008-A10 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-IDN01-008-S10 (proposed) | Proposed |
| IDN01-008-A11 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-IDN01-008-S11 (proposed) | Proposed |
| IDN01-008-A12 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-IDN01-008-S12 (proposed) | Proposed |
| IDN01-008-A13 | Given the pre-requisites of section 7 are met and the caller has the right to use User identity federation (SEC-02); when the caller uses it, the platform will accept users signed in to the host application by passing their identity token through (SEC-02). | TC-IDN01-008-J01 (proposed), TC-IDN01-008-P01 (proposed) | Proposed |
| IDN01-008-A14 | Given the pre-requisites of section 7 are met and the caller has the right to use User identity federation (SEC-02); when the caller uses it, the platform will accept an identity token only if it is correctly signed, not expired and issued for the right tenant. | TC-IDN01-008-J02 (proposed), TC-IDN01-008-P02 (proposed) | Proposed |
| IDN01-008-A15 | Given the pre-requisites of section 7 are met and the caller has the right to use User identity federation (SEC-02); when the caller uses it, each sign-in will be recorded with the user, the method and the result. | TC-IDN01-008-J03 (proposed), TC-IDN01-008-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-008-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-008-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-008-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-008-C18 | API-ACC-18 | pytest | Proposed |
| TC-IDN01-008-C15 | API-ACC-15 | pytest | Proposed |
| TC-IDN01-008-C16 | API-ACC-16 | pytest | Proposed |

## US-IDN01-009 - Role-based access control: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-009-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-009-S01 (proposed) | Proposed |
| IDN01-009-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-009-S02 (proposed) | Proposed |
| IDN01-009-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-IDN01-009-S03 (proposed) | Proposed |
| IDN01-009-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-IDN01-009-S04 (proposed) | Proposed |
| IDN01-009-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-IDN01-009-S05 (proposed) | Proposed |
| IDN01-009-A06 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full), Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-009-S06 (proposed) | Proposed |
| IDN01-009-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-009-S07 (proposed) | Proposed |
| IDN01-009-A08 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-IDN01-009-S08 (proposed) | Proposed |
| IDN01-009-A09 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-IDN01-009-S09 (proposed) | Proposed |
| IDN01-009-A10 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-IDN01-009-S10 (proposed) | Proposed |
| IDN01-009-A11 | Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, the platform will let a tenant administrator create custom roles from a list of available rights (SEC-03). | TC-IDN01-009-J01 (proposed), TC-IDN01-009-P01 (proposed) | Proposed |
| IDN01-009-A12 | Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, a person will not be able to give another person more rights than they hold themselves. | TC-IDN01-009-J02 (proposed), TC-IDN01-009-P02 (proposed) | Proposed |
| IDN01-009-A13 | Given the pre-requisites of section 7 are met and the caller has the right to use Role-based access control (SEC-03); when the caller uses it, changes to roles and role assignments will be recorded in the audit trail. | TC-IDN01-009-J03 (proposed), TC-IDN01-009-P03 (proposed) | Proposed |
| IDN01-009-A14 | Given a role removed from a user, a changed role set or a suspended access, when the change is saved, then every open session of the user ends at once through the shared session-end function and an audit entry is written. | TC-IDN01-009-S11 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-009-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-009-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-009-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-009-C04 | API-ACC-04 | pytest | Proposed |
| TC-IDN01-009-C05 | API-ACC-05 | pytest | Proposed |
| TC-IDN01-009-C06 | API-ACC-06 | pytest | Proposed |
| TC-IDN01-009-C07 | API-ACC-07 | pytest | Proposed |
| TC-IDN01-009-C01 | API-ACC-01 | pytest | Proposed |
| TC-IDN01-009-C02 | API-ACC-02 | pytest | Proposed |
| TC-IDN01-009-C03 | API-ACC-03 | pytest | Proposed |

## US-IDN01-010 - Fine-grained permissions: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Fine-grained permissions (SEC-04); when the caller uses it, the platform will let permissions be set on a collection, a document, a version and a section (SEC-04). | TC-IDN01-010-J01 (proposed), TC-IDN01-010-P01 (proposed) | Proposed |
| IDN01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Fine-grained permissions (SEC-04); when the caller uses it, a permission set at a lower level will be able to narrow or widen the access given at the level above, by clear rules. | TC-IDN01-010-J02 (proposed), TC-IDN01-010-P02 (proposed) | Proposed |
| IDN01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Fine-grained permissions (SEC-04); when the caller uses it, search, comparison and export will respect these permissions and never reveal restricted text. | TC-IDN01-010-J03 (proposed), TC-IDN01-010-P03 (proposed) | Proposed |
| IDN01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Fine-grained permissions (SEC-04); when the caller uses it, the platform will show an administrator who can reach a given item and why. | TC-IDN01-010-J04 (proposed), TC-IDN01-010-P04 (proposed) | Proposed |
| IDN01-010-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-IDN01-010-S01 (proposed) | Proposed |
| IDN01-010-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-IDN01-010-S02 (proposed) | Proposed |
| IDN01-010-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-IDN01-010-S03 (proposed) | Proposed |
| IDN01-010-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-IDN01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-010-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-010-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-010-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-010-C08 | API-ACC-08 | pytest | Proposed |

## US-IDN01-011 - Map host roles: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Map host roles (SEC-05); when the caller uses it, the platform will apply a changed mapping at the next sign-in of each user. | TC-IDN01-011-J01 (proposed), TC-IDN01-011-P01 (proposed) | Proposed |
| IDN01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Map host roles (SEC-05); when the caller uses it, the mapping will be kept separately for each tenant. | TC-IDN01-011-J02 (proposed), TC-IDN01-011-P02 (proposed) | Proposed |
| IDN01-011-A03 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-IDN01-011-S01 (proposed) | Proposed |
| IDN01-011-A04 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-IDN01-011-S02 (proposed) | Proposed |
| IDN01-011-A05 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-IDN01-011-S03 (proposed) | Proposed |
| IDN01-011-A06 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-IDN01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-011-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-011-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-011-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-011-C13 | API-ACC-13 | pytest | Proposed |
| TC-IDN01-011-C14 | API-ACC-14 | pytest | Proposed |

## US-IDN01-012 - Encryption: platform rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-012-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-IDN01-012-S01 (proposed) | Proposed |
| IDN01-012-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-IDN01-012-S02 (proposed) | Proposed |
| IDN01-012-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-IDN01-012-S03 (proposed) | Proposed |
| IDN01-012-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-IDN01-012-S04 (proposed) | Proposed |
| IDN01-012-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-IDN01-012-S05 (proposed) | Proposed |
| IDN01-012-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-IDN01-012-S06 (proposed) | Proposed |
| IDN01-012-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, the platform will encrypt all data sent to and from the platform (SEC-06). | TC-IDN01-012-J01 (proposed), TC-IDN01-012-P01 (proposed) | Proposed |
| IDN01-012-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, the platform will encrypt all stored documents, outputs and records (SEC-06). | TC-IDN01-012-J02 (proposed), TC-IDN01-012-P02 (proposed) | Proposed |
| IDN01-012-A09 | Given the pre-requisites of section 7 are met and the caller has the right to use Encryption (SEC-06); when the caller uses it, keys will never appear in logs, screens or exported files. | TC-IDN01-012-J03 (proposed), TC-IDN01-012-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-012-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-012-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-012-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-012-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-012-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-012-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-012-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

## US-IDN01-013 - Secure links: server rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-013-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure links (SEC-07); when the caller uses it, the platform will refuse a link that has expired or has been altered, and will say which. | TC-IDN01-013-J01 (proposed), TC-IDN01-013-P01 (proposed) | Proposed |
| IDN01-013-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure links (SEC-07); when the caller uses it, the platform will let an authorised user cancel a link before it expires. | TC-IDN01-013-J02 (proposed), TC-IDN01-013-P02 (proposed) | Proposed |
| IDN01-013-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Secure links (SEC-07); when the caller uses it, each use of a link will be recorded in the audit trail. | TC-IDN01-013-J03 (proposed), TC-IDN01-013-P03 (proposed) | Proposed |
| IDN01-013-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-IDN01-013-S01 (proposed) | Proposed |
| IDN01-013-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-IDN01-013-S02 (proposed) | Proposed |
| IDN01-013-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-IDN01-013-S03 (proposed) | Proposed |
| IDN01-013-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-IDN01-013-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-013-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-013-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-013-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-013-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-013-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-013-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-013-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-IDN01-013-C34 | API-DOC-34 | pytest | Proposed |
| TC-IDN01-013-C35 | API-DOC-35 | pytest | Proposed |

## US-IDN01-014 - IP allow-listing & network controls: platform rules

Type BE | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-014-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use IP allow-listing & network controls (SEC-08); when the caller uses it, the platform will refuse requests from other addresses even when the sign-in proof is valid. | TC-IDN01-014-J01 (proposed), TC-IDN01-014-P01 (proposed) | Proposed |
| IDN01-014-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use IP allow-listing & network controls (SEC-08); when the caller uses it, the platform will warn an administrator before saving a list that would block their own current address. | TC-IDN01-014-J02 (proposed), TC-IDN01-014-P02 (proposed) | Proposed |
| IDN01-014-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use IP allow-listing & network controls (SEC-08); when the caller uses it, every refused request will be recorded with the address and the time. | TC-IDN01-014-J03 (proposed), TC-IDN01-014-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-014-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-IDN01-014-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-IDN01-014-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-IDN01-014-N04 | negative or error | The administrator tries to give a right they do not hold. The platform refuses and says so. | Proposed |
| TC-IDN01-014-N05 | negative or error | The person should only reach one collection. The administrator narrows access to that collection. | Proposed |
| TC-IDN01-014-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-IDN01-014-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (W24 server-side steps) | Proposed |

## US-IDN01-015 - Check access, input limits and audit of sign-in, users, roles, keys and security settings end to end

Type INT | workflow W24, W25 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| IDN01-015-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-IDN01-015-S01 (proposed) | Proposed |
| IDN01-015-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-IDN01-015-S02 (proposed) | Proposed |
| IDN01-015-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-IDN01-015-S03 (proposed) | Proposed |
| IDN01-015-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-IDN01-015-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-IDN01-015-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-IDN01-015-W01 | workflow | Journey W24, W25: the steps of the workflow that touch this story (end-to-end run of W24, W25) | Proposed |
