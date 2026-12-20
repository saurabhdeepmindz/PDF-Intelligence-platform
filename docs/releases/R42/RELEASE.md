# Release R42

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Version linkage rules (US-DOC01-006): the rules every feature that makes structures, annotations or feedback must use. Data is tied to the exact version of the document it was made on; a request for it names the version or gets the current one; a new version never moves or removes data of an earlier version; carrying data over to a newer version is a separate action that a person chooses and the customer must allow.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DOC01-006 Version linkage for dependent data (none (platform rules, no route)) | ST-DOC01-006-BE-01, BE-02 | S82 |
| US-DOC01-007 Document lifecycle states (API-DOC-09) | ST-DOC01-007-BE-01 to BE-04 | S83 |

Next: US-DOC01-007 document lifecycle states (API-DOC-09).

## Sprints
S82 (built and closed 14 Dec 2026; see `sprints/S82/test-results/summary.md`).
S83 (built and closed 14 Dec 2026; see `sprints/S83/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S82 | the previous closing run (1497 Jest, 1172 pytest) | `sprints/S82/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1504 Jest passed; 1172 pytest passed, 26 skipped |
| S83 | the previous closing run (1504 Jest, 1172 pytest) | `sprints/S83/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1520 Jest passed; 1179 pytest passed, 26 skipped |

## Open in this release
- No route and no table: the dependent data itself (structures, annotations, feedback) is built in later modules (RCH, REV, FBK); they must call these rules and store the version number with their data.
- Carrying data over is off until the customer agrees: the setting port answers no by default. Whether KCHSL wants carry-over at all is logged Suggested.
- Version checks look at the first 100 versions of a document.
- The contract has only the delete route: the moves between the other states (review, approve, publish, archive) are a platform rule with no route yet. A route needs product-owner approval.
- The states, the allowed moves and the roles per state are suggested defaults (setting port); there is no screen or route to change them yet. KCHSL to confirm.
- Delete here is the move to Deleted. Retention and legal hold (US-DOC01-008) must be able to block it; the recycle bin and restore come with US-DOC01-009.
- Delete does not yet remove the stored files; that follows the retention rules.
- A5 is in the contract actors for delete but is not allowed here (A1, A2, A4 like the other document routes).

## Go / no-go
Open until the release closes. The decision is the product owner's.
