# Release R47

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-EXT01-010): both content operations (text and layout) are called with no sign-in, a wrong token, the platform administrator, another tenant, a deleted document and hostile identifiers, queries and bodies. The pack also checks that a refused request stores nothing, that hostile text inside a file is only data, that audit entries carry no file text, and runs one end-to-end flow. No production code changed; the pack found no hole.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-010 EXT security pack (API-CNT-01, API-CNT-02) | ST-EXT01-010-IN-01 | S97 |
| US-OCR01-002 OCR for scanned pages: server rules (API-CNT-08) | ST-OCR01-002-BE-01, ST-OCR01-002-BE-02, ST-OCR01-002-BE-03, ST-OCR01-002-BE-04, ST-OCR01-002-BE-05 | S98 |
| US-OCR01-003 Automatic OCR routing: platform rules (API-CNT-08 (routing, pages, source added)) | ST-OCR01-003-BE-01 | S99 |

Next: the two screen stories US-DOC01-001 and 002 come last; the next module in the build order is 15 OCR.

## Sprints
S97 (built and closed 14 Dec 2026; see `sprints/S97/test-results/summary.md`).
S98 (built and closed 14 Dec 2026; see `sprints/S98/test-results/summary.md`).
S99 (built and closed 14 Dec 2026; see `sprints/S99/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S97 | the previous closing run (1643 Jest, 1349 pytest) | `sprints/S97/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1643 Jest passed; 1414 pytest passed, 28 skipped |
| S98 | the previous closing run (1643 Jest, 1414 pytest) | `sprints/S98/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1662 Jest passed; 1421 pytest passed, 28 skipped |
| S99 | the previous closing run (1662 Jest, 1421 pytest) | `sprints/S99/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1674 Jest passed; 1425 pytest passed, 28 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- A query or header above the server limit is refused by the HTTP server (431) before the route; the pack accepts 414, 422 or 431.
- The pack uses only the synthetic tenants and PDF files it makes itself; no real documents.
- The engine is a stand-in that reads only the project's test typeface (capital letters, digits and a few marks); real scans give no words. The real engine (open-source or a cloud service) is a product-owner decision after the licence review.
- A picture is taken to fill the page; pictures placed on part of a page are scaled over the whole page.
- Only 8-bit grey or colour pictures without JPEG, JPEG 2000, CCITT, JBIG2 or LZW compression are opened; others give an unreadable page with the reason.
- The result is read on the first request (the real worker comes later) and shared per version.
- Handwriting, languages, pre-processing and the searchable PDF are later stories.
- Usable text means at least 3 letters or digits and no part that the reader could not decode (Suggested for KCHSL).
- Routing off with no page named recognises every page that has a picture; with pages named it recognises only those pages (Suggested for KCHSL).
- The result is kept for the last kind of request only: a request with other routing replaces it.
- A tenant-level default for routing is not built yet (the request chooses).

## Go / no-go
Open until the release closes. The decision is the product owner's.
