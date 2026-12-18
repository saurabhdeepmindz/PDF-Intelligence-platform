# Release R32

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-ING01-010): every built ING operation is called as each caller type and with hostile input, and the answers are checked against the contract. Opens Release R32.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-ING01-010 ING security pack (API-DOC-01 to 05, API-DOC-08, API-DOC-11, API-BAT-01 to 03, API-PIP-06) | ST-ING01-010-IN-01 | S61 |
| US-VAL01-001, US-VAL01-002 File signature validation, size and page-count limits (none owned (checks run inside the upload routes API-DOC-01, API-DOC-05, API-BAT-01 and the tenant setting of API-TEN-10)) | ST-VAL01-001-BE-01, BE-02; ST-VAL01-002-BE-01, BE-02 | S62 |

Next: module 11 VAL. Connectors (US-ING01-005) own no routes and come later.

## Sprints
S61 (built and closed 14 Dec 2026; see `sprints/S61/test-results/summary.md`).
S62 (built and closed 14 Dec 2026; see `sprints/S62/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S61 | the previous closing run (1325 Jest, 721 pytest) | `sprints/S61/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1326 Jest passed; 825 pytest passed, 24 skipped |
| S62 | the previous closing run (1326 Jest, 825 pytest) | `sprints/S62/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1339 Jest passed; 833 pytest passed, 24 skipped |

## Open in this release
- The pack is tests/security/ing/test_ing_security.py (104 passing cases, 1 skipped). It covers the eleven built operations: no sign-in and a wrong token (401), the platform administrator on tenant operations (403), a tenant that does not own the record (404), hostile identifiers in the path, wrong list queries, hostile text in fields, wrong JSON bodies, files that are not PDFs, bad parts and checksums, inside-network addresses for the fetch, ZIP names with paths, body and file size limits, and the audit trail without file content or tokens.
- Defect found and fixed in this sprint: a NUL character in a title, tag or metadata value made the database refuse the write and the server answered 500. Fields now refuse control characters other than tab and line breaks with 422 naming the field (checkFields in the documents library, unit-tested).
- The file name of the pack is test_ing_security.py, not test_security.py as the LLD lists, because file names must be unique across tests/; the LLD name is updated in the mirror note.
- A wrong token on an upload route still lets the router read the body before the guard answers 401 (a caller with no credential at all is refused before any file is read). The answer is still 401 for a well-formed request; reading is limited by the size limits. Noted, not changed.
- 429 rate limiting is still not wired; the case is a named skip with owner product owner.
- The checks run in the shared intake step (single upload, upload by reference, each file of a batch). The content decides: the signature %PDF- must be in the first 1024 bytes; the file name and the declared type are not used. A file with a PDF signature is accepted whatever its name.
- Size and page count are held to tenant limits. A refusal says which limit, the value found and the value allowed (for example: has too many pages (found 3000, allowed 2000; setting max_pages)). New tenant setting max_pages: 1 to 10000, default 2000 (Suggested; AC-VAL-08 asks for a default agreed with the customer). Size stays max_upload_mb (413 on the single upload route, as before).
- Page count is an estimate read from page objects and the page tree with plain searches (no PDF parser yet). It is exact for ordinary files and 0 when the pages are packed in compressed object streams; 0 is never refused. A real parser comes with the Python step in the worker.
- The outcome is recorded in the audit trail: a refusal carries the check (signature, size or pages) and, for a limit, the limit name, found and allowed; an accepted file records its page count and PDF version. File content is never recorded. A separate stored validation record per document is not made (the audit trail is the record).
- Accepted file types are the constant list application/pdf; it becomes a setting when the customer answers the query on other file types (AC-VAL-04).
- The large-file resumable upload joins its parts in storage, so its joined file is not read for pages here; its signature and size are already checked. Page count for that route comes with the worker step.
- The stories own no contract; no new route. The rules sit in libs/documents/src/validation (the LLD named libs/tenancy; this keeps them beside the intake that uses them). The Python step classes of the LLD are built later with the worker.
- 429 rate limiting is still not wired.

## Go / no-go
Open until the release closes. The decision is the product owner's.
