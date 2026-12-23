# Release R65

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of the epic (US-CMP01-006, INT): the two routes of the epic (compare two versions, read a comparison) are called as each caller type (no sign-in, a wrong token, the platform administrator, a tenant that does not own the document or comparison) and with hostile identifiers, bodies, feedback lists, text and files. It checks that a tenant never reaches the documents, versions or comparisons of another (an unknown document gives the same answer as another tenant's), that a refused body stores and records no comparison, that hostile feedback text is given back only as data, that the machine-written summary points only at real changes, that no text of a document, feedback or summary reaches the audit trail, that refusals are recorded without text, that a deleted document can no longer be compared or read, and runs one end-to-end flow. No hole was found.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-CMP01-006 Security pack of comparison and change detection (API-DOC-32, API-DOC-33 (all of the epic)) | ST-CMP01-006-IN-01 | S150 |
| US-REV01-001 Hierarchical structure editor: server rules (API-REV-02) | ST-REV01-001-BE-01, ST-REV01-001-BE-02, ST-REV01-001-BE-03, ST-REV01-001-BE-04 | S151 |
| US-REV01-002 Edit headings and content: server rules (API-REV-03) | ST-REV01-002-BE-01, ST-REV01-002-BE-02, ST-REV01-002-BE-03, ST-REV01-002-BE-04 | S152 |

Next: module 21 REV (review), after the product owner's go-ahead on the push of S145 to S150.

## Sprints
S150 (built and closed 14 Dec 2026; see `sprints/S150/test-results/summary.md`).
S151 (built and closed 14 Dec 2026; see `sprints/S151/test-results/summary.md`).
S152 (built and closed 14 Dec 2026; see `sprints/S152/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S150 | the previous closing run (2254 Jest, 2124 pytest) | `sprints/S150/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2254 Jest passed; 2214 pytest passed, 34 skipped |
| S151 | the previous closing run (2254 Jest, 2214 pytest) | `sprints/S151/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2268 Jest passed; 2218 pytest passed, 34 skipped |
| S152 | the previous closing run (2268 Jest, 2218 pytest) | `sprints/S152/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2287 Jest passed; 2222 pytest passed, 34 skipped |

## Open in this release
- The 429 rate-limit answer cannot be tested: rate limiting is not wired into the test stack (skipped, owner: product owner).
- The rights (documents:read), the limits (2000 blocks, 500 sections, 200 feedback items), the match rule, the stand-in summary model, feedback sent with the request and page pictures of the current version only stay Suggested for KCHSL.
- A summary cannot yet be approved and a flagged feedback item cannot yet be settled through a route.
- One review per document, with the identifier of the document, is Suggested for KCHSL (the contract has no route to create a review).
- A newer version of the document does not rebuild the draft: the answer is marked stale.
- The right review:read, the limit of 2000 nodes and the use of the structure of the platform are Suggested for KCHSL.
- The editor screens (tree beside the page) are built later with the client-side components.
- Rate limiting (429) is not wired into the test stack.
- The right review:approve for editing (the catalogue has no separate edit right), the 30 minutes of holding an item and the field limits are Suggested for KCHSL.
- The Idempotency-Key header is not used yet; the revision check already stops a repeat of a change.
- The record of changes (review_events) is read through the history route, built in US-REV01-006.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
