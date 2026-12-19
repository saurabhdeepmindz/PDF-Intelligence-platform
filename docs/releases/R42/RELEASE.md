# Release R42

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Version linkage rules (US-DOC01-006): the rules every feature that makes structures, annotations or feedback must use. Data is tied to the exact version of the document it was made on; a request for it names the version or gets the current one; a new version never moves or removes data of an earlier version; carrying data over to a newer version is a separate action that a person chooses and the customer must allow.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DOC01-006 Version linkage for dependent data (none (platform rules, no route)) | ST-DOC01-006-BE-01, BE-02 | S82 |

Next: US-DOC01-007 document lifecycle states (API-DOC-09).

## Sprints
S82 (built and closed 14 Dec 2026; see `sprints/S82/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S82 | the previous closing run (1497 Jest, 1172 pytest) | `sprints/S82/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1504 Jest passed; 1172 pytest passed, 26 skipped |

## Open in this release
- No route and no table: the dependent data itself (structures, annotations, feedback) is built in later modules (RCH, REV, FBK); they must call these rules and store the version number with their data.
- Carrying data over is off until the customer agrees: the setting port answers no by default. Whether KCHSL wants carry-over at all is logged Suggested.
- Version checks look at the first 100 versions of a document.

## Go / no-go
Open until the release closes. The decision is the product owner's.
