# Test cases - EPIC-ING-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 10 |
| Acceptance criteria | 74 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 74 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 192 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-ING01-001 - Single file upload: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Single file upload (ING-01); when the caller uses it, the platform will accept one PDF document per request through the REST API, with a title, a description and custom metadata supplied by the caller (ING-01). | TC-ING01-001-J01 (proposed), TC-ING01-001-P01 (proposed) | Proposed |
| ING01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Single file upload (ING-01); when the caller uses it, the platform will answer a successful upload with a unique document number that identifies the document in every later request. | TC-ING01-001-J02 (proposed), TC-ING01-001-P02 (proposed) | Proposed |
| ING01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Single file upload (ING-01); when the caller uses it, the same operation will be offered through the SDK, with the same inputs and the same answer. | TC-ING01-001-J03 (proposed), TC-ING01-001-P03 (proposed) | Proposed |
| ING01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Single file upload (ING-01); when the caller uses it, the embeddable upload widget named in the source will be delivered with the client-side screens, after the API and the SDK. | TC-ING01-001-J04 (proposed), TC-ING01-001-P04 (proposed) | Proposed |
| ING01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Single file upload (ING-01); when the caller uses it, a request with no file, or with a title longer than the agreed limit, will be refused with a clear reason that names the problem. | TC-ING01-001-J05 (proposed), TC-ING01-001-P05 (proposed) | Proposed |
| ING01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-001-S01 (proposed) | Proposed |
| ING01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-001-S02 (proposed) | Proposed |
| ING01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-001-S03 (proposed) | Proposed |
| ING01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-001-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-001-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-001-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-001-C01 | API-DOC-01 | pytest | Proposed |

## US-ING01-002 - Bulk / batch upload: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Bulk / batch upload (ING-02); when the caller uses it, the platform will accept several files in one request, or one ZIP file, as a batch (ING-02). | TC-ING01-002-J01 (proposed), TC-ING01-002-P01 (proposed) | Proposed |
| ING01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Bulk / batch upload (ING-02); when the caller uses it, each file in a batch will be tracked as its own job, with its own document number and its own status. | TC-ING01-002-J02 (proposed), TC-ING01-002-P02 (proposed) | Proposed |
| ING01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Bulk / batch upload (ING-02); when the caller uses it, the platform will return a batch number and will report the batch as a whole, showing how many files are complete, still running and failed. | TC-ING01-002-J03 (proposed), TC-ING01-002-P03 (proposed) | Proposed |
| ING01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Bulk / batch upload (ING-02); when the caller uses it, a failure of one file will not stop or fail the other files of the batch. | TC-ING01-002-J04 (proposed), TC-ING01-002-P04 (proposed) | Proposed |
| ING01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Bulk / batch upload (ING-02); when the caller uses it, the maximum number of files and the maximum total size of one batch will be limits set per tenant. | TC-ING01-002-J05 (proposed), TC-ING01-002-P05 (proposed) | Proposed |
| ING01-002-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-002-S01 (proposed) | Proposed |
| ING01-002-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-002-S02 (proposed) | Proposed |
| ING01-002-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-002-S03 (proposed) | Proposed |
| ING01-002-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-002-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-002-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-002-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-002-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-002-C01 | API-BAT-01 | pytest | Proposed |
| TC-ING01-002-C02 | API-BAT-02 | pytest | Proposed |
| TC-ING01-002-C03 | API-BAT-03 | pytest | Proposed |

## US-ING01-003 - Large file & resumable upload: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Large file & resumable upload (ING-03); when the caller uses it, the platform will accept a large file as a series of numbered pieces and join them into one document (ING-03). | TC-ING01-003-J01 (proposed), TC-ING01-003-P01 (proposed) | Proposed |
| ING01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Large file & resumable upload (ING-03); when the caller uses it, the platform will let a sender ask which pieces have been received, so that an interrupted upload continues from the first missing piece. | TC-ING01-003-J02 (proposed), TC-ING01-003-P02 (proposed) | Proposed |
| ING01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Large file & resumable upload (ING-03); when the caller uses it, an upload that is not completed within a set time will be cancelled and its stored pieces removed. | TC-ING01-003-J03 (proposed), TC-ING01-003-P03 (proposed) | Proposed |
| ING01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Large file & resumable upload (ING-03); when the caller uses it, the platform will check that the joined document is complete and unchanged before it accepts it. | TC-ING01-003-J04 (proposed), TC-ING01-003-P04 (proposed) | Proposed |
| ING01-003-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Large file & resumable upload (ING-03); when the caller uses it, the largest accepted file size will be a limit set per tenant, with a platform maximum. | TC-ING01-003-J05 (proposed), TC-ING01-003-P05 (proposed) | Proposed |
| ING01-003-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-003-S01 (proposed) | Proposed |
| ING01-003-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-003-S02 (proposed) | Proposed |
| ING01-003-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-003-S03 (proposed) | Proposed |
| ING01-003-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-003-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-003-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-003-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-003-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-003-C02 | API-DOC-02 | pytest | Proposed |
| TC-ING01-003-C04 | API-DOC-04 | pytest | Proposed |
| TC-ING01-003-C03 | API-DOC-03 | pytest | Proposed |

## US-ING01-004 - Ingest by reference: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Ingest by reference (ING-04); when the caller uses it, the platform will be able to fetch a document from a web address, a cloud storage location or a shared network folder named by the caller (ING-04). | TC-ING01-004-J01 (proposed), TC-ING01-004-P01 (proposed) | Proposed |
| ING01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Ingest by reference (ING-04); when the caller uses it, the platform will fetch the file only from locations the tenant has been allowed to use, and only with the credentials the tenant supplied. | TC-ING01-004-J02 (proposed), TC-ING01-004-P02 (proposed) | Proposed |
| ING01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Ingest by reference (ING-04); when the caller uses it, the platform will record the location the document came from with the document. | TC-ING01-004-J03 (proposed), TC-ING01-004-P03 (proposed) | Proposed |
| ING01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Ingest by reference (ING-04); when the caller uses it, a location that cannot be reached, or a file that is not a supported document, will end in a failed status with a clear reason. | TC-ING01-004-J04 (proposed), TC-ING01-004-P04 (proposed) | Proposed |
| ING01-004-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-004-S01 (proposed) | Proposed |
| ING01-004-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-004-S02 (proposed) | Proposed |
| ING01-004-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-004-S03 (proposed) | Proposed |
| ING01-004-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-004-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-004-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-004-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-004-C05 | API-DOC-05 | pytest | Proposed |

## US-ING01-005 - Connector-based ingestion: platform rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Connector-based ingestion (ING-05); when the caller uses it, the platform will be able to collect new documents from email inboxes, SharePoint, Google Drive, SFTP and watched folders on a schedule set by the tenant (ING-05). | TC-ING01-005-J01 (proposed), TC-ING01-005-P01 (proposed) | Proposed |
| ING01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Connector-based ingestion (ING-05); when the caller uses it, a document will be collected only once, even when the same location is checked again. | TC-ING01-005-J02 (proposed), TC-ING01-005-P02 (proposed) | Proposed |
| ING01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Connector-based ingestion (ING-05); when the caller uses it, each connector will be a separate, replaceable piece, so that a new kind of location can be added without changing the rest of the platform. | TC-ING01-005-J03 (proposed), TC-ING01-005-P03 (proposed) | Proposed |
| ING01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Connector-based ingestion (ING-05); when the caller uses it, a connector that cannot reach its location will report the problem to the tenant administrator. | TC-ING01-005-J04 (proposed), TC-ING01-005-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-005-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-005-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-005-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

## US-ING01-006 - Client-supplied metadata & tags: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Client-supplied metadata & tags (ING-06); when the caller uses it, the platform will store, with every document, name and value metadata, tags, an external reference number and owner information supplied by the caller (ING-06). | TC-ING01-006-J01 (proposed), TC-ING01-006-P01 (proposed) | Proposed |
| ING01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Client-supplied metadata & tags (ING-06); when the caller uses it, the platform will return the metadata with the document and will allow documents to be found by it. | TC-ING01-006-J02 (proposed), TC-ING01-006-P02 (proposed) | Proposed |
| ING01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Client-supplied metadata & tags (ING-06); when the caller uses it, the metadata will belong to the tenant and will be visible only to that tenant. | TC-ING01-006-J03 (proposed), TC-ING01-006-P03 (proposed) | Proposed |
| ING01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Client-supplied metadata & tags (ING-06); when the caller uses it, the metadata of an existing document will be changeable later, with each change recorded. | TC-ING01-006-J04 (proposed), TC-ING01-006-P04 (proposed) | Proposed |
| ING01-006-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Client-supplied metadata & tags (ING-06); when the caller uses it, the number and size of metadata entries per document will be limited per tenant. | TC-ING01-006-J05 (proposed), TC-ING01-006-P05 (proposed) | Proposed |
| ING01-006-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-006-S01 (proposed) | Proposed |
| ING01-006-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-006-S02 (proposed) | Proposed |
| ING01-006-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-006-S03 (proposed) | Proposed |
| ING01-006-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-006-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-006-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-006-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-006-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-006-C08 | API-DOC-08 | pytest | Proposed |

## US-ING01-007 - Processing profile selection: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-007-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing profile selection (ING-07); when the caller uses it, the caller will be able to name, at upload time, the processing profile to run on the document (ING-07). | TC-ING01-007-J01 (proposed), TC-ING01-007-P01 (proposed) | Proposed |
| ING01-007-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing profile selection (ING-07); when the caller uses it, the platform will offer ready-made profiles, with at least 'extract only' and 'extract and AI structure'. | TC-ING01-007-J02 (proposed), TC-ING01-007-P02 (proposed) | Proposed |
| ING01-007-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing profile selection (ING-07); when the caller uses it, a tenant will be able to set a default profile that applies when the caller names none. | TC-ING01-007-J03 (proposed), TC-ING01-007-P03 (proposed) | Proposed |
| ING01-007-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing profile selection (ING-07); when the caller uses it, a profile that is not allowed for the tenant will be refused at upload with a clear reason. | TC-ING01-007-J04 (proposed), TC-ING01-007-P04 (proposed) | Proposed |
| ING01-007-A05 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-007-S01 (proposed) | Proposed |
| ING01-007-A06 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-007-S02 (proposed) | Proposed |
| ING01-007-A07 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-007-S03 (proposed) | Proposed |
| ING01-007-A08 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-007-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-007-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-007-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-007-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-007-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-007-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-007-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-007-C06 | API-PIP-06 | pytest | Proposed |

## US-ING01-008 - Duplicate detection: platform rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-008-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Duplicate detection (ING-08); when the caller uses it, the platform will recognise a file whose content is identical to a file the same tenant already holds (ING-08). | TC-ING01-008-J01 (proposed), TC-ING01-008-P01 (proposed) | Proposed |
| ING01-008-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Duplicate detection (ING-08); when the caller uses it, the platform will be able to reuse the earlier results for such a file, when the tenant has allowed it. | TC-ING01-008-J02 (proposed), TC-ING01-008-P02 (proposed) | Proposed |
| ING01-008-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Duplicate detection (ING-08); when the caller uses it, the platform will tell the caller when a duplicate is found and will give the number of the existing document. | TC-ING01-008-J03 (proposed), TC-ING01-008-P03 (proposed) | Proposed |
| ING01-008-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Duplicate detection (ING-08); when the caller uses it, documents of different tenants will never be compared or linked. | TC-ING01-008-J04 (proposed), TC-ING01-008-P04 (proposed) | Proposed |
| ING01-008-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Duplicate detection (ING-08); when the caller uses it, the tenant will choose whether a duplicate is refused, stored as a new version, or linked to the first. | TC-ING01-008-J05 (proposed), TC-ING01-008-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-008-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-008-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-008-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-008-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-008-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-008-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-008-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

## US-ING01-009 - Processing status tracking: server rules

Type BE | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-009-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing status tracking (ING-09); when the caller uses it, every document will carry one of the statuses Uploaded, Queued, Processing, Needs Review, Completed or Failed (ING-09). | TC-ING01-009-J01 (proposed), TC-ING01-009-P01 (proposed) | Proposed |
| ING01-009-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing status tracking (ING-09); when the caller uses it, the platform will show how far processing has progressed, as a percentage or as steps completed. | TC-ING01-009-J02 (proposed), TC-ING01-009-P02 (proposed) | Proposed |
| ING01-009-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing status tracking (ING-09); when the caller uses it, a Failed document will carry a reason a person can understand. | TC-ING01-009-J03 (proposed), TC-ING01-009-P03 (proposed) | Proposed |
| ING01-009-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing status tracking (ING-09); when the caller uses it, every change of status will be recorded with its time. | TC-ING01-009-J04 (proposed), TC-ING01-009-P04 (proposed) | Proposed |
| ING01-009-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Processing status tracking (ING-09); when the caller uses it, a caller will be able to ask for the status of one document or of a whole batch. | TC-ING01-009-J05 (proposed), TC-ING01-009-P05 (proposed) | Proposed |
| ING01-009-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-009-S01 (proposed) | Proposed |
| ING01-009-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-009-S02 (proposed) | Proposed |
| ING01-009-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-009-S03 (proposed) | Proposed |
| ING01-009-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-009-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-009-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-ING01-009-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-ING01-009-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-ING01-009-N04 | negative or error | The request has no file, a title that is too long, or a profile the tenant may not use, so the platform refuses it with a clear reason. | Proposed |
| TC-ING01-009-N05 | negative or error | An identical file already exists for the tenant, so the platform reports the earlier document number and follows the tenant's duplicate choice. | Proposed |
| TC-ING01-009-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-ING01-009-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (W1 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-ING01-009-C11 | API-DOC-11 | pytest | Proposed |

## US-ING01-010 - Check access, input limits and audit of document ingestion, batches and connectors end to end

Type INT | workflow W1, W2, W35 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| ING01-010-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-ING01-010-S01 (proposed) | Proposed |
| ING01-010-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-ING01-010-S02 (proposed) | Proposed |
| ING01-010-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-ING01-010-S03 (proposed) | Proposed |
| ING01-010-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-ING01-010-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-ING01-010-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-ING01-010-W01 | workflow | Journey W1, W2, W35: the steps of the workflow that touch this story (end-to-end run of W1, W2, W35) | Proposed |

