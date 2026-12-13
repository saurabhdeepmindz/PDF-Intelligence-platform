# Test cases - EPIC-TEN-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 11 |
| Acceptance criteria | 85 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 85 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 228 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-TEN01-001 - Tenants screen

Type FE | workflow W22, W23 | screens PADM-04

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-001-A01 | Given Platform administrator (Full) is on the Tenants screen, when they use: New tenant; then drawer; name (required, no duplicate), plan, starting configuration, administrator e-mail (valid); Create adds an Onboarding tenant, highlights it, toast. | TC-TEN01-001-J01 (proposed), TC-TEN01-001-E01 (proposed) | Proposed |
| TEN01-001-A02 | Given Platform administrator (Full) is on the Tenants screen, when they use: Search, Status and Plan filters, column sorting, Export list; then filter and sort the list; export shows a toast. | TC-TEN01-001-J02 (proposed), TC-TEN01-001-E02 (proposed) | Proposed |
| TEN01-001-A03 | Given Platform administrator (Full) is on the Tenants screen, when they use: Open; then makes the tenant current and opens its configuration. | TC-TEN01-001-J03 (proposed), TC-TEN01-001-E03 (proposed) | Proposed |
| TEN01-001-A04 | Given Platform administrator (Full) is on the Tenants screen, when they use: Suspend / Resume; then confirm dialog, then status changes in the shared tenants list. | TC-TEN01-001-J04 (proposed), TC-TEN01-001-E04 (proposed) | Proposed |
| TEN01-001-A05 | Given Platform administrator (Full) is on the Tenants screen, when they use: Row menu: Delete tenant; then danger confirm, tenant removed from the list. | TC-TEN01-001-J05 (proposed), TC-TEN01-001-E05 (proposed) | Proposed |
| TEN01-001-A06 | Given the Tenants screen is open for an allowed role; then plan (Choice): Plan the tenant is on. | TC-TEN01-001-J06 (proposed), TC-TEN01-001-E06 (proposed) | Proposed |
| TEN01-001-A07 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-001-S01 (proposed) | Proposed |
| TEN01-001-A08 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-001-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-001-N01 | negative or error | New tenant - Drawer; name (required, no duplicate), plan, starting configuration, administrator e-mail (valid); Create adds an Onboarding tenant, highlights it, toast | Proposed |
| TC-TEN01-001-N02 | negative or error | State drawn: Name already exists | Proposed |
| TC-TEN01-001-V01 | validation | Tenant name: Name of the organisation. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-TEN01-001-V02 | validation | First administrator: E-mail of the first tenant administrator, who is invited. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-TEN01-001-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-001-C02 | API-TEN-02 | Playwright | Proposed |
| TC-TEN01-001-C03 | API-TEN-03 | Playwright | Proposed |
| TC-TEN01-001-C07 | API-TEN-07 | Playwright | Proposed |
| TC-TEN01-001-C08 | API-TEN-08 | Playwright | Proposed |
| TC-TEN01-001-C06 | API-TEN-06 | Playwright | Proposed |
| TC-TEN01-001-C05 | API-TEN-05 | Playwright | Proposed |

## US-TEN01-002 - Tenant Configuration screen

Type FE | workflow W22, W23 | screens PADM-05

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-002-A01 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Limits, modules, pipeline, AI model set, retention, branding, who may change what; then editable with validation; Save changes stores them per tenant and writes the change history; Discard changes asks to confirm. | TC-TEN01-002-J01 (proposed), TC-TEN01-002-E01 (proposed) | Proposed |
| TEN01-002-A02 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Change history / Back to settings; then switches between the settings and the history of changes. | TC-TEN01-002-J02 (proposed), TC-TEN01-002-E02 (proposed) | Proposed |
| TEN01-002-A03 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Semantic search toggle; then toast: not on this plan. | TC-TEN01-002-J03 (proposed), TC-TEN01-002-E03 (proposed) | Proposed |
| TEN01-002-A04 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: See the plan and quotas; then opens Plans and Quotas. | TC-TEN01-002-J04 (proposed), TC-TEN01-002-E04 (proposed) | Proposed |
| TEN01-002-A05 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Open Pipelines and Profiles / Open AI Providers; then opens WF-13 (AI Providers opens WF-10). | TC-TEN01-002-J05 (proposed), TC-TEN01-002-E05 (proposed) | Proposed |
| TEN01-002-A06 | Given Platform administrator (Full) is on the Tenant Configuration screen, when they use: Breadcrumb Tenants; then back to the tenants list. | TC-TEN01-002-J06 (proposed), TC-TEN01-002-E06 (proposed) | Proposed |
| TEN01-002-A07 | Given the Tenant Configuration screen is open for an allowed role; then platform default (Tag + note): Shows which settings are still the platform default; a change applies to new work only (FR-154.3). | TC-TEN01-002-J07 (proposed), TC-TEN01-002-E07 (proposed) | Proposed |
| TEN01-002-A08 | Given the Tenant Configuration screen is open for an allowed role; then who may change what (Switches): Chooses the settings the tenant administrator may change. | TC-TEN01-002-J08 (proposed), TC-TEN01-002-E08 (proposed) | Proposed |
| TEN01-002-A09 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-002-S01 (proposed) | Proposed |
| TEN01-002-A10 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-002-S02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-002-N01 | negative or error | The server refuses the action (permission, validation or limit): the screen shows the message of the contract and keeps the user's input. | Proposed |
| TC-TEN01-002-V01 | validation | Limits: Largest file, most pages and most files in a batch for this tenant. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-TEN01-002-V02 | validation | Retention and branding: Retention period, product name and logo. -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-TEN01-002-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-002-C01 | API-TEN-01 | Playwright | Proposed |

## US-TEN01-003 - Isolation, Keys and Region screen

Type FE | workflow W22, W23 | screens PADM-06

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-003-A01 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Isolation tier cards; then show the current tier; choosing another shows why it cannot be changed here. | TC-TEN01-003-J01 (proposed), TC-TEN01-003-E01 (proposed) | Proposed |
| TEN01-003-A02 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Plan a move to another tier; then drawer; planned move shown with Cancel the move (confirm). | TC-TEN01-003-J02 (proposed), TC-TEN01-003-E02 (proposed) | Proposed |
| TEN01-003-A03 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Add key; then drawer with validation; key shown masked afterwards. | TC-TEN01-003-J03 (proposed), TC-TEN01-003-E03 (proposed) | Proposed |
| TEN01-003-A04 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Test / Withdraw / Supply again; then test toast; Withdraw with danger confirm changes status; Supply again restores. | TC-TEN01-003-J04 (proposed), TC-TEN01-003-E04 (proposed) | Proposed |
| TEN01-003-A05 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Region and Applies to; then region change asks to confirm; stored per tenant. | TC-TEN01-003-J05 (proposed), TC-TEN01-003-E05 (proposed) | Proposed |
| TEN01-003-A06 | Given Platform administrator (Full) is on the Isolation, Keys and Region screen, when they use: Breadcrumb; then tenants and tenant name (WF-05). | TC-TEN01-003-J06 (proposed), TC-TEN01-003-E06 (proposed) | Proposed |
| TEN01-003-A07 | Given the Isolation, Keys and Region screen is open for an allowed role; then keys (Table): Encryption and AI provider keys, shown only masked and never written to logs (FR-157.2). | TC-TEN01-003-J07 (proposed), TC-TEN01-003-E07 (proposed) | Proposed |
| TEN01-003-A08 | Given the Isolation, Keys and Region screen is open for an allowed role; then test and withdraw (Buttons): A key that fails its test is refused with a reason; a key can be withdrawn. | TC-TEN01-003-J08 (proposed), TC-TEN01-003-E08 (proposed) | Proposed |
| TEN01-003-A09 | Given the Isolation, Keys and Region screen is open for an allowed role; then data region (Fields): Pins data and processing to a region; shows where the data sits now (FR-158.3). | TC-TEN01-003-J09 (proposed), TC-TEN01-003-E09 (proposed) | Proposed |
| TEN01-003-A10 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-003-S01 (proposed) | Proposed |
| TEN01-003-A11 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-003-S02 (proposed) | Proposed |
| TEN01-003-A12 | Given a key, secret, token or password on this screen, when it is shown, listed, logged or exported, then only a masked form appears; a new secret is shown once, at creation, and never again. | TC-TEN01-003-S03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-003-N01 | negative or error | Isolation tier cards - Show the current tier; choosing another shows why it cannot be changed here | Proposed |
| TC-TEN01-003-N02 | negative or error | State drawn: Key test failed | Proposed |
| TC-TEN01-003-V01 | validation | Data region: Pins data and processing to a region; shows where the data sits now (FR-158.3). -> Shown beside the field; the server re-checks and answers 422 with the field name | Proposed |
| TC-TEN01-003-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 steps of the user) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-003-C09 | API-TEN-09 | Playwright | Proposed |
| TC-TEN01-003-C10 | API-TEN-10 | Playwright | Proposed |
| TC-TEN01-003-C18 | API-TEN-18 | Playwright | Proposed |
| TC-TEN01-003-C14 | API-TEN-14 | Playwright | Proposed |
| TC-TEN01-003-C15 | API-TEN-15 | Playwright | Proposed |
| TC-TEN01-003-C16 | API-TEN-16 | Playwright | Proposed |
| TC-TEN01-003-C17 | API-TEN-17 | Playwright | Proposed |
| TC-TEN01-003-C03 | API-TEN-03 | Playwright | Proposed |
| TC-TEN01-003-C04 | API-TEN-04 | Playwright | Proposed |
| TC-TEN01-003-C13 | API-TEN-13 | Playwright | Proposed |
| TC-TEN01-003-C12 | API-TEN-12 | Playwright | Proposed |
| TC-TEN01-003-C11 | API-TEN-11 | Playwright | Proposed |

## US-TEN01-004 - Tenant onboarding: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-004-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-004-S01 (proposed) | Proposed |
| TEN01-004-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-004-S02 (proposed) | Proposed |
| TEN01-004-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-TEN01-004-S03 (proposed) | Proposed |
| TEN01-004-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-TEN01-004-S04 (proposed) | Proposed |
| TEN01-004-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-TEN01-004-S05 (proposed) | Proposed |
| TEN01-004-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-TEN01-004-S06 (proposed) | Proposed |
| TEN01-004-A07 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-TEN01-004-S07 (proposed) | Proposed |
| TEN01-004-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Tenant onboarding (TEN-01); when the caller uses it, the platform will give each new tenant a unique tenant identifier that appears on every record the tenant owns. | TC-TEN01-004-J01 (proposed), TC-TEN01-004-P01 (proposed) | Proposed |
| TEN01-004-A09 | Given the pre-requisites of section 7 are met and the caller has the right to use Tenant onboarding (TEN-01); when the caller uses it, deleting a tenant will remove its documents, outputs, indexes and logs after an agreed waiting period, and the removal will be recorded in the audit trail. | TC-TEN01-004-J02 (proposed), TC-TEN01-004-P02 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-004-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-004-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-004-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-004-C01 | API-TEN-01 | pytest | Proposed |
| TC-TEN01-004-C02 | API-TEN-02 | pytest | Proposed |
| TC-TEN01-004-C03 | API-TEN-03 | pytest | Proposed |
| TC-TEN01-004-C07 | API-TEN-07 | pytest | Proposed |
| TC-TEN01-004-C08 | API-TEN-08 | pytest | Proposed |
| TC-TEN01-004-C06 | API-TEN-06 | pytest | Proposed |
| TC-TEN01-004-C05 | API-TEN-05 | pytest | Proposed |

## US-TEN01-005 - Data isolation: platform rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Data isolation (TEN-02); when the caller uses it, the platform will keep the documents, outputs, search indexes and logs of each tenant separate from those of every other tenant (TEN-02). | TC-TEN01-005-J01 (proposed), TC-TEN01-005-P01 (proposed) | Proposed |
| TEN01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Data isolation (TEN-02); when the caller uses it, every request will be tied to one tenant, and the platform will refuse any request that tries to reach another tenant's records. | TC-TEN01-005-J02 (proposed), TC-TEN01-005-P02 (proposed) | Proposed |
| TEN01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Data isolation (TEN-02); when the caller uses it, search, comparison and AI processing will only draw on content belonging to the requesting tenant (TEN-02). | TC-TEN01-005-J03 (proposed), TC-TEN01-005-P03 (proposed) | Proposed |
| TEN01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Data isolation (TEN-02); when the caller uses it, the platform will record each refused cross-tenant attempt in the audit trail. | TC-TEN01-005-J04 (proposed), TC-TEN01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-005-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-005-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-005-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

## US-TEN01-006 - Tenant-level configuration: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-006-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-006-S01 (proposed) | Proposed |
| TEN01-006-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-006-S02 (proposed) | Proposed |
| TEN01-006-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-TEN01-006-S03 (proposed) | Proposed |
| TEN01-006-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-TEN01-006-S04 (proposed) | Proposed |
| TEN01-006-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-TEN01-006-S05 (proposed) | Proposed |
| TEN01-006-A06 | Given a file that is uploaded or downloaded here, when it is processed, then its type and size are checked by content, it is stored outside the web path, and only a person with the right can download it. | TC-TEN01-006-S06 (proposed) | Proposed |
| TEN01-006-A07 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-TEN01-006-S07 (proposed) | Proposed |
| TEN01-006-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Tenant-level configuration (TEN-03); when the caller uses it, a change to tenant settings will apply to new work from the moment it is saved and will not alter work already finished. | TC-TEN01-006-J01 (proposed), TC-TEN01-006-P01 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-006-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-006-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-006-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-006-C09 | API-TEN-09 | pytest | Proposed |
| TC-TEN01-006-C10 | API-TEN-10 | pytest | Proposed |
| TC-TEN01-006-C18 | API-TEN-18 | pytest | Proposed |
| TC-TEN01-006-C04 | API-TEN-04 | pytest | Proposed |

## US-TEN01-007 - Sub-tenants / workspaces: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Sub-tenants / workspaces (TEN-04); when the caller uses it, the platform will let a tenant arrange itself as a hierarchy of organisation, department and project (TEN-04). | TC-TEN01-007-J01 (proposed), TC-TEN01-007-P01 (proposed) | Proposed |
| TEN01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Sub-tenants / workspaces (TEN-04); when the caller uses it, documents and members will belong to one place in the hierarchy, and access will follow that place. | TC-TEN01-007-J02 (proposed), TC-TEN01-007-P02 (proposed) | Proposed |
| TEN01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Sub-tenants / workspaces (TEN-04); when the caller uses it, the platform will let settings be inherited from a parent level and overridden at a lower level where the tenant allows it. | TC-TEN01-007-J03 (proposed), TC-TEN01-007-P03 (proposed) | Proposed |
| TEN01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Sub-tenants / workspaces (TEN-04); when the caller uses it, usage will be countable at each level of the hierarchy and rolled up to the tenant. | TC-TEN01-007-J04 (proposed), TC-TEN01-007-P04 (proposed) | Proposed |
| TEN01-007-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-TEN01-007-S01 (proposed) | Proposed |
| TEN01-007-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-TEN01-007-S02 (proposed) | Proposed |
| TEN01-007-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-TEN01-007-S03 (proposed) | Proposed |
| TEN01-007-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-TEN01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-007-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-007-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-007-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-007-C14 | API-TEN-14 | pytest | Proposed |
| TC-TEN01-007-C15 | API-TEN-15 | pytest | Proposed |
| TC-TEN01-007-C16 | API-TEN-16 | pytest | Proposed |
| TC-TEN01-007-C17 | API-TEN-17 | pytest | Proposed |

## US-TEN01-008 - Isolation tiers: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-008-A01 | Given a signed-in user whose role is not in the access list of this screen (Platform administrator (Full)), when they open the screen or call the same operation of the API, then the server refuses with the standard error, shows no data, and writes a security-log entry. | TC-TEN01-008-S01 (proposed) | Proposed |
| TEN01-008-A02 | Given a user of one tenant, when they change an identifier in the address or the request to one that belongs to another tenant, then the record is not returned or changed. | TC-TEN01-008-S02 (proposed) | Proposed |
| TEN01-008-A03 | Given any field or search box on this screen, when text with quotes, comment marks, statement separators or script is sent, then it is stored or searched as plain text, shown safely, and no query or page is altered; values outside the allowed type or length are refused by the server. | TC-TEN01-008-S03 (proposed) | Proposed |
| TEN01-008-A04 | Given a person who creates, changes, suspends, deletes, exports or otherwise changes something on this screen, when the action completes or is refused, then the audit trail records who, what, when, the tenant and the result. | TC-TEN01-008-S04 (proposed) | Proposed |
| TEN01-008-A05 | Given the same create or change request sent twice (double click or retry), when the second request arrives, then it has no second effect and the caller gets the first result. | TC-TEN01-008-S05 (proposed) | Proposed |
| TEN01-008-A06 | Given an address, key or setting for an outside system, when the platform calls it, then the call times out, a failure is handled without showing internal detail, and an address outside the allowed list is refused. | TC-TEN01-008-S06 (proposed) | Proposed |
| TEN01-008-A07 | Given the pre-requisites of section 7 are met and the caller has the right to use Isolation tiers (TEN-05); when the caller uses it, the tier will be chosen when the tenant is created, and the platform will describe what each tier changes. | TC-TEN01-008-J01 (proposed), TC-TEN01-008-P01 (proposed) | Proposed |
| TEN01-008-A08 | Given the pre-requisites of section 7 are met and the caller has the right to use Isolation tiers (TEN-05); when the caller uses it, the platform will let a tenant move to another tier through a planned, tested move with no loss of data. | TC-TEN01-008-J02 (proposed), TC-TEN01-008-P02 (proposed) | Proposed |
| TEN01-008-A09 | Given the pre-requisites of section 7 are met and the caller has the right to use Isolation tiers (TEN-05); when the caller uses it, all features will behave the same in every tier, so that only the level of separation differs. | TC-TEN01-008-J03 (proposed), TC-TEN01-008-P03 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-008-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-008-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-008-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-008-C12 | API-TEN-12 | pytest | Proposed |

## US-TEN01-009 - Bring-your-own keys & models: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Bring-your-own keys & models (TEN-06); when the caller uses it, supplied keys will be stored securely, shown only in masked form and never written to logs. | TC-TEN01-009-J01 (proposed), TC-TEN01-009-P01 (proposed) | Proposed |
| TEN01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Bring-your-own keys & models (TEN-06); when the caller uses it, withdrawing a key will be allowed, and the platform will state clearly what becomes unreadable or unavailable. | TC-TEN01-009-J02 (proposed), TC-TEN01-009-P02 (proposed) | Proposed |
| TEN01-009-A03 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-TEN01-009-S01 (proposed) | Proposed |
| TEN01-009-A04 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-TEN01-009-S02 (proposed) | Proposed |
| TEN01-009-A05 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-TEN01-009-S03 (proposed) | Proposed |
| TEN01-009-A06 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-TEN01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-009-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-009-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-009-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-009-C13 | API-TEN-13 | pytest | Proposed |

## US-TEN01-010 - Data residency: server rules

Type BE | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-010-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Data residency (TEN-07); when the caller uses it, the platform will refuse to use storage, processing or AI services outside the pinned location for that tenant. | TC-TEN01-010-J01 (proposed), TC-TEN01-010-P01 (proposed) | Proposed |
| TEN01-010-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Data residency (TEN-07); when the caller uses it, the platform will show the tenant where its data currently sits. | TC-TEN01-010-J02 (proposed), TC-TEN01-010-P02 (proposed) | Proposed |
| TEN01-010-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Data residency (TEN-07); when the caller uses it, changing the pinned location will be a controlled operation recorded in the audit trail. | TC-TEN01-010-J03 (proposed), TC-TEN01-010-P03 (proposed) | Proposed |
| TEN01-010-A04 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-TEN01-010-S01 (proposed) | Proposed |
| TEN01-010-A05 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-TEN01-010-S02 (proposed) | Proposed |
| TEN01-010-A06 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-TEN01-010-S03 (proposed) | Proposed |
| TEN01-010-A07 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-TEN01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-010-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-TEN01-010-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-TEN01-010-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-TEN01-010-N04 | negative or error | The chosen region or tier is not available. The administrator picks another and the choice is recorded. | Proposed |
| TC-TEN01-010-N05 | negative or error | The tenant name already exists. The platform refuses and the administrator enters another name. | Proposed |
| TC-TEN01-010-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-TEN01-010-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (W22 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-TEN01-010-C11 | API-TEN-11 | pytest | Proposed |

## US-TEN01-011 - Check access, input limits and audit of tenant management, isolation and regions end to end

Type INT | workflow W22, W23 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| TEN01-011-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-TEN01-011-S01 (proposed) | Proposed |
| TEN01-011-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-TEN01-011-S02 (proposed) | Proposed |
| TEN01-011-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-TEN01-011-S03 (proposed) | Proposed |
| TEN01-011-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-TEN01-011-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-TEN01-011-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-TEN01-011-W01 | workflow | Journey W22, W23: the steps of the workflow that touch this story (end-to-end run of W22, W23) | Proposed |

