# Test cases - EPIC-RDX-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 7 |
| Acceptance criteria | 44 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 44 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 119 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-RDX01-001 - PII / sensitive data detection: server rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use PII / sensitive data detection (CMPL-01); when the caller uses it, the platform will detect personal and sensitive data, including Aadhaar numbers, PAN numbers, phone numbers, email addresses and bank details (CMPL-01). | TC-RDX01-001-J01 (proposed), TC-RDX01-001-P01 (proposed) | Proposed |
| RDX01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use PII / sensitive data detection (CMPL-01); when the caller uses it, each detection will carry its type, its page and its position in the document. | TC-RDX01-001-J02 (proposed), TC-RDX01-001-P02 (proposed) | Proposed |
| RDX01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use PII / sensitive data detection (CMPL-01); when the caller uses it, the platform will give a confidence level with each detection, so that a person can review doubtful ones. | TC-RDX01-001-J03 (proposed), TC-RDX01-001-P03 (proposed) | Proposed |
| RDX01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use PII / sensitive data detection (CMPL-01); when the caller uses it, a tenant will be able to add data types of its own to the detection list. | TC-RDX01-001-J04 (proposed), TC-RDX01-001-P04 (proposed) | Proposed |
| RDX01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use PII / sensitive data detection (CMPL-01); when the caller uses it, detections will be visible only to the tenant that owns the document. | TC-RDX01-001-J05 (proposed), TC-RDX01-001-P05 (proposed) | Proposed |
| RDX01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RDX01-001-S01 (proposed) | Proposed |
| RDX01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RDX01-001-S02 (proposed) | Proposed |
| RDX01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RDX01-001-S03 (proposed) | Proposed |
| RDX01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RDX01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-001-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-001-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-001-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RDX01-001-C29 | API-DOC-29 | pytest | Proposed |

## US-RDX01-002 - Redaction: platform rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Redaction (CMPL-02); when the caller uses it, the platform will remove the selected content from the document itself, so that it cannot be copied or recovered (CMPL-02). | TC-RDX01-002-J01 (proposed), TC-RDX01-002-P01 (proposed) | Proposed |
| RDX01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Redaction (CMPL-02); when the caller uses it, the platform will support redaction chosen by a person and redaction suggested by AI (CMPL-02). | TC-RDX01-002-J02 (proposed), TC-RDX01-002-P02 (proposed) | Proposed |
| RDX01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Redaction (CMPL-02); when the caller uses it, suggested redactions will be applied only after a person approves them. | TC-RDX01-002-J03 (proposed), TC-RDX01-002-P03 (proposed) | Proposed |
| RDX01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Redaction (CMPL-02); when the caller uses it, a redacted document will be saved as a new version, and the original will be kept under the tenant's retention rules. | TC-RDX01-002-J04 (proposed), TC-RDX01-002-P04 (proposed) | Proposed |
| RDX01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Redaction (CMPL-02); when the caller uses it, each redaction will be recorded with who requested it and when. | TC-RDX01-002-J05 (proposed), TC-RDX01-002-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-002-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-002-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-002-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

## US-RDX01-003 - Digital signature verification: server rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital signature verification (CMPL-03); when the caller uses it, the platform will validate the digital signatures present in a PDF and their certificates (CMPL-03). | TC-RDX01-003-J01 (proposed), TC-RDX01-003-P01 (proposed) | Proposed |
| RDX01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital signature verification (CMPL-03); when the caller uses it, the result will say, for each signature, who signed, when, and whether the document has changed since. | TC-RDX01-003-J02 (proposed), TC-RDX01-003-P02 (proposed) | Proposed |
| RDX01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital signature verification (CMPL-03); when the caller uses it, the platform will report an expired or untrusted certificate as a distinct reason. | TC-RDX01-003-J03 (proposed), TC-RDX01-003-P03 (proposed) | Proposed |
| RDX01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital signature verification (CMPL-03); when the caller uses it, the list of trusted certificate authorities will be a setting of the tenant. | TC-RDX01-003-J04 (proposed), TC-RDX01-003-P04 (proposed) | Proposed |
| RDX01-003-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RDX01-003-S01 (proposed) | Proposed |
| RDX01-003-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RDX01-003-S02 (proposed) | Proposed |
| RDX01-003-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RDX01-003-S03 (proposed) | Proposed |
| RDX01-003-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RDX01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-003-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-003-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-003-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RDX01-003-C30 | API-DOC-30 | pytest | Proposed |

## US-RDX01-004 - Digital / e-signing: server rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital / e-signing (CMPL-04); when the caller uses it, the platform will be able to apply a digital signature to a document (CMPL-04). | TC-RDX01-004-J01 (proposed), TC-RDX01-004-P01 (proposed) | Proposed |
| RDX01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital / e-signing (CMPL-04); when the caller uses it, the platform will integrate with outside e-sign providers, so that a document can be sent for signature and the signed result returned (CMPL-04). | TC-RDX01-004-J02 (proposed), TC-RDX01-004-P02 (proposed) | Proposed |
| RDX01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital / e-signing (CMPL-04); when the caller uses it, the provider will be a separate, replaceable piece, chosen per tenant. | TC-RDX01-004-J03 (proposed), TC-RDX01-004-P03 (proposed) | Proposed |
| RDX01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital / e-signing (CMPL-04); when the caller uses it, the signed document will be stored as a new version, with the signers and times recorded. | TC-RDX01-004-J04 (proposed), TC-RDX01-004-P04 (proposed) | Proposed |
| RDX01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Digital / e-signing (CMPL-04); when the caller uses it, signing keys and provider credentials will be held by the tenant and kept secret. | TC-RDX01-004-J05 (proposed), TC-RDX01-004-P05 (proposed) | Proposed |
| RDX01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RDX01-004-S01 (proposed) | Proposed |
| RDX01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RDX01-004-S02 (proposed) | Proposed |
| RDX01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RDX01-004-S03 (proposed) | Proposed |
| RDX01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RDX01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-004-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-004-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-004-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-RDX01-004-C31 | API-DOC-31 | pytest | Proposed |

## US-RDX01-005 - Data masking for AI: platform rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Data masking for AI (CMPL-05); when the caller uses it, the platform will mask sensitive data in any text before it is sent to an external AI model (CMPL-05). | TC-RDX01-005-J01 (proposed), TC-RDX01-005-P01 (proposed) | Proposed |
| RDX01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Data masking for AI (CMPL-05); when the caller uses it, the platform will restore the masked values in the answer received, for the tenant's own view. | TC-RDX01-005-J02 (proposed), TC-RDX01-005-P02 (proposed) | Proposed |
| RDX01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Data masking for AI (CMPL-05); when the caller uses it, the platform will use the detection capability to decide what to mask, and tenants will be able to extend the list. | TC-RDX01-005-J03 (proposed), TC-RDX01-005-P03 (proposed) | Proposed |
| RDX01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Data masking for AI (CMPL-05); when the caller uses it, the platform will record that masking was applied for each AI request, without storing the real values in the record. | TC-RDX01-005-J04 (proposed), TC-RDX01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-005-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-005-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-005-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

## US-RDX01-006 - Consent & data-protection controls: platform rules

Type BE | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses it, the platform will support data-subject requests, such as access, correction and erasure (CMPL-06). | TC-RDX01-006-J01 (proposed), TC-RDX01-006-P01 (proposed) | Proposed |
| RDX01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses it, the platform will support purpose limitation, by recording the purpose for which data was collected (CMPL-06). | TC-RDX01-006-J02 (proposed), TC-RDX01-006-P02 (proposed) | Proposed |
| RDX01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses it, the platform will support data-residency choices, by keeping a tenant's data in the region the tenant has chosen (CMPL-06). | TC-RDX01-006-J03 (proposed), TC-RDX01-006-P03 (proposed) | Proposed |
| RDX01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses it, each data-subject request will be recorded with its status and its dates. | TC-RDX01-006-J04 (proposed), TC-RDX01-006-P04 (proposed) | Proposed |
| RDX01-006-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Consent & data-protection controls (CMPL-06); when the caller uses it, an erasure will remove the data from all copies and results held by the platform, and will be recorded. | TC-RDX01-006-J05 (proposed), TC-RDX01-006-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-RDX01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-RDX01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-RDX01-006-N04 | negative or error | The tenant does not require a review, so the platform removes the proposed items directly. | Proposed |
| TC-RDX01-006-N05 | negative or error | The reviewer rejects an item, so it stays in the copy. | Proposed |
| TC-RDX01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-RDX01-006-W01 | workflow | Journey W18: the steps of the workflow that touch this story (W18 server-side steps) | Proposed |

## US-RDX01-007 - Check access, input limits and audit of redaction, signatures and compliance end to end

Type INT | workflow W18 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| RDX01-007-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-RDX01-007-S01 (proposed) | Proposed |
| RDX01-007-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-RDX01-007-S02 (proposed) | Proposed |
| RDX01-007-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-RDX01-007-S03 (proposed) | Proposed |
| RDX01-007-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-RDX01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-RDX01-007-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-RDX01-007-W01 | workflow | Journey W18: the steps of the workflow that touch this story (end-to-end run of W18) | Proposed |

