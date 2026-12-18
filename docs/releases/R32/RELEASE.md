# Release R32

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-ING01-010): every built ING operation is called as each caller type and with hostile input, and the answers are checked against the contract. Opens Release R32.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-ING01-010 ING security pack (API-DOC-01 to 05, API-DOC-08, API-DOC-11, API-BAT-01 to 03, API-PIP-06) | ST-ING01-010-IN-01 | S61 |

Next: module 11 VAL. Connectors (US-ING01-005) own no routes and come later.

## Sprints
S61 (built and closed 14 Dec 2026; see `sprints/S61/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S61 | the previous closing run (1325 Jest, 721 pytest) | `sprints/S61/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1326 Jest passed; 825 pytest passed, 24 skipped |

## Open in this release
- The pack is tests/security/ing/test_ing_security.py (104 passing cases, 1 skipped). It covers the eleven built operations: no sign-in and a wrong token (401), the platform administrator on tenant operations (403), a tenant that does not own the record (404), hostile identifiers in the path, wrong list queries, hostile text in fields, wrong JSON bodies, files that are not PDFs, bad parts and checksums, inside-network addresses for the fetch, ZIP names with paths, body and file size limits, and the audit trail without file content or tokens.
- Defect found and fixed in this sprint: a NUL character in a title, tag or metadata value made the database refuse the write and the server answered 500. Fields now refuse control characters other than tab and line breaks with 422 naming the field (checkFields in the documents library, unit-tested).
- The file name of the pack is test_ing_security.py, not test_security.py as the LLD lists, because file names must be unique across tests/; the LLD name is updated in the mirror note.
- A wrong token on an upload route still lets the router read the body before the guard answers 401 (a caller with no credential at all is refused before any file is read). The answer is still 401 for a well-formed request; reading is limited by the size limits. Noted, not changed.
- 429 rate limiting is still not wired; the case is a named skip with owner product owner.

## Go / no-go
Open until the release closes. The decision is the product owner's.
