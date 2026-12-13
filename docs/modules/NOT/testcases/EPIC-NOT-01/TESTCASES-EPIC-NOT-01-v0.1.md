# Test cases - EPIC-NOT-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 9 |
| Acceptance criteria | 56 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 56 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 164 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-NOT01-001 - Notifications and Webhooks screen

Type FE | workflow W16 | screens TADM-26

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-001-A01 | Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Add webhook; then drawer: address (https, duplicate) and events; then the signing secret is shown once. | TC-NOT01-001-J01 (proposed), TC-NOT01-001-E01 (proposed) | Proposed |
| NOT01-001-A02 | Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Deliveries; then drawer listing deliveries; Re-send on failed ones. | TC-NOT01-001-J02 (proposed), TC-NOT01-001-E02 (proposed) | Proposed |
| NOT01-001-A03 | Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Row menu; then send a test event, pause or resume, delete with confirm. | TC-NOT01-001-J03 (proposed), TC-NOT01-001-E03 (proposed) | Proposed |
| NOT01-001-A04 | Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Channels toggles; then switch each channel on or off with toast. | TC-NOT01-001-J04 (proposed), TC-NOT01-001-E04 (proposed) | Proposed |
| NOT01-001-A05 | Given Tenant administrator (Full) is on the Notifications and Webhooks screen, when they use: Edit wording; then drawer with language, subject, message, standard wording; saved with history. | TC-NOT01-001-J05 (proposed), TC-NOT01-001-E05 (proposed) | Proposed |
| NOT01-001-A06 | Given the Notifications and Webhooks screen is open for an allowed role; then send or hand over (Note): Per event, the platform sends the message or hands the event to the host application. | TC-NOT01-001-J06 (proposed), TC-NOT01-001-E06 (proposed) | Proposed |
| NOT01-001-A07 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-NOT01-001-S01 (proposed) | Proposed |
| NOT01-001-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-NOT01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-001-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-NOT01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-NOT01-001-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-NOT01-001-C01 | API-WHK-01 | Playwright | Proposed |
| TC-NOT01-001-C02 | API-WHK-02 | Playwright | Proposed |
| TC-NOT01-001-C09 | API-WHK-09 | Playwright | Proposed |
| TC-NOT01-001-C03 | API-WHK-03 | Playwright | Proposed |
| TC-NOT01-001-C04 | API-WHK-04 | Playwright | Proposed |
| TC-NOT01-001-C05 | API-WHK-05 | Playwright | Proposed |
| TC-NOT01-001-C07 | API-WHK-07 | Playwright | Proposed |
| TC-NOT01-001-C08 | API-WHK-08 | Playwright | Proposed |
| TC-NOT01-001-C06 | API-WHK-06 | Playwright | Proposed |

## US-NOT01-002 - Event catalogue: server rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Event catalogue (NOT-01); when the caller uses it, the platform will raise a named event for each of: document uploaded, processed, failed, needs review, published, feedback submitted, reply posted and status changed (NOT-01). | TC-NOT01-002-J01 (proposed), TC-NOT01-002-P01 (proposed) | Proposed |
| NOT01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Event catalogue (NOT-01); when the caller uses it, every event will carry the same basic details: event name, time, tenant, and the number of the document or item concerned. | TC-NOT01-002-J02 (proposed), TC-NOT01-002-P02 (proposed) | Proposed |
| NOT01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Event catalogue (NOT-01); when the caller uses it, the list of events will be published and versioned, so that listeners can rely on it. | TC-NOT01-002-J03 (proposed), TC-NOT01-002-P03 (proposed) | Proposed |
| NOT01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Event catalogue (NOT-01); when the caller uses it, an event will be raised only for the tenant that owns the document, and will never be visible to another tenant. | TC-NOT01-002-J04 (proposed), TC-NOT01-002-P04 (proposed) | Proposed |
| NOT01-002-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-NOT01-002-S01 (proposed) | Proposed |
| NOT01-002-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-NOT01-002-S02 (proposed) | Proposed |
| NOT01-002-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-NOT01-002-S03 (proposed) | Proposed |
| NOT01-002-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-NOT01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-002-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-002-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-002-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-NOT01-002-C09 | API-WHK-09 | pytest | Proposed |

## US-NOT01-003 - Webhooks: server rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-003-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-NOT01-003-S01 (proposed) | Proposed |
| NOT01-003-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-NOT01-003-S02 (proposed) | Proposed |
| NOT01-003-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-NOT01-003-S03 (proposed) | Proposed |
| NOT01-003-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-NOT01-003-S04 (proposed) | Proposed |
| NOT01-003-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-NOT01-003-S05 (proposed) | Proposed |
| NOT01-003-A06 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-NOT01-003-S06 (proposed) | Proposed |
| NOT01-003-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, each webhook call will be signed, so that the receiver can check it came from the platform and was not changed on the way (NOT-02). | TC-NOT01-003-J01 (proposed), TC-NOT01-003-P01 (proposed) | Proposed |
| NOT01-003-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, the platform will retry a call that is not accepted, following a policy for the number and spacing of retries (NOT-02). | TC-NOT01-003-J02 (proposed), TC-NOT01-003-P02 (proposed) | Proposed |
| NOT01-003-A09 | Given the pre-requisites of section 7 are met and the caller has the right to use Webhooks (NOT-02); when the caller uses it, a webhook address and its signing secret will be managed by the tenant, and the secret will never be shown after it is created. | TC-NOT01-003-J03 (proposed), TC-NOT01-003-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-003-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-003-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-003-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-NOT01-003-C01 | API-WHK-01 | pytest | Proposed |
| TC-NOT01-003-C02 | API-WHK-02 | pytest | Proposed |
| TC-NOT01-003-C03 | API-WHK-03 | pytest | Proposed |
| TC-NOT01-003-C04 | API-WHK-04 | pytest | Proposed |
| TC-NOT01-003-C05 | API-WHK-05 | pytest | Proposed |
| TC-NOT01-003-C07 | API-WHK-07 | pytest | Proposed |
| TC-NOT01-003-C08 | API-WHK-08 | pytest | Proposed |
| TC-NOT01-003-C06 | API-WHK-06 | pytest | Proposed |

## US-NOT01-004 - Built-in channels: platform rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Built-in channels (NOT-03); when the caller uses it, the platform will deliver notifications by email and as in-app notifications (NOT-03). | TC-NOT01-004-J01 (proposed), TC-NOT01-004-P01 (proposed) | Proposed |
| NOT01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Built-in channels (NOT-03); when the caller uses it, the platform will support SMS, WhatsApp, Teams and Slack through adapters that can be added without changing the rest of the platform (NOT-03). | TC-NOT01-004-J02 (proposed), TC-NOT01-004-P02 (proposed) | Proposed |
| NOT01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Built-in channels (NOT-03); when the caller uses it, a message that cannot be delivered on a channel will be recorded as failed with a reason. | TC-NOT01-004-J03 (proposed), TC-NOT01-004-P03 (proposed) | Proposed |
| NOT01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Built-in channels (NOT-03); when the caller uses it, credentials for a channel will be held by the tenant and kept secret. | TC-NOT01-004-J04 (proposed), TC-NOT01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-004-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-004-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-004-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

## US-NOT01-005 - Host notification hand-off: platform rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Host notification hand-off (NOT-04); when the caller uses it, the platform will be able to raise events to the host application for it to deliver, instead of sending a message itself (NOT-04). | TC-NOT01-005-J01 (proposed), TC-NOT01-005-P01 (proposed) | Proposed |
| NOT01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Host notification hand-off (NOT-04); when the caller uses it, an event handed to the host will carry enough detail for the host to write the message without asking the platform again. | TC-NOT01-005-J02 (proposed), TC-NOT01-005-P02 (proposed) | Proposed |
| NOT01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Host notification hand-off (NOT-04); when the caller uses it, the platform will record that an event was handed to the host and when. | TC-NOT01-005-J03 (proposed), TC-NOT01-005-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-005-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-005-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-005-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

## US-NOT01-006 - User preferences: server rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use User preferences (NOT-05); when the caller uses it, a user will be able to opt in or out for each event type and each channel (NOT-05). | TC-NOT01-006-J01 (proposed), TC-NOT01-006-P01 (proposed) | Proposed |
| NOT01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use User preferences (NOT-05); when the caller uses it, the platform will check a user's preferences before every notification is sent. | TC-NOT01-006-J02 (proposed), TC-NOT01-006-P02 (proposed) | Proposed |
| NOT01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use User preferences (NOT-05); when the caller uses it, a tenant will be able to mark certain events as always sent, and the user will be told which ones. | TC-NOT01-006-J03 (proposed), TC-NOT01-006-P03 (proposed) | Proposed |
| NOT01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use User preferences (NOT-05); when the caller uses it, a new user will start with the tenant's default preferences. | TC-NOT01-006-J04 (proposed), TC-NOT01-006-P04 (proposed) | Proposed |
| NOT01-006-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-NOT01-006-S01 (proposed) | Proposed |
| NOT01-006-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-NOT01-006-S02 (proposed) | Proposed |
| NOT01-006-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-NOT01-006-S03 (proposed) | Proposed |
| NOT01-006-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-NOT01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-006-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-006-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-006-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-NOT01-006-C10 | API-WHK-10 | pytest | Proposed |
| TC-NOT01-006-C11 | API-WHK-11 | pytest | Proposed |

## US-NOT01-007 - Templates: server rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Templates (NOT-06); when the caller uses it, a template will exist in several languages, and the platform will pick the language of the recipient (NOT-06). | TC-NOT01-007-J01 (proposed), TC-NOT01-007-P01 (proposed) | Proposed |
| NOT01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Templates (NOT-06); when the caller uses it, a template will be able to include details of the event, such as the document title, in the wording. | TC-NOT01-007-J02 (proposed), TC-NOT01-007-P02 (proposed) | Proposed |
| NOT01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Templates (NOT-06); when the caller uses it, the platform will use a standard template when a tenant has not edited one, and will use a default language when the recipient's language is missing. | TC-NOT01-007-J03 (proposed), TC-NOT01-007-P03 (proposed) | Proposed |
| NOT01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Templates (NOT-06); when the caller uses it, each change of a template will be recorded with who made it and when. | TC-NOT01-007-J04 (proposed), TC-NOT01-007-P04 (proposed) | Proposed |
| NOT01-007-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-NOT01-007-S01 (proposed) | Proposed |
| NOT01-007-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-NOT01-007-S02 (proposed) | Proposed |
| NOT01-007-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-NOT01-007-S03 (proposed) | Proposed |
| NOT01-007-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-NOT01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-007-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-007-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-007-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-NOT01-007-C12 | API-WHK-12 | pytest | Proposed |
| TC-NOT01-007-C13 | API-WHK-13 | pytest | Proposed |

## US-NOT01-008 - Digests: platform rules

Type BE | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Digests (NOT-07); when the caller uses it, the platform will be able to send a daily or weekly summary of events instead of individual alerts (NOT-07). | TC-NOT01-008-J01 (proposed), TC-NOT01-008-P01 (proposed) | Proposed |
| NOT01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Digests (NOT-07); when the caller uses it, a user will choose individual alerts, a daily digest or a weekly digest. | TC-NOT01-008-J02 (proposed), TC-NOT01-008-P02 (proposed) | Proposed |
| NOT01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Digests (NOT-07); when the caller uses it, a digest will list each event with a link to the item it concerns. | TC-NOT01-008-J03 (proposed), TC-NOT01-008-P03 (proposed) | Proposed |
| NOT01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Digests (NOT-07); when the caller uses it, a digest will not be sent when there is nothing to report. | TC-NOT01-008-J04 (proposed), TC-NOT01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-NOT01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-NOT01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-NOT01-008-N04 | negative or error | The address does not answer, so the platform retries and then marks the delivery as failed. | Proposed |
| TC-NOT01-008-N05 | negative or error | The signature does not match, so the consuming application ignores the message. | Proposed |
| TC-NOT01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-NOT01-008-W01 | workflow | Journey W16: the steps of the workflow that touch this story (W16 server-side steps) | Proposed |

## US-NOT01-009 - Check access, input limits and audit of notifications, events, e-mail and webhooks end to end

Type INT | workflow W16 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| NOT01-009-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-NOT01-009-S01 (proposed) | Proposed |
| NOT01-009-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-NOT01-009-S02 (proposed) | Proposed |
| NOT01-009-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-NOT01-009-S03 (proposed) | Proposed |
| NOT01-009-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-NOT01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-NOT01-009-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-NOT01-009-W01 | workflow | Journey W16: the steps of the workflow that touch this story (end-to-end run of W16) | Proposed |

