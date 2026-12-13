# Test cases - EPIC-OPX-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 8 |
| Acceptance criteria | 36 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 36 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 117 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-OPX01-001 - Cloud deployment: server rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Cloud deployment (OPSX-01); when the caller uses it, the platform will be deployable on the major public clouds named in the source (OPSX-01). | TC-OPX01-001-J01 (proposed), TC-OPX01-001-P01 (proposed) | Proposed |
| OPX01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Cloud deployment (OPSX-01); when the caller uses it, the platform will also be offered as a managed hosted service run by the solution provider (OPSX-01). | TC-OPX01-001-J02 (proposed), TC-OPX01-001-P02 (proposed) | Proposed |
| OPX01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Cloud deployment (OPSX-01); when the caller uses it, the platform will use only services that are available, or have an equivalent, on each supported cloud. | TC-OPX01-001-J03 (proposed), TC-OPX01-001-P03 (proposed) | Proposed |
| OPX01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Cloud deployment (OPSX-01); when the caller uses it, the platform will be installed through scripted, repeatable steps, with the installation guide kept up to date. | TC-OPX01-001-J04 (proposed), TC-OPX01-001-P04 (proposed) | Proposed |
| OPX01-001-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPX01-001-S01 (proposed) | Proposed |
| OPX01-001-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPX01-001-S02 (proposed) | Proposed |
| OPX01-001-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPX01-001-S03 (proposed) | Proposed |
| OPX01-001-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPX01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-001-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-001-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-001-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-OPX01-001-C01 | API-SYS-01 | pytest | Proposed |
| TC-OPX01-001-C02 | API-SYS-02 | pytest | Proposed |

## US-OPX01-002 - On-premise deployment: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise deployment (OPSX-02); when the caller uses it, the platform will be installable in a customer data centre with no dependence on public cloud services (OPSX-02). | TC-OPX01-002-J01 (proposed), TC-OPX01-002-P01 (proposed) | Proposed |
| OPX01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise deployment (OPSX-02); when the caller uses it, every platform capability will use components that can be run on the customer's own servers. | TC-OPX01-002-J02 (proposed), TC-OPX01-002-P02 (proposed) | Proposed |
| OPX01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise deployment (OPSX-02); when the caller uses it, the platform will publish the hardware and software it needs before installation. | TC-OPX01-002-J03 (proposed), TC-OPX01-002-P03 (proposed) | Proposed |
| OPX01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use On-premise deployment (OPSX-02); when the caller uses it, an on-premise installation will be upgradable by the customer's team using supplied packages and instructions. | TC-OPX01-002-J04 (proposed), TC-OPX01-002-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-002-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-002-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-002-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-003 - Air-gapped mode: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Air-gapped mode (OPSX-03); when the caller uses it, the platform will operate with no connection to the outside, using local text recognition and local AI models (OPSX-03). | TC-OPX01-003-J01 (proposed), TC-OPX01-003-P01 (proposed) | Proposed |
| OPX01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Air-gapped mode (OPSX-03); when the caller uses it, the platform will make no outside call, including for licence checks, time or updates, while in air-gapped mode. | TC-OPX01-003-J02 (proposed), TC-OPX01-003-P02 (proposed) | Proposed |
| OPX01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Air-gapped mode (OPSX-03); when the caller uses it, updates will be supplied as signed packages that can be carried in on physical media and checked on arrival. | TC-OPX01-003-J03 (proposed), TC-OPX01-003-P03 (proposed) | Proposed |
| OPX01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Air-gapped mode (OPSX-03); when the caller uses it, the platform will show which features are limited in air-gapped mode. | TC-OPX01-003-J04 (proposed), TC-OPX01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-003-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-003-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-003-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-004 - Horizontal scalability: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Horizontal scalability (OPSX-04); when the caller uses it, the platform will let capacity for extraction, text recognition and AI workloads be added independently (OPSX-04). | TC-OPX01-004-J01 (proposed), TC-OPX01-004-P01 (proposed) | Proposed |
| OPX01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Horizontal scalability (OPSX-04); when the caller uses it, added capacity will start taking work without a restart of the platform. | TC-OPX01-004-J02 (proposed), TC-OPX01-004-P02 (proposed) | Proposed |
| OPX01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Horizontal scalability (OPSX-04); when the caller uses it, the platform will expose the load figures needed to decide when to add or remove capacity. | TC-OPX01-004-J03 (proposed), TC-OPX01-004-P03 (proposed) | Proposed |
| OPX01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Horizontal scalability (OPSX-04); when the caller uses it, very large documents will be split into parts so they can be handled by several workers at once. | TC-OPX01-004-J04 (proposed), TC-OPX01-004-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-004-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-004-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-004-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-005 - High availability & disaster recovery: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use High availability & disaster recovery (OPSX-05); when the caller uses it, the platform will have no single point of failure in its normal installation (OPSX-05). | TC-OPX01-005-J01 (proposed), TC-OPX01-005-P01 (proposed) | Proposed |
| OPX01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use High availability & disaster recovery (OPSX-05); when the caller uses it, the platform will make backups of documents, records and settings and will be able to restore them (OPSX-05). | TC-OPX01-005-J02 (proposed), TC-OPX01-005-P02 (proposed) | Proposed |
| OPX01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use High availability & disaster recovery (OPSX-05); when the caller uses it, the platform will have agreed recovery point and recovery time targets for each type of installation (OPSX-05). | TC-OPX01-005-J03 (proposed), TC-OPX01-005-P03 (proposed) | Proposed |
| OPX01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use High availability & disaster recovery (OPSX-05); when the caller uses it, the restore process will be tested at agreed intervals and the result reported to the customer. | TC-OPX01-005-J04 (proposed), TC-OPX01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-005-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-005-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-005-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-006 - Zero-downtime upgrades: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Zero-downtime upgrades (OPSX-06); when the caller uses it, the platform will be upgradable to a new version without interrupting tenants (OPSX-06). | TC-OPX01-006-J01 (proposed), TC-OPX01-006-P01 (proposed) | Proposed |
| OPX01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Zero-downtime upgrades (OPSX-06); when the caller uses it, jobs running during an upgrade will be completed or safely resumed without loss. | TC-OPX01-006-J02 (proposed), TC-OPX01-006-P02 (proposed) | Proposed |
| OPX01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Zero-downtime upgrades (OPSX-06); when the caller uses it, a new version will remain compatible with the previous version's requests for an agreed period. | TC-OPX01-006-J03 (proposed), TC-OPX01-006-P03 (proposed) | Proposed |
| OPX01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Zero-downtime upgrades (OPSX-06); when the caller uses it, an upgrade that fails checks will be reversed to the earlier version without loss of data. | TC-OPX01-006-J04 (proposed), TC-OPX01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-006-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-006-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-006-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-007 - Configurable sizing profiles: platform rules

Type BE | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable sizing profiles (OPSX-07); when the caller uses it, the platform will provide small, medium and large installation profiles for different customer volumes (OPSX-07). | TC-OPX01-007-J01 (proposed), TC-OPX01-007-P01 (proposed) | Proposed |
| OPX01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable sizing profiles (OPSX-07); when the caller uses it, each profile will list the machines, storage and settings it needs and the volume it is meant for. | TC-OPX01-007-J02 (proposed), TC-OPX01-007-P02 (proposed) | Proposed |
| OPX01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable sizing profiles (OPSX-07); when the caller uses it, an installation will be able to move from one profile to another without reinstalling. | TC-OPX01-007-J03 (proposed), TC-OPX01-007-P03 (proposed) | Proposed |
| OPX01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Configurable sizing profiles (OPSX-07); when the caller uses it, the platform will show an administrator how close the installation is to the limits of its profile. | TC-OPX01-007-J04 (proposed), TC-OPX01-007-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-OPX01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-OPX01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-OPX01-007-N04 | negative or error | The checks fail: the platform returns to the earlier version without loss of data and tells the operator. | Proposed |
| TC-OPX01-007-N05 | negative or error | The signed package fails its check on arrival: the platform refuses it and the operator asks for a new package. | Proposed |
| TC-OPX01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-OPX01-007-W01 | workflow | Journey W32: the steps of the workflow that touch this story (W32 server-side steps) | Proposed |

## US-OPX01-008 - Check access, input limits and audit of deployment, scalability and operations end to end

Type INT | workflow W32 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| OPX01-008-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-OPX01-008-S01 (proposed) | Proposed |
| OPX01-008-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-OPX01-008-S02 (proposed) | Proposed |
| OPX01-008-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-OPX01-008-S03 (proposed) | Proposed |
| OPX01-008-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-OPX01-008-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-OPX01-008-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-OPX01-008-W01 | workflow | Journey W32: the steps of the workflow that touch this story (end-to-end run of W32) | Proposed |

