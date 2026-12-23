# Release R64

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
AI change summary (US-CMP01-003, CMP-03): a platform rule inside the comparison, with no route of its own. After the changes and the sections are found, the platform asks a model through a replaceable port (the model gateway; a stand-in writes plain sentences from the numbers until a real model is connected) for a short summary of the material changes. Each statement carries the numbers of the changes and sections it rests on; a statement that points at nothing real is left out and counted. The summary is marked machine-written, with no approver, until a person approves it. The body of the request takes two options: summary (true by default) and language. When nothing changed, when summary is false or when the model fails there is no summary and the comparison still stands. The summary is kept with the comparison (new column document_comparisons.summary) and the record of actions holds no text of it.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-CMP01-003 AI change summary: platform rules (API-DOC-32, API-DOC-33 (rule inside)) | ST-CMP01-003-BE-01, ST-CMP01-003-BE-02, ST-CMP01-003-BE-03 | S147 |
| US-CMP01-004 Feedback carry-forward: platform rules (API-DOC-32, API-DOC-33 (rule inside)) | ST-CMP01-004-BE-01, ST-CMP01-004-BE-02, ST-CMP01-004-BE-03 | S148 |
| US-CMP01-005 Visual comparison: platform rules (API-DOC-32, API-DOC-33 (rule inside)) | ST-CMP01-005-BE-01, ST-CMP01-005-BE-02, ST-CMP01-005-BE-03 | S149 |

Next: US-CMP01-004 (carry the feedback of the old version forward).

## Sprints
S147 (built and closed 14 Dec 2026; see `sprints/S147/test-results/summary.md`).
S148 (built and closed 14 Dec 2026; see `sprints/S148/test-results/summary.md`).
S149 (built and closed 14 Dec 2026; see `sprints/S149/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S147 | the previous closing run (2224 Jest, 2115 pytest) | `sprints/S147/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2236 Jest passed; 2118 pytest passed, 33 skipped |
| S148 | the previous closing run (2236 Jest, 2118 pytest) | `sprints/S148/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2245 Jest passed; 2121 pytest passed, 33 skipped |
| S149 | the previous closing run (2245 Jest, 2121 pytest) | `sprints/S149/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2254 Jest passed; 2124 pytest passed, 33 skipped |

## Open in this release
- The stand-in model writes statements from the numbers only; a real model through the gateway is not connected yet.
- There is no route yet to approve a summary, so it stays machine-written.
- The limit of 12 statements, the right documents:read and the order of the statements are Suggested for KCHSL.
- Rate limiting (429) is not wired into the test stack.
- The feedback is sent with the request until the feedback module (module 25) stores it; then the platform reads it from the store.
- The limits (200 items, 2000 characters, identifiers of 64 characters) and the right documents:read are Suggested for KCHSL.
- A person cannot yet settle a flagged item through a route.
- Rate limiting (429) is not wired into the test stack.
- The page pictures come from the route of the page pictures, which serves the current version only; a picture of an earlier version is not available yet.
- Pages are paired by their number; a version whose pages moved is shown page against the same number.
- The side-by-side screen is built later with the client-side components, after the API and the SDK.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
