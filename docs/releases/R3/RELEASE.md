# Release R3

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-005 Data isolation: platform rules | ST-TEN01-005-BE-01, ST-TEN01-005-BE-02 | S05 |
| US-TEN01-006 Tenant-level configuration: server rules | ST-TEN01-006-BE-01, ST-TEN01-006-BE-02, ST-TEN01-006-BE-03, ST-TEN01-006-BE-04 | S06 |

## Sprints
S05 (built and closed 14 Dec 2026; see `sprints/S05/test-results/summary.md`). S06 (built and closed 14 Dec 2026; see `sprints/S06/test-results/summary.md`). The release holds two sprints; the next story goes into Release R4.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S05 | the Release R2 closing run (183 Jest, 11 contract tests) | `sprints/S05/test-results/regression/2026-12-14_closing/` | check.sh PASS; 206 Jest passed; 21 pytest passed, 1 skipped |
| S06 | the Sprint S05 closing run (206 Jest, 21 contract and script tests) | `sprints/S06/test-results/regression/2026-12-14_closing/` | check.sh PASS (second run); 253 Jest passed; 28 pytest passed, 2 skipped |

## Open in this release
- P01, P03 (no document or search routes) and P04 (audit table) of US-TEN01-005 are not run.
- US-TEN01-006: P01 (new work reads the settings; other modules not built), 429 on the routes, audit readback through the API.
- Settings defaults and ranges are suggestions for KCHSL to confirm (register rows DEC-107 and DEC-108).

## Go / no-go
Open until the release closes. The decision is the product owner's.
