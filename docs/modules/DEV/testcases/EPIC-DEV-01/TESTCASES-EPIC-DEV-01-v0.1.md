# Test cases - EPIC-DEV-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 12 |
| Acceptance criteria | 75 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 75 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 213 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-DEV01-001 - Developer Portal screen

Type FE | workflow W21, W33 | screens PADM-20

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-001-A01 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: Tabs Guides / Sandbox; then switches tab. | TC-DEV01-001-J01 (proposed), TC-DEV01-001-E01 (proposed) | Proposed |
| DEV01-001-A02 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: New guide / Edit; then drawer with validation; saves; highlights; audit row. | TC-DEV01-001-J02 (proposed), TC-DEV01-001-E02 (proposed) | Proposed |
| DEV01-001-A03 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: Published toggle; then publish or unpublish a guide; audit row. | TC-DEV01-001-J03 (proposed), TC-DEV01-001-E03 (proposed) | Proposed |
| DEV01-001-A04 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: Row menu > Delete guide; then confirm, removes. | TC-DEV01-001-J04 (proposed), TC-DEV01-001-E04 (proposed) | Proposed |
| DEV01-001-A05 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: Reset now; then confirm, records reset time, audit row. | TC-DEV01-001-J05 (proposed), TC-DEV01-001-E05 (proposed) | Proposed |
| DEV01-001-A06 | Given Platform administrator (Full) is on the Developer Portal screen, when they use: Who may see the portal toggles; then confirm for public; audit row. | TC-DEV01-001-J06 (proposed), TC-DEV01-001-E06 (proposed) | Proposed |
| DEV01-001-A07 | Given the Developer Portal screen is open for an allowed role; then applies to (Column): The platform version each guide applies to. | TC-DEV01-001-J07 (proposed), TC-DEV01-001-E07 (proposed) | Proposed |
| DEV01-001-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DEV01-001-S01 (proposed) | Proposed |
| DEV01-001-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DEV01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-001-N01 | negative or error | State drawn: Empty guides list | Proposed |
| TC-DEV01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-DEV01-001-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-001-C02 | API-DEV-02 | Playwright | Proposed |
| TC-DEV01-001-C05 | API-DEV-05 | Playwright | Proposed |
| TC-DEV01-001-C06 | API-DEV-06 | Playwright | Proposed |
| TC-DEV01-001-C07 | API-DEV-07 | Playwright | Proposed |
| TC-DEV01-001-C01 | API-DEV-01 | Playwright | Proposed |

## US-DEV01-002 - API Versions and Limits screen

Type FE | workflow W21, W33 | screens PADM-21

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-002-A01 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Tabs Versions / Rate limits; then switch tab. | TC-DEV01-002-J01 (proposed), TC-DEV01-002-E01 (proposed) | Proposed |
| DEV01-002-A02 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Add a version; then drawer with version name (format and duplicate checks); optionally makes it current, with a confirm that deprecates the old one; toast and highlighted row. | TC-DEV01-002-J02 (proposed), TC-DEV01-002-E02 (proposed) | Proposed |
| DEV01-002-A03 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Change log; then drawer with sample change-log entries. | TC-DEV01-002-J03 (proposed), TC-DEV01-002-E03 (proposed) | Proposed |
| DEV01-002-A04 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Row menu > Deprecate this version; then confirm, then status Deprecated with end date from the support period. | TC-DEV01-002-J04 (proposed), TC-DEV01-002-E04 (proposed) | Proposed |
| DEV01-002-A05 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Minimum support period; then dropdown; saved with toast. | TC-DEV01-002-J05 (proposed), TC-DEV01-002-E05 (proposed) | Proposed |
| DEV01-002-A06 | Given Platform administrator (Full) is on the API Versions and Limits screen, when they use: Rate limits > Edit; then drawer with per-minute and per-day validation; saved with toast. | TC-DEV01-002-J06 (proposed), TC-DEV01-002-E06 (proposed) | Proposed |
| DEV01-002-A07 | Given the API Versions and Limits screen is open for an allowed role; then ends (Column): The end date of a deprecated version. | TC-DEV01-002-J07 (proposed), TC-DEV01-002-E07 (proposed) | Proposed |
| DEV01-002-A08 | Given the API Versions and Limits screen is open for an allowed role; then deprecation policy (Field): How long an old version is supported. | TC-DEV01-002-J08 (proposed), TC-DEV01-002-E08 (proposed) | Proposed |
| DEV01-002-A09 | Given the API Versions and Limits screen is open for an allowed role; then headers and repeats (Note): Every response shows the limit and what is left; a repeated request is carried out once. | TC-DEV01-002-J09 (proposed), TC-DEV01-002-E09 (proposed) | Proposed |
| DEV01-002-A10 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DEV01-002-S01 (proposed) | Proposed |
| DEV01-002-A11 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DEV01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-DEV01-002-V01 | validation | Deprecation policy: How long an old version is supported. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-DEV01-002-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-002-C03 | API-DEV-03 | Playwright | Proposed |
| TC-DEV01-002-C04 | API-DEV-04 | Playwright | Proposed |

## US-DEV01-003 - Language SDKs: platform rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Language SDKs (DEV-01); when the caller uses it, the platform will provide client SDKs, starting with Python and JavaScript/TypeScript, which fit the platform's own stack (DEV-01). | TC-DEV01-003-J01 (proposed), TC-DEV01-003-P01 (proposed) | Proposed |
| DEV01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Language SDKs (DEV-01); when the caller uses it, the platform will then provide SDKs for other languages, in an order agreed with the customer (DEV-01). | TC-DEV01-003-J02 (proposed), TC-DEV01-003-P02 (proposed) | Proposed |
| DEV01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Language SDKs (DEV-01); when the caller uses it, every SDK will offer the same operations, names and behaviour as the REST operations it wraps. | TC-DEV01-003-J03 (proposed), TC-DEV01-003-P03 (proposed) | Proposed |
| DEV01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Language SDKs (DEV-01); when the caller uses it, every SDK will be versioned and will state which platform versions it works with. | TC-DEV01-003-J04 (proposed), TC-DEV01-003-P04 (proposed) | Proposed |
| DEV01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Language SDKs (DEV-01); when the caller uses it, the SDKs will be delivered after the REST operations and the administration console, as the third step of the first stream. | TC-DEV01-003-J05 (proposed), TC-DEV01-003-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-003-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-003-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-003-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

## US-DEV01-004 - REST API: platform rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use REST API (DEV-02); when the caller uses it, the platform will provide a documented, versioned REST API that covers every feature of the platform (DEV-02). | TC-DEV01-004-J01 (proposed), TC-DEV01-004-P01 (proposed) | Proposed |
| DEV01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use REST API (DEV-02); when the caller uses it, the platform will publish an OpenAPI specification that describes every request and response (DEV-02). | TC-DEV01-004-J02 (proposed), TC-DEV01-004-P02 (proposed) | Proposed |
| DEV01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use REST API (DEV-02); when the caller uses it, every response will use a consistent format, including a consistent form for errors with a reason and a code. | TC-DEV01-004-J03 (proposed), TC-DEV01-004-P03 (proposed) | Proposed |
| DEV01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use REST API (DEV-02); when the caller uses it, long lists will be returned in pages, with a clear way to ask for the next page. | TC-DEV01-004-J04 (proposed), TC-DEV01-004-P04 (proposed) | Proposed |
| DEV01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use REST API (DEV-02); when the caller uses it, every request will be limited to the tenant it is authorised for. | TC-DEV01-004-J05 (proposed), TC-DEV01-004-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-004-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-004-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-004-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

## US-DEV01-005 - Embeddable UI components: platform rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Embeddable UI components (DEV-03); when the caller uses it, the platform will provide an upload widget, a structure editor, a viewer and a feedback panel as embeddable web components (DEV-03). | TC-DEV01-005-J01 (proposed), TC-DEV01-005-P01 (proposed) | Proposed |
| DEV01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Embeddable UI components (DEV-03); when the caller uses it, each component will work with the platform's REST operations and the signed-in user's permissions. | TC-DEV01-005-J02 (proposed), TC-DEV01-005-P02 (proposed) | Proposed |
| DEV01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Embeddable UI components (DEV-03); when the caller uses it, the host application will be able to adjust the colours, fonts and wording of a component to match its own look. | TC-DEV01-005-J03 (proposed), TC-DEV01-005-P03 (proposed) | Proposed |
| DEV01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Embeddable UI components (DEV-03); when the caller uses it, the components will be delivered in the client-side stream, after the REST operations, the administration console and the SDKs. | TC-DEV01-005-J04 (proposed), TC-DEV01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-005-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-005-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-005-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

## US-DEV01-006 - Embedded / in-process mode: platform rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Embedded / in-process mode (DEV-04); when the caller uses it, the platform will allow the core extraction to be used as a library inside an application, without a server, where licensing allows (DEV-04). | TC-DEV01-006-J01 (proposed), TC-DEV01-006-P01 (proposed) | Proposed |
| DEV01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Embedded / in-process mode (DEV-04); when the caller uses it, the embedded mode will give the same results for the same document as the server mode. | TC-DEV01-006-J02 (proposed), TC-DEV01-006-P02 (proposed) | Proposed |
| DEV01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Embedded / in-process mode (DEV-04); when the caller uses it, the platform will state which capabilities are available in the embedded mode and which need the server. | TC-DEV01-006-J03 (proposed), TC-DEV01-006-P03 (proposed) | Proposed |
| DEV01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Embedded / in-process mode (DEV-04); when the caller uses it, the library will work without an internet connection, in line with the offline deployment principle. | TC-DEV01-006-J04 (proposed), TC-DEV01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-006-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-006-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-006-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

## US-DEV01-007 - API keys & OAuth clients: server rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use API keys & OAuth clients (DEV-05); when the caller uses it, a tenant will be able to create and cancel credentials, as API keys and OAuth clients, for itself without help from the solution provider (DEV-05). | TC-DEV01-007-J01 (proposed), TC-DEV01-007-P01 (proposed) | Proposed |
| DEV01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use API keys & OAuth clients (DEV-05); when the caller uses it, credentials will be issued per tenant and per application (DEV-05). | TC-DEV01-007-J02 (proposed), TC-DEV01-007-P02 (proposed) | Proposed |
| DEV01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use API keys & OAuth clients (DEV-05); when the caller uses it, a secret will be shown once when it is created and will never be shown again. | TC-DEV01-007-J03 (proposed), TC-DEV01-007-P03 (proposed) | Proposed |
| DEV01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use API keys & OAuth clients (DEV-05); when the caller uses it, each credential will carry limits on what it may do and will be cancellable at once. | TC-DEV01-007-J04 (proposed), TC-DEV01-007-P04 (proposed) | Proposed |
| DEV01-007-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use API keys & OAuth clients (DEV-05); when the caller uses it, the last-used time of each credential will be recorded and shown to the administrator. | TC-DEV01-007-J05 (proposed), TC-DEV01-007-P05 (proposed) | Proposed |
| DEV01-007-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DEV01-007-S01 (proposed) | Proposed |
| DEV01-007-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DEV01-007-S02 (proposed) | Proposed |
| DEV01-007-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DEV01-007-S03 (proposed) | Proposed |
| DEV01-007-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DEV01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-007-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-007-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-007-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-007-C09 | API-ACC-09 | pytest | Proposed |
| TC-DEV01-007-C10 | API-ACC-10 | pytest | Proposed |
| TC-DEV01-007-C12 | API-ACC-12 | pytest | Proposed |
| TC-DEV01-007-C11 | API-ACC-11 | pytest | Proposed |
| TC-DEV01-007-C05 | API-DEV-05 | pytest | Proposed |
| TC-DEV01-007-C06 | API-DEV-06 | pytest | Proposed |
| TC-DEV01-007-C07 | API-DEV-07 | pytest | Proposed |

## US-DEV01-008 - Developer portal & docs: server rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DEV01-008-S01 (proposed) | Proposed |
| DEV01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DEV01-008-S02 (proposed) | Proposed |
| DEV01-008-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-DEV01-008-S03 (proposed) | Proposed |
| DEV01-008-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-DEV01-008-S04 (proposed) | Proposed |
| DEV01-008-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-DEV01-008-S05 (proposed) | Proposed |
| DEV01-008-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Developer portal & docs (DEV-06); when the caller uses it, the portal will show which version of the platform each guide applies to. | TC-DEV01-008-J01 (proposed), TC-DEV01-008-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-008-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-008-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-008-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-008-C03 | API-DEV-03 | pytest | Proposed |
| TC-DEV01-008-C04 | API-DEV-04 | pytest | Proposed |

## US-DEV01-009 - API versioning & backward compatibility: server rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-009-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-DEV01-009-S01 (proposed) | Proposed |
| DEV01-009-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-DEV01-009-S02 (proposed) | Proposed |
| DEV01-009-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-DEV01-009-S03 (proposed) | Proposed |
| DEV01-009-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-DEV01-009-S04 (proposed) | Proposed |
| DEV01-009-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-DEV01-009-S05 (proposed) | Proposed |
| DEV01-009-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use API versioning & backward compatibility (DEV-07); when the caller uses it, a response to an old version will carry a notice of its coming end date. | TC-DEV01-009-J01 (proposed), TC-DEV01-009-P01 (proposed) | Proposed |
| DEV01-009-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use API versioning & backward compatibility (DEV-07); when the caller uses it, the platform will list changes between versions in a published change log. | TC-DEV01-009-J02 (proposed), TC-DEV01-009-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-009-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-009-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-009-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-009-C01 | API-DEV-01 | pytest | Proposed |

## US-DEV01-010 - CLI tool: platform rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use CLI tool (DEV-08); when the caller uses it, the platform will provide a command-line tool for batch jobs, testing and administration (DEV-08). | TC-DEV01-010-J01 (proposed), TC-DEV01-010-P01 (proposed) | Proposed |
| DEV01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use CLI tool (DEV-08); when the caller uses it, the tool will use the same REST operations and credentials as every other consumer. | TC-DEV01-010-J02 (proposed), TC-DEV01-010-P02 (proposed) | Proposed |
| DEV01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use CLI tool (DEV-08); when the caller uses it, the tool will print results in a form that a person can read and in a form that a program can read. | TC-DEV01-010-J03 (proposed), TC-DEV01-010-P03 (proposed) | Proposed |
| DEV01-010-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use CLI tool (DEV-08); when the caller uses it, a command that fails will end with a clear message and a code that scripts can test. | TC-DEV01-010-J04 (proposed), TC-DEV01-010-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-010-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-010-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-010-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

## US-DEV01-011 - Idempotency & rate-limit headers: server rules

Type BE | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, a request refused because of a limit will say when the caller may try again. | TC-DEV01-011-J01 (proposed), TC-DEV01-011-P01 (proposed) | Proposed |
| DEV01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, a repeated request will return the original answer for a period set by the platform. | TC-DEV01-011-J02 (proposed), TC-DEV01-011-P02 (proposed) | Proposed |
| DEV01-011-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Idempotency & rate-limit headers (DEV-09); when the caller uses it, limits will be applied per tenant and per credential, and will follow the tenant's plan. | TC-DEV01-011-J03 (proposed), TC-DEV01-011-P03 (proposed) | Proposed |
| DEV01-011-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DEV01-011-S01 (proposed) | Proposed |
| DEV01-011-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DEV01-011-S02 (proposed) | Proposed |
| DEV01-011-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DEV01-011-S03 (proposed) | Proposed |
| DEV01-011-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DEV01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-DEV01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-DEV01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-DEV01-011-N04 | negative or error | The sandbox has been reset on its schedule and sample data is gone. The developer uploads the sample again. | Proposed |
| TC-DEV01-011-N05 | negative or error | The credential is lost or its secret was not saved. The administrator cancels it and creates a new one. | Proposed |
| TC-DEV01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-DEV01-011-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (W21 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-DEV01-011-C02 | API-DEV-02 | pytest | Proposed |

## US-DEV01-012 - Check access, input limits and audit of developer portal, api versions, limits and oauth clients end to end

Type INT | workflow W21, W33 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| DEV01-012-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-DEV01-012-S01 (proposed) | Proposed |
| DEV01-012-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-DEV01-012-S02 (proposed) | Proposed |
| DEV01-012-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-DEV01-012-S03 (proposed) | Proposed |
| DEV01-012-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-DEV01-012-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-DEV01-012-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-DEV01-012-W01 | workflow | Journey W21, W33: the steps of the workflow that touch this story (end-to-end run of W21, W33) | Proposed |

