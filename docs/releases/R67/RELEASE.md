# Release R67

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Source verification (US-REV01-007, REV-07), the platform rule behind the review route API-REV-02. Each section gives the page and the position of its source region. A region is given only when it is a real one: a whole page number inside the file and a box with a place on the page and a size above zero; anything else gives no region, so a section never points to a wrong place. A section with no region says why (added by a reviewer, or none found). A merged section keeps the regions of both, a split part keeps the region of the old section. The highlight of the region on the original page, and the screen itself, come later with the client-side components.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-REV01-007 Source verification: platform rule (API-REV-02) | ST-REV01-007-BE-01, ST-REV01-007-BE-02, ST-REV01-007-BE-03, ST-REV01-007-BE-04 | S157 |
| US-REV01-008 Correct tables and form fields: server rules (API-REV-05) | ST-REV01-008-BE-01, ST-REV01-008-BE-02, ST-REV01-008-BE-03, ST-REV01-008-BE-04 | S158 |
| US-REV01-009 Security pack of human review and editing (API-REV-01 to API-REV-08 (all of the epic)) | ST-REV01-009-IN-01 | S159 |

Next: US-REV01-008 (correction of tables and fields).

## Sprints
S157 (built and closed 14 Dec 2026; see `sprints/S157/test-results/summary.md`).
S158 (built and closed 14 Dec 2026; see `sprints/S158/test-results/summary.md`).
S159 (built and closed 14 Dec 2026; see `sprints/S159/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S157 | the previous closing run (2381 Jest, 2238 pytest) | `sprints/S157/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2396 Jest passed; 2240 pytest passed, 34 skipped |
| S158 | the previous closing run (2396 Jest, 2240 pytest) | `sprints/S158/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2434 Jest passed; 2243 pytest passed, 34 skipped |
| S159 | the previous closing run (2434 Jest, 2243 pytest) | `sprints/S159/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2434 Jest passed; 2373 pytest passed, 35 skipped |

## Open in this release
- A split part keeping the region of the whole old section is Suggested for KCHSL.
- The highlight on the page and the side-by-side screen are built with the client-side components, after the API and the SDK.
- Regions are checked against the page count of the file, not against the page size, because the draft does not keep the page sizes.
- Rate limiting (429) is not wired into the test stack.
- Corrections of a table are cell text, deletion of whole rows and deletion of whole columns; inserting rows or columns and splitting merged cells are not included and are Suggested for KCHSL.
- The content routes still give the machine output; the corrected values are read from the review.
- A correction cannot be undone with the undo of the history (it is made again instead).
- The screen beside the source region is built with the client-side components.
- Rate limiting (429) is not wired into the test stack.
- The 429 rate-limit answer cannot be tested: rate limiting is not wired into the test stack (skipped, owner: product owner).
- The platform limit of 64 KB for a body answers before the contract limit of 200000 characters for the text of a section, so the longest text that can be sent is about 64 KB; KCHSL to say whether sections can be longer, and the limit is to be raised for these routes if so.
- All REV defaults (right review:read for reading and review:approve for changes and approvals, the 30 minute hold, limits, queue order, 1 to 3 approval levels with a different approver at each, undo rule, correction of tables) stay Suggested for KCHSL.
- Assigning an item to a named reviewer has no route; who approves at which level is not set per person.
- Publishing (module 22 PUB) must read the status approved of the review.

## Go / no-go
Open until the release closes. The decision is the product owner's.
