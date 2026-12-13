# Test cases - EPIC-AIG-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 13 |
| Acceptance criteria | 86 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 86 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 241 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-AIG01-001 - AI Providers and Routing screen

Type FE | workflow W26, W27, W34 | screens PADM-10

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-001-A01 | Given Platform administrator (Full) is on the AI Providers and Routing screen, when they use: Add provider; then opens a form (provider, where it runs, credential); credential required for outside providers, duplicates refused; new provider appears highlighted. | TC-AIG01-001-J01 (proposed), TC-AIG01-001-E01 (proposed) | Proposed |
| AIG01-001-A02 | Given Platform administrator (Full) is on the AI Providers and Routing screen, when they use: Test / Switch off / Switch on / Remove provider; then test marks the provider healthy; switching off asks to confirm and warns about tasks using it; remove is refused while routing uses it. | TC-AIG01-001-J02 (proposed), TC-AIG01-001-E02 (proposed) | Proposed |
| AIG01-001-A03 | Given Platform administrator (Full) is on the AI Providers and Routing screen, when they use: Tabs Providers / Routing and fall-back; then switch the list; provider columns are sortable. | TC-AIG01-001-J03 (proposed), TC-AIG01-001-E03 (proposed) | Proposed |
| AIG01-001-A04 | Given Platform administrator (Full) is on the AI Providers and Routing screen, when they use: Edit (routing); then choose first choice, backup and a tenant with no fall-back; same provider for both is refused; saved row is highlighted. | TC-AIG01-001-J04 (proposed), TC-AIG01-001-E04 (proposed) | Proposed |
| AIG01-001-A05 | Given the AI Providers and Routing screen is open for an allowed role; then where it runs (Column): Shows whether a model is hosted by a provider or runs inside the customer's network. | TC-AIG01-001-J05 (proposed), TC-AIG01-001-E05 (proposed) | Proposed |
| AIG01-001-A06 | Given the AI Providers and Routing screen is open for an allowed role; then no fall-back (Column): Marks tasks that must never move to another provider. | TC-AIG01-001-J06 (proposed), TC-AIG01-001-E06 (proposed) | Proposed |
| AIG01-001-A07 | Given the AI Providers and Routing screen is open for an allowed role; then private model (Note): A private model is reached without sending any text outside the customer's network. | TC-AIG01-001-J07 (proposed), TC-AIG01-001-E07 (proposed) | Proposed |
| AIG01-001-A08 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-001-S01 (proposed) | Proposed |
| AIG01-001-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-001-N01 | negative or error | Add provider - Opens a form (provider, where it runs, credential); credential required for outside providers, duplicates refused; new provider appears highlighted. | Proposed |
| TC-AIG01-001-N02 | negative or error | Test / Switch off / Switch on / Remove provider - Test marks the provider healthy; switching off asks to confirm and warns about tasks using it; remove is refused while routing uses it. | Proposed |
| TC-AIG01-001-N03 | negative or error | Edit (routing) - Choose first choice, backup and a tenant with no fall-back; same provider for both is refused; saved row is highlighted. | Proposed |
| TC-AIG01-001-N04 | negative or error | State drawn: Test connection failed | Proposed |
| TC-AIG01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-AIG01-001-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-001-C01 | API-AIG-01 | Playwright | Proposed |
| TC-AIG01-001-C02 | API-AIG-02 | Playwright | Proposed |
| TC-AIG01-001-C03 | API-AIG-03 | Playwright | Proposed |
| TC-AIG01-001-C04 | API-AIG-04 | Playwright | Proposed |
| TC-AIG01-001-C05 | API-AIG-05 | Playwright | Proposed |

## US-AIG01-002 - Prompt Library screen

Type FE | workflow W26, W27, W34 | screens PADM-11

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-002-A01 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: New prompt; then form (task, document type, instruction) with validation and duplicate check; saved as draft v1. | TC-AIG01-002-J01 (proposed), TC-AIG01-002-E01 (proposed) | Proposed |
| AIG01-002-A02 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: Open; then opens the version history of the prompt. | TC-AIG01-002-J02 (proposed), TC-AIG01-002-E02 (proposed) | Proposed |
| AIG01-002-A03 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: Approve for use; then approves the newest draft and puts it in use; says so when already approved. | TC-AIG01-002-J03 (proposed), TC-AIG01-002-E03 (proposed) | Proposed |
| AIG01-002-A04 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: Compare versions; then pick two versions and see their instruction text side by side. | TC-AIG01-002-J04 (proposed), TC-AIG01-002-E04 (proposed) | Proposed |
| AIG01-002-A05 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: Switch back / View text / Edit instruction; then switch back asks to confirm and puts an earlier version in use; Edit instruction saves a new draft version. | TC-AIG01-002-J05 (proposed), TC-AIG01-002-E05 (proposed) | Proposed |
| AIG01-002-A06 | Given Platform administrator (Full) is on the Prompt Library screen, when they use: Repair attempts Save; then validates 0 to 5 and saves. | TC-AIG01-002-J06 (proposed), TC-AIG01-002-E06 (proposed) | Proposed |
| AIG01-002-A07 | Given the Prompt Library screen is open for an allowed role; then source (Column): Shows whether a prompt is shared by the platform or owned by a tenant. | TC-AIG01-002-J07 (proposed), TC-AIG01-002-E07 (proposed) | Proposed |
| AIG01-002-A08 | Given the Prompt Library screen is open for an allowed role; then approval (Note): A new version needs approval before live documents use it. | TC-AIG01-002-J08 (proposed), TC-AIG01-002-E08 (proposed) | Proposed |
| AIG01-002-A09 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-002-S01 (proposed) | Proposed |
| AIG01-002-A10 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-002-N01 | negative or error | Approve for use - Approves the newest draft and puts it in use; says so when already approved. | Proposed |
| TC-AIG01-002-V01 | validation | Repair attempts: How many times the platform asks the model to correct an answer in the wrong shape. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-AIG01-002-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-002-C11 | API-AIG-11 | Playwright | Proposed |
| TC-AIG01-002-C15 | API-AIG-15 | Playwright | Proposed |
| TC-AIG01-002-C16 | API-AIG-16 | Playwright | Proposed |
| TC-AIG01-002-C06 | API-AIG-06 | Playwright | Proposed |
| TC-AIG01-002-C07 | API-AIG-07 | Playwright | Proposed |

## US-AIG01-003 - AI Cost, Cache and Quality screen

Type FE | workflow W26, W27, W34 | screens PADM-12

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-003-A01 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Tabs Cost / Cache / Quality / Guardrails; then switch the view. | TC-AIG01-003-J01 (proposed), TC-AIG01-003-E01 (proposed) | Proposed |
| AIG01-003-A02 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Tenant filter, Cache tile; then filters cost rows and totals; the cache tile opens the Cache tab. | TC-AIG01-003-J02 (proposed), TC-AIG01-003-E02 (proposed) | Proposed |
| AIG01-003-A03 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Usage and billing; then goes to Usage and Billing Export. | TC-AIG01-003-J03 (proposed), TC-AIG01-003-E03 (proposed) | Proposed |
| AIG01-003-A04 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Price tables; then opens a read-only price list (marked as proposal). | TC-AIG01-003-J04 (proposed), TC-AIG01-003-E04 (proposed) | Proposed |
| AIG01-003-A05 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Cache settings Save; then retention and marking toggle with unsaved-changes marker; save toasts. | TC-AIG01-003-J05 (proposed), TC-AIG01-003-E05 (proposed) | Proposed |
| AIG01-003-A06 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Run a set / Run; then runs a golden set; accuracy, before and result update. | TC-AIG01-003-J06 (proposed), TC-AIG01-003-E06 (proposed) | Proposed |
| AIG01-003-A07 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Audit trail (guardrails); then goes to the Audit Trail. | TC-AIG01-003-J07 (proposed), TC-AIG01-003-E07 (proposed) | Proposed |
| AIG01-003-A08 | Given Platform administrator (Full) is on the AI Cost, Cache and Quality screen, when they use: Export; then toast: the report would be downloaded as a spreadsheet. | TC-AIG01-003-J08 (proposed), TC-AIG01-003-E08 (proposed) | Proposed |
| AIG01-003-A09 | Given the AI Cost, Cache and Quality screen is open for an allowed role; then golden sets (Tab): Sets of documents with known answers used to score a model or prompt version. | TC-AIG01-003-J09 (proposed), TC-AIG01-003-E09 (proposed) | Proposed |
| AIG01-003-A10 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-003-S01 (proposed) | Proposed |
| AIG01-003-A11 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-003-S02 (proposed) | Proposed |
| AIG01-003-A12 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-AIG01-003-S03 (proposed) | Proposed |
| AIG01-003-A13 | Given repeated wrong sign-ins or an idle session, when the limit or the timeout is reached, then the account is locked or the session ends as set, and the message does not say which part was wrong. | TC-AIG01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-003-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-AIG01-003-V01 | validation | Price tables: The price of each model used to work out cost. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-AIG01-003-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-003-C12 | API-AIG-12 | Playwright | Proposed |
| TC-AIG01-003-C13 | API-AIG-13 | Playwright | Proposed |
| TC-AIG01-003-C14 | API-AIG-14 | Playwright | Proposed |
| TC-AIG01-003-C08 | API-AIG-08 | Playwright | Proposed |
| TC-AIG01-003-C09 | API-AIG-09 | Playwright | Proposed |
| TC-AIG01-003-C10 | API-AIG-10 | Playwright | Proposed |

## US-AIG01-004 - Multi-provider support: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-004-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-004-S01 (proposed) | Proposed |
| AIG01-004-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-004-S02 (proposed) | Proposed |
| AIG01-004-A03 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AIG01-004-S03 (proposed) | Proposed |
| AIG01-004-A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AIG01-004-S04 (proposed) | Proposed |
| AIG01-004-A05 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-AIG01-004-S05 (proposed) | Proposed |
| AIG01-004-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-provider support (AIG-01); when the caller uses it, the platform will support at least the providers named in the source, and will allow others to be added as plug-in connectors (AIG-01). | TC-AIG01-004-J01 (proposed), TC-AIG01-004-P01 (proposed) | Proposed |
| AIG01-004-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-provider support (AIG-01); when the caller uses it, a provider connector will report errors and limits in one common form that the rest of the platform understands. | TC-AIG01-004-J02 (proposed), TC-AIG01-004-P02 (proposed) | Proposed |
| AIG01-004-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Multi-provider support (AIG-01); when the caller uses it, provider credentials will be held per tenant or per platform, stored securely and never shown in full. | TC-AIG01-004-J03 (proposed), TC-AIG01-004-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-004-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-004-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-004-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-004-C01 | API-AIG-01 | pytest | Proposed |
| TC-AIG01-004-C02 | API-AIG-02 | pytest | Proposed |
| TC-AIG01-004-C03 | API-AIG-03 | pytest | Proposed |
| TC-AIG01-004-C04 | API-AIG-04 | pytest | Proposed |
| TC-AIG01-004-C05 | API-AIG-05 | pytest | Proposed |

## US-AIG01-005 - On-premise / private models: platform rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise / private models (AIG-02); when the caller uses it, the platform will make no outside network call for a tenant configured to use only private models. | TC-AIG01-005-J01 (proposed), TC-AIG01-005-P01 (proposed) | Proposed |
| AIG01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise / private models (AIG-02); when the caller uses it, the platform will tell an administrator which features are less capable with a chosen private model. | TC-AIG01-005-J02 (proposed), TC-AIG01-005-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-005-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-005-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-005-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

## US-AIG01-006 - Model routing & fallback: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Model routing & fallback (AIG-03); when the caller uses it, the platform will record which model actually answered each request. | TC-AIG01-006-J01 (proposed), TC-AIG01-006-P01 (proposed) | Proposed |
| AIG01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Model routing & fallback (AIG-03); when the caller uses it, a tenant will be able to forbid fallback to certain providers, for example for data reasons. | TC-AIG01-006-J02 (proposed), TC-AIG01-006-P02 (proposed) | Proposed |
| AIG01-006-A03 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AIG01-006-S01 (proposed) | Proposed |
| AIG01-006-A04 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AIG01-006-S02 (proposed) | Proposed |
| AIG01-006-A05 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AIG01-006-S03 (proposed) | Proposed |
| AIG01-006-A06 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AIG01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-006-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-006-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-006-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-006-C06 | API-AIG-06 | pytest | Proposed |
| TC-AIG01-006-C07 | API-AIG-07 | pytest | Proposed |

## US-AIG01-007 - Prompt library & versioning: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-007-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-007-S01 (proposed) | Proposed |
| AIG01-007-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-007-S02 (proposed) | Proposed |
| AIG01-007-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-AIG01-007-S03 (proposed) | Proposed |
| AIG01-007-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AIG01-007-S04 (proposed) | Proposed |
| AIG01-007-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AIG01-007-S05 (proposed) | Proposed |
| AIG01-007-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Prompt library & versioning (AIG-04); when the caller uses it, the platform will let a version be switched back to an earlier one in a single step. | TC-AIG01-007-J01 (proposed), TC-AIG01-007-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-007-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-007-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-007-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-007-C08 | API-AIG-08 | pytest | Proposed |
| TC-AIG01-007-C09 | API-AIG-09 | pytest | Proposed |
| TC-AIG01-007-C10 | API-AIG-10 | pytest | Proposed |

## US-AIG01-008 - Structured output enforcement: platform rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured output enforcement (AIG-05); when the caller uses it, the platform will require every AI answer to follow a structure defined for the task (AIG-05). | TC-AIG01-008-J01 (proposed), TC-AIG01-008-P01 (proposed) | Proposed |
| AIG01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured output enforcement (AIG-05); when the caller uses it, the platform will limit repair attempts to an agreed number and then mark the result as failed. | TC-AIG01-008-J02 (proposed), TC-AIG01-008-P02 (proposed) | Proposed |
| AIG01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Structured output enforcement (AIG-05); when the caller uses it, the platform will never pass an invalid answer to a later step as if it were valid. | TC-AIG01-008-J03 (proposed), TC-AIG01-008-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-008-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-008-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-008-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

## US-AIG01-009 - Token & cost tracking: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-009-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-AIG01-009-S01 (proposed) | Proposed |
| AIG01-009-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-AIG01-009-S02 (proposed) | Proposed |
| AIG01-009-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-AIG01-009-S03 (proposed) | Proposed |
| AIG01-009-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-AIG01-009-S04 (proposed) | Proposed |
| AIG01-009-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-AIG01-009-S05 (proposed) | Proposed |
| AIG01-009-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-AIG01-009-S06 (proposed) | Proposed |
| AIG01-009-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Token & cost tracking (AIG-06); when the caller uses it, the platform will use a maintained price table for each model, with the date from which each price applies. | TC-AIG01-009-J01 (proposed), TC-AIG01-009-P01 (proposed) | Proposed |
| AIG01-009-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Token & cost tracking (AIG-06); when the caller uses it, cost figures will be passed to usage metering so quotas and statements can use them. | TC-AIG01-009-J02 (proposed), TC-AIG01-009-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-009-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-009-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-009-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-009-C11 | API-AIG-11 | pytest | Proposed |

## US-AIG01-010 - Caching: platform rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Caching (AIG-07); when the caller uses it, a reused result will never cross from one tenant to another. | TC-AIG01-010-J01 (proposed), TC-AIG01-010-P01 (proposed) | Proposed |
| AIG01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Caching (AIG-07); when the caller uses it, a reused result will expire after a period set per tenant, and any change to the prompt version or model will prevent reuse. | TC-AIG01-010-J02 (proposed), TC-AIG01-010-P02 (proposed) | Proposed |
| AIG01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Caching (AIG-07); when the caller uses it, the platform will mark reused results so that they can be told apart in cost and quality reports. | TC-AIG01-010-J03 (proposed), TC-AIG01-010-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-010-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-010-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-010-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

## US-AIG01-011 - Evaluation & quality benchmarks: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-011-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Evaluation & quality benchmarks (AIG-08); when the caller uses it, the platform will run a golden set against a prompt version or model and report accuracy (AIG-08). | TC-AIG01-011-J01 (proposed), TC-AIG01-011-P01 (proposed) | Proposed |
| AIG01-011-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Evaluation & quality benchmarks (AIG-08); when the caller uses it, the platform will compare a new result with the current one and flag any document that got worse. | TC-AIG01-011-J02 (proposed), TC-AIG01-011-P02 (proposed) | Proposed |
| AIG01-011-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Evaluation & quality benchmarks (AIG-08); when the caller uses it, golden sets will belong to a tenant or to the platform, and will never be mixed with live documents. | TC-AIG01-011-J03 (proposed), TC-AIG01-011-P03 (proposed) | Proposed |
| AIG01-011-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AIG01-011-S01 (proposed) | Proposed |
| AIG01-011-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AIG01-011-S02 (proposed) | Proposed |
| AIG01-011-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AIG01-011-S03 (proposed) | Proposed |
| AIG01-011-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AIG01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-011-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-011-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-011-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-011-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-011-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-011-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-011-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-011-C12 | API-AIG-12 | pytest | Proposed |
| TC-AIG01-011-C13 | API-AIG-13 | pytest | Proposed |
| TC-AIG01-011-C14 | API-AIG-14 | pytest | Proposed |

## US-AIG01-012 - Guardrails: server rules

Type BE | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-012-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Guardrails (AIG-09); when the caller uses it, the platform will protect against instructions hidden in document text from changing the AI's behaviour (AIG-09). | TC-AIG01-012-J01 (proposed), TC-AIG01-012-P01 (proposed) | Proposed |
| AIG01-012-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Guardrails (AIG-09); when the caller uses it, the platform will offer hooks to mask personal data before text is sent to an AI provider (AIG-09). | TC-AIG01-012-J02 (proposed), TC-AIG01-012-P02 (proposed) | Proposed |
| AIG01-012-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Guardrails (AIG-09); when the caller uses it, the platform will record each guardrail action and will flag the document for human review. | TC-AIG01-012-J03 (proposed), TC-AIG01-012-P03 (proposed) | Proposed |
| AIG01-012-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AIG01-012-S01 (proposed) | Proposed |
| AIG01-012-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AIG01-012-S02 (proposed) | Proposed |
| AIG01-012-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AIG01-012-S03 (proposed) | Proposed |
| AIG01-012-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AIG01-012-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-012-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-AIG01-012-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-AIG01-012-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-AIG01-012-N04 | negative or error | The platform cannot reach the provider. The administrator corrects the details and tries again. | Proposed |
| TC-AIG01-012-N05 | negative or error | A tenant uses private models only. The platform makes no outside call for that tenant. | Proposed |
| TC-AIG01-012-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-AIG01-012-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (W26 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-AIG01-012-C15 | API-AIG-15 | pytest | Proposed |
| TC-AIG01-012-C16 | API-AIG-16 | pytest | Proposed |

## US-AIG01-013 - Check access, input limits and audit of ai providers, routing, prompts, cost and quality end to end

Type INT | workflow W26, W27, W34 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| AIG01-013-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-AIG01-013-S01 (proposed) | Proposed |
| AIG01-013-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-AIG01-013-S02 (proposed) | Proposed |
| AIG01-013-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-AIG01-013-S03 (proposed) | Proposed |
| AIG01-013-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-AIG01-013-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-AIG01-013-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-AIG01-013-W01 | workflow | Journey W26, W27, W34: the steps of the workflow that touch this story (end-to-end run of W26, W27, W34) | Proposed |

