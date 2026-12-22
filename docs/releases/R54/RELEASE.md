# Release R54

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-STR01-012): the structure route and the re-generation route are called with no sign-in, a wrong token, the platform administrator, another tenant, a deleted document and hostile identifiers, queries, bodies and settings. The pack also checks that a refused request keeps nothing, that no document text is ever recorded in the audit trail, that the structuring settings cannot be widened or set wrongly, that every asking for a build and every refusal is recorded, and runs one end-to-end flow. The pack found one hole, now closed: a re-generation request whose body was a list, a text or a number was taken as an empty body and started a build of the whole document; it is now refused with 422 naming the body (no body or an empty object still means the whole document).

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-STR01-012 Structuring security pack (API-CNT-06, API-CNT-07) | ST-STR01-012-IN-01 | S118 |
| US-RCH01-001 Table detection and extraction: server rules (API-CNT-03 (detailed)) | ST-RCH01-001-BE-01, ST-RCH01-001-BE-02, ST-RCH01-001-BE-03, ST-RCH01-001-BE-04, ST-RCH01-001-BE-05 | S119 |
| US-RCH01-002 Image and figure extraction: server rules (API-CNT-04 (detailed)) | ST-RCH01-002-BE-01, ST-RCH01-002-BE-02, ST-RCH01-002-BE-04, ST-RCH01-002-BE-05 | S120 |

Next: module 17 RCH (the build order continues); the screen stories US-OCR01-001, US-DOC01-001 and US-DOC01-002 come last.

## Sprints
S118 (built and closed 14 Dec 2026; see `sprints/S118/test-results/summary.md`).
S119 (built and closed 14 Dec 2026; see `sprints/S119/test-results/summary.md`).
S120 (built and closed 14 Dec 2026; see `sprints/S120/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S118 | the previous closing run (1923 Jest, 1539 pytest) | `sprints/S118/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1926 Jest passed; 1601 pytest passed, 30 skipped |
| S119 | the previous closing run (1926 Jest, 1601 pytest) | `sprints/S119/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1947 Jest passed; 1610 pytest passed, 30 skipped |
| S120 | the previous closing run (1947 Jest, 1610 pytest) | `sprints/S120/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1962 Jest passed; 1615 pytest passed, 30 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- The pack uses only synthetic tenants and documents it makes itself; no real documents.
- Teaching a correction, and defining type profiles, have no route yet, so the pack cannot call them; their rules are tested with the services.
- Lines drawn on the page (table rules) are not stored by the text extraction, so only the alignment of the text is used; a table with borders is found the same way as one without.
- A cell with several lines of text is read as several rows; a first-column cell with empty cells under it is a guess and is flagged.
- A table of a scanned page needs its text recognised first (OCR); the route does not run OCR itself.
- Tables are found again on every request (nothing is stored); a stored result and a review of flagged tables belong to the review module.
- The confidence level (default 70 percent) is a query value, not yet a tenant setting (Suggested).
- Rate limiting (429) is not wired into the test stack.
- A picture drawn inside a form object, or an inline picture (BI ... EI), is not found yet.
- A preview of a JPEG larger than 16 KB, and of CMYK, indexed, CCITT and JPEG 2000 pictures, needs an image library that is not in the project (Pending: product owner to approve one).
- A picture with a soft mask (transparency) is given without the mask.
- Pictures are read again on every request (nothing is stored); a stored result belongs with the review module.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
