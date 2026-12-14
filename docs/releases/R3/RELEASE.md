# Release R3

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-005 Data isolation: platform rules | ST-TEN01-005-BE-01, ST-TEN01-005-BE-02 | S05 |

## Sprints
S05 (built and closed 14 Dec 2026; see `sprints/S05/test-results/summary.md`). A second sprint is added when the next story is planned (US-TEN01-006 tenant-level configuration is the next one in the module).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S05 | the Release R2 closing run (183 Jest, 11 contract tests) | `sprints/S05/test-results/regression/2026-12-14_closing/` | check.sh PASS; 206 Jest passed; 21 pytest passed, 1 skipped |

## Open in this release
- P01, P03 (no document or search routes) and P04 (audit table) are not run.

## Go / no-go
Open until the release closes. The decision is the product owner's.
