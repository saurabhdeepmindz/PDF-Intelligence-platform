# Test cases - EPIC-SRC-01 (v0.1)

Built by `build_cases.py` from `stories.json` and the tags `@tc` and `@ac` in the test files. Do not edit by hand: change the story or the test and run again.

## Summary

| Item | Count |
|---|---|
| Stories | 7 |
| Acceptance criteria | 44 |
| Criteria with an automated test case | 0 |
| Criteria without one (gap) | 44 |
| Automated test cases found for these stories | 0 |
| Proposed cases (no test yet) | 125 |

Letters (v1.1): per criterion J Jest or Vitest, P pytest, E Playwright (same IDs as the story test plan), S security, C contract; extra cases V validation, N negative or error, W workflow journey, K keyboard.

## US-SRC01-001 - Full-text search: server rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-001-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the platform will search the text of documents, sections and their metadata for the keywords a caller supplies (SRCH-01). | TC-SRC01-001-J01 (proposed), TC-SRC01-001-P01 (proposed) | Proposed |
| SRC01-001-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the platform will let the caller narrow results with filters such as document type, date and labels (SRCH-01). | TC-SRC01-001-J02 (proposed), TC-SRC01-001-P02 (proposed) | Proposed |
| SRC01-001-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, each result will show the matching words highlighted in a short extract, together with the document, section and page it came from. | TC-SRC01-001-J03 (proposed), TC-SRC01-001-P03 (proposed) | Proposed |
| SRC01-001-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, results will be limited to the caller's own tenant and will never include another tenant's documents. | TC-SRC01-001-J04 (proposed), TC-SRC01-001-P04 (proposed) | Proposed |
| SRC01-001-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Full-text search (SRCH-01); when the caller uses it, the number of results per request and the longest allowed query will be limits set per tenant. | TC-SRC01-001-J05 (proposed), TC-SRC01-001-P05 (proposed) | Proposed |
| SRC01-001-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-SRC01-001-S01 (proposed) | Proposed |
| SRC01-001-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-SRC01-001-S02 (proposed) | Proposed |
| SRC01-001-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-SRC01-001-S03 (proposed) | Proposed |
| SRC01-001-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-SRC01-001-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-001-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-001-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-001-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-001-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-001-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-001-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-001-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-SRC01-001-C01 | API-SRC-01 | pytest | Proposed |

## US-SRC01-002 - Semantic (vector) search: platform rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-002-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Semantic (vector) search (SRCH-02); when the caller uses it, the platform will find passages by meaning rather than by exact words, using numeric representations of the text (SRCH-02). | TC-SRC01-002-J01 (proposed), TC-SRC01-002-P01 (proposed) | Proposed |
| SRC01-002-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Semantic (vector) search (SRCH-02); when the caller uses it, the platform will limit a meaning search to the tenant, to one collection or to one document, as the caller chooses (SRCH-02). | TC-SRC01-002-J02 (proposed), TC-SRC01-002-P02 (proposed) | Proposed |
| SRC01-002-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Semantic (vector) search (SRCH-02); when the caller uses it, the representation model will be replaceable through a setting, so that no single model is built into the platform. | TC-SRC01-002-J03 (proposed), TC-SRC01-002-P03 (proposed) | Proposed |
| SRC01-002-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Semantic (vector) search (SRCH-02); when the caller uses it, when the model is changed, the platform will be able to rebuild the stored representations of existing documents. | TC-SRC01-002-J04 (proposed), TC-SRC01-002-P04 (proposed) | Proposed |
| SRC01-002-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Semantic (vector) search (SRCH-02); when the caller uses it, the platform will be able to run meaning search inside the customer's own environment when the deployment requires it. | TC-SRC01-002-J05 (proposed), TC-SRC01-002-P05 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-002-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-002-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-002-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-002-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-002-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-002-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-002-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

## US-SRC01-003 - Hybrid ranking: platform rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-003-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid ranking (SRCH-03); when the caller uses it, the platform will combine the keyword score and the meaning score of each result into one ranking (SRCH-03). | TC-SRC01-003-J01 (proposed), TC-SRC01-003-P01 (proposed) | Proposed |
| SRC01-003-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid ranking (SRCH-03); when the caller uses it, the platform will let a tenant adjust how much weight each kind of score carries. | TC-SRC01-003-J02 (proposed), TC-SRC01-003-P02 (proposed) | Proposed |
| SRC01-003-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid ranking (SRCH-03); when the caller uses it, a caller will be able to ask for keyword only, meaning only or combined ranking in each request. | TC-SRC01-003-J03 (proposed), TC-SRC01-003-P03 (proposed) | Proposed |
| SRC01-003-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Hybrid ranking (SRCH-03); when the caller uses it, each result will show enough of its scoring for an administrator to understand why it ranked where it did. | TC-SRC01-003-J04 (proposed), TC-SRC01-003-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-003-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-003-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-003-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-003-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-003-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-003-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-003-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

## US-SRC01-004 - Collections / knowledge spaces: server rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-004-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Collections / knowledge spaces (SRCH-04); when the caller uses it, the platform will let a caller create, rename and delete named collections of documents (SRCH-04). | TC-SRC01-004-J01 (proposed), TC-SRC01-004-P01 (proposed) | Proposed |
| SRC01-004-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Collections / knowledge spaces (SRCH-04); when the caller uses it, the platform will let a caller add documents to, and remove documents from, a collection without changing the documents themselves. | TC-SRC01-004-J02 (proposed), TC-SRC01-004-P02 (proposed) | Proposed |
| SRC01-004-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Collections / knowledge spaces (SRCH-04); when the caller uses it, the platform will let a search or a question be limited to one collection or to several together (SRCH-04). | TC-SRC01-004-J03 (proposed), TC-SRC01-004-P03 (proposed) | Proposed |
| SRC01-004-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Collections / knowledge spaces (SRCH-04); when the caller uses it, a collection will hold only documents of its own tenant. | TC-SRC01-004-J04 (proposed), TC-SRC01-004-P04 (proposed) | Proposed |
| SRC01-004-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Collections / knowledge spaces (SRCH-04); when the caller uses it, deleting a collection will not delete the documents in it. | TC-SRC01-004-J05 (proposed), TC-SRC01-004-P05 (proposed) | Proposed |
| SRC01-004-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-SRC01-004-S01 (proposed) | Proposed |
| SRC01-004-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-SRC01-004-S02 (proposed) | Proposed |
| SRC01-004-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-SRC01-004-S03 (proposed) | Proposed |
| SRC01-004-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-SRC01-004-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-004-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-004-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-004-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-004-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-004-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-004-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-004-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-SRC01-004-C03 | API-SRC-03 | pytest | Proposed |
| TC-SRC01-004-C04 | API-SRC-04 | pytest | Proposed |
| TC-SRC01-004-C05 | API-SRC-05 | pytest | Proposed |
| TC-SRC01-004-C06 | API-SRC-06 | pytest | Proposed |
| TC-SRC01-004-C07 | API-SRC-07 | pytest | Proposed |
| TC-SRC01-004-C08 | API-SRC-08 | pytest | Proposed |
| TC-SRC01-004-C09 | API-SRC-09 | pytest | Proposed |

## US-SRC01-005 - Chat with document collections: server rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-005-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Chat with document collections (SRCH-05); when the caller uses it, the platform will answer a question in plain language using passages found across the documents of a collection (SRCH-05). | TC-SRC01-005-J01 (proposed), TC-SRC01-005-P01 (proposed) | Proposed |
| SRC01-005-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Chat with document collections (SRCH-05); when the caller uses it, every answer will carry citations that point back to the document, page and section it was drawn from (SRCH-05). | TC-SRC01-005-J02 (proposed), TC-SRC01-005-P02 (proposed) | Proposed |
| SRC01-005-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Chat with document collections (SRCH-05); when the caller uses it, the platform will say that no answer was found when the documents do not support one, and will not invent one. | TC-SRC01-005-J03 (proposed), TC-SRC01-005-P03 (proposed) | Proposed |
| SRC01-005-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Chat with document collections (SRCH-05); when the caller uses it, a conversation will keep its earlier questions so that follow-up questions are understood. | TC-SRC01-005-J04 (proposed), TC-SRC01-005-P04 (proposed) | Proposed |
| SRC01-005-A05 | Given the pre-requisites of section 7 are met and the caller has the right to use Chat with document collections (SRCH-05); when the caller uses it, the AI service used will be chosen through the model gateway, so that it can be replaced. | TC-SRC01-005-J05 (proposed), TC-SRC01-005-P05 (proposed) | Proposed |
| SRC01-005-A06 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-SRC01-005-S01 (proposed) | Proposed |
| SRC01-005-A07 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-SRC01-005-S02 (proposed) | Proposed |
| SRC01-005-A08 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-SRC01-005-S03 (proposed) | Proposed |
| SRC01-005-A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-SRC01-005-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-005-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-005-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-005-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-005-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-005-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-005-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-005-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

### Contract cases (from the story contracts)

| Test case | Contract | Layer | State |
|---|---|---|---|
| TC-SRC01-005-C02 | API-SRC-02 | pytest | Proposed |

## US-SRC01-006 - Permission-aware results: platform rules

Type BE | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-006-A01 | Given the pre-requisites of section 7 are met and the caller has the right to use Permission-aware results (SRCH-06); when the caller uses it, the platform will return only results from documents and sections the asking person is allowed to see (SRCH-06). | TC-SRC01-006-J01 (proposed), TC-SRC01-006-P01 (proposed) | Proposed |
| SRC01-006-A02 | Given the pre-requisites of section 7 are met and the caller has the right to use Permission-aware results (SRCH-06); when the caller uses it, the platform will apply the same rule to counts, extracts, highlights and answers, not only to titles. | TC-SRC01-006-J02 (proposed), TC-SRC01-006-P02 (proposed) | Proposed |
| SRC01-006-A03 | Given the pre-requisites of section 7 are met and the caller has the right to use Permission-aware results (SRCH-06); when the caller uses it, the platform will check access at the time of each search, so that a change of rights takes effect at once. | TC-SRC01-006-J03 (proposed), TC-SRC01-006-P03 (proposed) | Proposed |
| SRC01-006-A04 | Given the pre-requisites of section 7 are met and the caller has the right to use Permission-aware results (SRCH-06); when the caller uses it, an unpublished document will not appear in results for an end user. | TC-SRC01-006-J04 (proposed), TC-SRC01-006-P04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-006-N01 | negative or error | The caller lacks the permission: the server answers 403 and writes a security-log entry. | Proposed |
| TC-SRC01-006-N02 | negative or error | A field is wrong: the server answers 422 and names the field; nothing is saved. | Proposed |
| TC-SRC01-006-N03 | negative or error | The caller sends more than the limit: the server answers 429 with the rate-limit headers. | Proposed |
| TC-SRC01-006-N04 | negative or error | No result matches, so an empty list is returned with a hint to widen the search. | Proposed |
| TC-SRC01-006-N05 | negative or error | A document is not yet indexed, so it does not appear until processing finishes. | Proposed |
| TC-SRC01-006-V01 | validation | Every field: Type, length, format and range of the contract -> 422 VALIDATION_FAILED naming the field | Proposed |
| TC-SRC01-006-W01 | workflow | Journey W11: the steps of the workflow that touch this story (W11 server-side steps) | Proposed |

## US-SRC01-007 - Check access, input limits and audit of semantic search and knowledge base end to end

Type INT | workflow W11 | screens -

### Acceptance criteria to test cases

| AC | Criterion | Test cases | State |
|---|---|---|---|
| SRC01-007-A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and writes a security-log entry; no operation is open unless it is on the public list. | TC-SRC01-007-S01 (proposed) | Proposed |
| SRC01-007-A02 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the server answers 422 with the standard error and nothing is stored. | TC-SRC01-007-S02 (proposed) | Proposed |
| SRC01-007-A03 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused with 429 or 413 and the rate-limit headers. | TC-SRC01-007-S03 (proposed) | Proposed |
| SRC01-007-A04 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | TC-SRC01-007-S04 (proposed) | Proposed |

### Proposed negative, validation and workflow cases (from the story text)

Only a case whose text is not already covered by an automated case is built; the tester removes a row that is covered.

| Test case | Kind | Case | State |
|---|---|---|---|
| TC-SRC01-007-N01 | negative or error | A test fails: the owner of the contract is the first suspect (contract rule); the defect goes to the story that owns the contract. | Proposed |
| TC-SRC01-007-W01 | workflow | Journey W11: the steps of the workflow that touch this story (end-to-end run of W11) | Proposed |

