# Release R2

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-004 Tenant onboarding: server rules | ST-TEN01-004-BE-01 to 04 | S03 (built 14 Dec 2026) |

## Sprints
S03 (built and closed 14 Dec 2026; see `sprints/S03/test-results/summary.md`). A second sprint is added when the next story is planned.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S03 | Jest before coding: 86 passed, 6 pending (screen output, not saved) | `sprints/S03/test-results/regression/2026-12-14_closing/` | see the sprint summary |

## Open in this release
- Contract tests TC-TEN01-004-C01 to C08 and P01, P02 (pytest against a running API) are not run: pytest is not installed and the routes are not yet attached to the application.
- The removal job after the waiting period, rate limiting on the tenant routes and the notices of a suspension or deletion belong to later stories.

## Go / no-go
Open until the release closes. The decision is the product owner's.
