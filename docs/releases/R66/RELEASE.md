# Release R66

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Operations on the tree (US-REV01-003, REV-03), route API-REV-04: POST /api/v1/reviews/{review_id}/node-operations. A reviewer adds, removes, restores, moves, merges and splits sections of the working draft. A removed section (with what is under it) stays in the draft marked removed and can be restored until the review is approved. After each change the sections that carry a number are renumbered by their place. A merge joins the text of two sections of the same parent and keeps the source region of both; a split cuts the text at a place and the new section keeps the link to the source region. The same revision, holding and approval checks as the edit of a node apply, and the change and its record (the sections before and after) are saved in one transaction. The answer gives the new revision and the whole tree.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-REV01-003 Add, remove, reorder, merge, split nodes: server rules (API-REV-04) | ST-REV01-003-BE-01, ST-REV01-003-BE-02, ST-REV01-003-BE-03, ST-REV01-003-BE-04 | S153 |
| US-REV01-004 Review queue: server rules (API-REV-01) | ST-REV01-004-BE-01, ST-REV01-004-BE-02, ST-REV01-004-BE-03, ST-REV01-004-BE-04 | S154 |

Next: US-REV01-004 (the review queue).

## Sprints
S153 (built and closed 14 Dec 2026; see `sprints/S153/test-results/summary.md`).
S154 (built and closed 14 Dec 2026; see `sprints/S154/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S153 | the previous closing run (2287 Jest, 2222 pytest) | `sprints/S153/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2309 Jest passed; 2226 pytest passed, 34 skipped |
| S154 | the previous closing run (2309 Jest, 2226 pytest) | `sprints/S154/test-results/regression/2026-12-14_closing/` | check.sh PASS; 2334 Jest passed; 2229 pytest passed, 34 skipped |

## Open in this release
- Renumbering by place for sections that carry a number, merge between sections of the same parent only, a split that keeps the whole source region of the old section and the limit of 2000 sections are Suggested for KCHSL.
- The screen with drag and drop is built later with the client-side components; the route takes the same operations as plain buttons.
- Undo of an operation is part of the change history (US-REV01-006).
- Rate limiting (429) is not wired into the test stack.
- Oldest first, waiting = open and returned, a hold of 30 minutes, 10 reviews opened per call and the threshold taken from the structure setting are Suggested for KCHSL.
- Assigning an item to a named reviewer has no route in the contract; assigned_to is shown but stays empty.
- No route can set a document to Needs Review in the test stack, so the opening of reviews for waiting documents is covered by unit tests only.
- Rate limiting (429) is not wired into the test stack.

## Go / no-go
Open until the release closes. The decision is the product owner's.
