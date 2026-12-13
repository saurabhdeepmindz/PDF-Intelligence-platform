# Test cases - EPIC-ADM-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 10 |
| Acceptance criteria | 67 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 67 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 158 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-ADM01-001 - Platform Dashboard screen

Type FE | workflow W28 | screens PADM-02

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-001-A01 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: New tenant; then opens Tenants with the New tenant drawer. | TC-ADM01-001-J01 (proposed), TC-ADM01-001-E01 (proposed) | Proposed |
| ADM01-001-A02 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Refresh; then updates the 'updated' time and shows a toast. | TC-ADM01-001-J02 (proposed), TC-ADM01-001-E02 (proposed) | Proposed |
| ADM01-001-A03 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Active tenants tile / View all; then opens the Tenants list; the count follows the shared tenants list. | TC-ADM01-001-J03 (proposed), TC-ADM01-001-E03 (proposed) | Proposed |
| ADM01-001-A04 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Jobs running tile; then opens Jobs and Logs. | TC-ADM01-001-J04 (proposed), TC-ADM01-001-E04 (proposed) | Proposed |
| ADM01-001-A05 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Failed in 24 hours tile; then opens Jobs and Logs filtered to failed jobs. | TC-ADM01-001-J05 (proposed), TC-ADM01-001-E05 (proposed) | Proposed |
| ADM01-001-A06 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Documents processed tile; then opens Usage and Billing Export. | TC-ADM01-001-J06 (proposed), TC-ADM01-001-E06 (proposed) | Proposed |
| ADM01-001-A07 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Tenant row; then opens the configuration of that tenant. | TC-ADM01-001-J07 (proposed), TC-ADM01-001-E07 (proposed) | Proposed |
| ADM01-001-A08 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Service health Open / rows; then opens Health and Status (AI services row opens WF-10). | TC-ADM01-001-J08 (proposed), TC-ADM01-001-E08 (proposed) | Proposed |
| ADM01-001-A09 | Given Platform administrator (Full) is on the Platform Dashboard screen, when they use: Alerts View; then opens Health and Status. | TC-ADM01-001-J09 (proposed), TC-ADM01-001-E09 (proposed) | Proposed |
| ADM01-001-A10 | Given the Platform Dashboard screen is open for an allowed role; then service health and alerts (Panel): Health of each service and open alerts; opens Health and Status. | TC-ADM01-001-J10 (proposed), TC-ADM01-001-E10 (proposed) | Proposed |
| ADM01-001-A11 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-001-S01 (proposed) | Proposed |
| ADM01-001-A12 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-001-N01 | negative or error | State drawn: Access denied | Proposed |
| TC-ADM01-001-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-ADM01-001-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 steps of the user) | Proposed |

## US-ADM01-002 - Health and Status screen

Type FE | workflow W28 | screens PADM-17

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-002-A01 | Given Platform administrator (Full) is on the Health and Status screen, when they use: Refresh; then changes sample queue figures, updates time stamp. | TC-ADM01-002-J01 (proposed), TC-ADM01-002-E01 (proposed) | Proposed |
| ADM01-002-A02 | Given Platform administrator (Full) is on the Health and Status screen, when they use: Edit (threshold); then drawer with validation; saves; alert appears or clears; audit row. | TC-ADM01-002-J02 (proposed), TC-ADM01-002-E02 (proposed) | Proposed |
| ADM01-002-A03 | Given Platform administrator (Full) is on the Health and Status screen, when they use: Acknowledge (alert); then hides the alert until refresh. | TC-ADM01-002-J03 (proposed), TC-ADM01-002-E03 (proposed) | Proposed |
| ADM01-002-A04 | Given Platform administrator (Full) is on the Health and Status screen, when they use: Open audit trail; then navigates. | TC-ADM01-002-J04 (proposed), TC-ADM01-002-E04 (proposed) | Proposed |
| ADM01-002-A05 | Given Platform administrator (Full) is on the Health and Status screen, when they use: Graph / Table and Export on History; then switch and toast (proposal). | TC-ADM01-002-J05 (proposed), TC-ADM01-002-E05 (proposed) | Proposed |
| ADM01-002-A06 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-002-S01 (proposed) | Proposed |
| ADM01-002-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-ADM01-002-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-ADM01-002-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 steps of the user) | Proposed |

## US-ADM01-003 - Tenant Home screen

Type FE | workflow W28 | screens TADM-03

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-003-A01 | Given Tenant administrator (Full) is on the Tenant Home screen, when they use: Tile Failed; then documents already filtered to Failed. | TC-ADM01-003-J01 (proposed), TC-ADM01-003-E01 (proposed) | Proposed |
| ADM01-003-A02 | Given Tenant administrator (Full) is on the Tenant Home screen, when they use: Tile Waiting / In progress / Completed; then documents filtered by that status. | TC-ADM01-003-J02 (proposed), TC-ADM01-003-E02 (proposed) | Proposed |
| ADM01-003-A03 | Given Tenant administrator (Full) is on the Tenant Home screen, when they use: Re-run on a failed job; then the job becomes Processing and the Failed count drops. | TC-ADM01-003-J03 (proposed), TC-ADM01-003-E03 (proposed) | Proposed |
| ADM01-003-A04 | Given Tenant administrator (Full) is on the Tenant Home screen, when they use: Open Jobs and Logs; then jobs and Logs. | TC-ADM01-003-J04 (proposed), TC-ADM01-003-E04 (proposed) | Proposed |
| ADM01-003-A05 | Given Tenant administrator (Full) is on the Tenant Home screen, when they use: Open Feedback Console; then feedback Console. | TC-ADM01-003-J05 (proposed), TC-ADM01-003-E05 (proposed) | Proposed |
| ADM01-003-A06 | Given the Tenant Home screen is open for an allowed role; then jobs needing attention (Table): Failed jobs with the reason in plain words and a Re-run button (FR-178.3). | TC-ADM01-003-J06 (proposed), TC-ADM01-003-E06 (proposed) | Proposed |
| ADM01-003-A07 | Given the Tenant Home screen is open for an allowed role; then usage this month (Bars): Use of the plan's limits, viewable by the tenant administrator. | TC-ADM01-003-J07 (proposed), TC-ADM01-003-E07 (proposed) | Proposed |
| ADM01-003-A08 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-003-S01 (proposed) | Proposed |
| ADM01-003-A09 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-003-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-003-N01 | negative or error | Tile Failed - Documents already filtered to Failed | Proposed |
| TC-ADM01-003-N02 | negative or error | Tile Waiting / In progress / Completed - Documents filtered by that status | Proposed |
| TC-ADM01-003-N03 | negative or error | State drawn: Access denied | Proposed |
| TC-ADM01-003-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-ADM01-003-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 steps of the user) | Proposed |

## US-ADM01-004 - Tenant Settings and Branding screen

Type FE | workflow W28 | screens TADM-23

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-004-A01 | Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Branding fields; then product name, logo, colour with live preview and validation. | TC-ADM01-004-J01 (proposed), TC-ADM01-004-E01 (proposed) | Proposed |
| ADM01-004-A02 | Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Limits; then editable only up to the plan maximum; error above it. | TC-ADM01-004-J02 (proposed), TC-ADM01-004-E02 (proposed) | Proposed |
| ADM01-004-A03 | Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Feedback types; then add, rename, retire (confirm), bring back. | TC-ADM01-004-J03 (proposed), TC-ADM01-004-E03 (proposed) | Proposed |
| ADM01-004-A04 | Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Feedback statuses; then add and edit in a drawer. | TC-ADM01-004-J04 (proposed), TC-ADM01-004-E04 (proposed) | Proposed |
| ADM01-004-A05 | Given Tenant administrator (Full) is on the Tenant Settings and Branding screen, when they use: Save changes; then validates everything, saves, toast. | TC-ADM01-004-J05 (proposed), TC-ADM01-004-E05 (proposed) | Proposed |
| ADM01-004-A06 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-004-S01 (proposed) | Proposed |
| ADM01-004-A07 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-004-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-004-N01 | negative or error | Limits - Editable only up to the plan maximum; error above it | Proposed |
| TC-ADM01-004-V01 | validation | Any field: Type, length and format as in the contract -> The server answers 422 with the field name | Proposed |
| TC-ADM01-004-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 steps of the user) | Proposed |

## US-ADM01-005 - Platform administration: platform rules

Type BE | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-005-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-005-S01 (proposed) | Proposed |
| ADM01-005-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-005-S02 (proposed) | Proposed |
| ADM01-005-A03 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-ADM01-005-S03 (proposed) | Proposed |
| ADM01-005-A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-ADM01-005-S04 (proposed) | Proposed |
| ADM01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Platform administration (ADM-01); when the caller uses it, every action available in the console will also be available through the platform's programming interface. | TC-ADM01-005-J01 (proposed), TC-ADM01-005-P01 (proposed) | Proposed |
| ADM01-005-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Platform administration (ADM-01); when the caller uses it, access to platform administration will be limited to the Platform Admin role, and every change will be recorded in the audit trail. | TC-ADM01-005-J02 (proposed), TC-ADM01-005-P02 (proposed) | Proposed |
| ADM01-005-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Platform administration (ADM-01); when the caller uses it, the console will ask for confirmation before any action that suspends a tenant or removes a provider. | TC-ADM01-005-J03 (proposed), TC-ADM01-005-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ADM01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ADM01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ADM01-005-N04 | negative or error | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. | Proposed |
| TC-ADM01-005-N05 | negative or error | A single tenant's jobs are failing. The tenant's administrator follows them up. | Proposed |
| TC-ADM01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ADM01-005-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 server-side steps) | Proposed |

## US-ADM01-006 - Tenant administration: platform rules

Type BE | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-006-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-006-S01 (proposed) | Proposed |
| ADM01-006-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-006-S02 (proposed) | Proposed |
| ADM01-006-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-ADM01-006-S03 (proposed) | Proposed |
| ADM01-006-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-ADM01-006-S04 (proposed) | Proposed |
| ADM01-006-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-ADM01-006-S05 (proposed) | Proposed |
| ADM01-006-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Tenant administration (ADM-02); when the caller uses it, the console will show a tenant administrator only the data and settings of their own tenant. | TC-ADM01-006-J01 (proposed), TC-ADM01-006-P01 (proposed) | Proposed |
| ADM01-006-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Tenant administration (ADM-02); when the caller uses it, every change made in the console will be recorded in the audit trail with the person who made it. | TC-ADM01-006-J02 (proposed), TC-ADM01-006-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ADM01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ADM01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ADM01-006-N04 | negative or error | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. | Proposed |
| TC-ADM01-006-N05 | negative or error | A single tenant's jobs are failing. The tenant's administrator follows them up. | Proposed |
| TC-ADM01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ADM01-006-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 server-side steps) | Proposed |

## US-ADM01-007 - Document operations dashboard: platform rules

Type BE | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-007-A01 | Given a signed-in user whose role is not in the access list of this screen (Tenant administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-007-S01 (proposed) | Proposed |
| ADM01-007-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-007-S02 (proposed) | Proposed |
| ADM01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Document operations dashboard (ADM-03); when the caller uses it, the platform will let an authorised administrator re-run a failed job (ADM-03). | TC-ADM01-007-J01 (proposed), TC-ADM01-007-P01 (proposed) | Proposed |
| ADM01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Document operations dashboard (ADM-03); when the caller uses it, the platform will limit repeated re-runs of the same job and will record every re-run in the audit trail. | TC-ADM01-007-J02 (proposed), TC-ADM01-007-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ADM01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ADM01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ADM01-007-N04 | negative or error | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. | Proposed |
| TC-ADM01-007-N05 | negative or error | A single tenant's jobs are failing. The tenant's administrator follows them up. | Proposed |
| TC-ADM01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ADM01-007-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 server-side steps) | Proposed |

## US-ADM01-008 - Configuration management: platform rules

Type BE | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Configuration management (ADM-04); when the caller uses it, the platform will let administrators manage feature flags, document-type profiles, feedback types and feedback statuses (ADM-04). | TC-ADM01-008-J01 (proposed), TC-ADM01-008-P01 (proposed) | Proposed |
| ADM01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Configuration management (ADM-04); when the caller uses it, a feature flag will be settable for the whole platform, for a group of tenants or for one tenant. | TC-ADM01-008-J02 (proposed), TC-ADM01-008-P02 (proposed) | Proposed |
| ADM01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Configuration management (ADM-04); when the caller uses it, a change to a profile will apply to new documents and not alter finished ones. | TC-ADM01-008-J03 (proposed), TC-ADM01-008-P03 (proposed) | Proposed |
| ADM01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Configuration management (ADM-04); when the caller uses it, every configuration change will be recorded with who changed it, when, and the previous value. | TC-ADM01-008-J04 (proposed), TC-ADM01-008-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ADM01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ADM01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ADM01-008-N04 | negative or error | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. | Proposed |
| TC-ADM01-008-N05 | negative or error | A single tenant's jobs are failing. The tenant's administrator follows them up. | Proposed |
| TC-ADM01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ADM01-008-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 server-side steps) | Proposed |

## US-ADM01-009 - Health & status view: server rules

Type BE | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-009-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-ADM01-009-S01 (proposed) | Proposed |
| ADM01-009-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-ADM01-009-S02 (proposed) | Proposed |
| ADM01-009-A03 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-ADM01-009-S03 (proposed) | Proposed |
| ADM01-009-A04 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-ADM01-009-S04 (proposed) | Proposed |
| ADM01-009-A05 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-ADM01-009-S05 (proposed) | Proposed |
| ADM01-009-A06 | Given the pre-requisites of section 7 are met and the caller has the right to use Health & status view (ADM-05); when the caller uses it, platform-wide health will be visible to platform operators only, and a tenant will see only its own work. | TC-ADM01-009-J01 (proposed), TC-ADM01-009-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ADM01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ADM01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ADM01-009-N04 | negative or error | An alert is raised because a queue passes its threshold. The administrator starts at the history to find the cause. | Proposed |
| TC-ADM01-009-N05 | negative or error | A single tenant's jobs are failing. The tenant's administrator follows them up. | Proposed |
| TC-ADM01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ADM01-009-W01 | workflow | Journey W28: the steps of the workflow that touch this story (W28 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ADM01-009-C06 | API-AUD-06 | pytest | Proposed |

## US-ADM01-010 - Check access, input limits and audit of administration consoles: dashboards, health and tenant settings end to end

Type INT | workflow W28 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ADM01-010-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ADM01-010-S01 (proposed) | Proposed |
| ADM01-010-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ADM01-010-S02 (proposed) | Proposed |
| ADM01-010-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ADM01-010-S03 (proposed) | Proposed |
| ADM01-010-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ADM01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ADM01-010-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-ADM01-010-W01 | workflow | Journey W28: the steps of the workflow that touch this story (end-to-end run of W28) | Proposed |

