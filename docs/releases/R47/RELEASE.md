# Release R47

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-EXT01-010): both content operations (text and layout) are called with no sign-in, a wrong token, the platform administrator, another tenant, a deleted document and hostile identifiers, queries and bodies. The pack also checks that a refused request stores nothing, that hostile text inside a file is only data, that audit entries carry no file text, and runs one end-to-end flow. No production code changed; the pack found no hole.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-EXT01-010 EXT security pack (API-CNT-01, API-CNT-02) | ST-EXT01-010-IN-01 | S97 |

Next: the two screen stories US-DOC01-001 and 002 come last; the next module in the build order is 15 OCR.

## Sprints
S97 (built and closed 14 Dec 2026; see `sprints/S97/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S97 | the previous closing run (1643 Jest, 1349 pytest) | `sprints/S97/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1643 Jest passed; 1414 pytest passed, 28 skipped |

## Open in this release
- Rate limiting (429) is not wired into the test-mode stack: the 429 check is skipped and logged (owner: product owner).
- A repeated query field is read once and the last value counts (the shared router keeps the last one); the value is still checked, so this is not a hole.
- A query or header above the server limit is refused by the HTTP server (431) before the route; the pack accepts 414, 422 or 431.
- The pack uses only the synthetic tenants and PDF files it makes itself; no real documents.

## Go / no-go
Open until the release closes. The decision is the product owner's.
