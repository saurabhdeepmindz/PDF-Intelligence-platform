# Release R6

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-011 Check access, input limits and audit of tenant management, isolation and regions end to end | ST-TEN01-011-IN-01 | S11 |

## Sprints
S11 (built and closed 14 Dec 2026; see `sprints/S11/test-results/summary.md`). This is the last server-side story of epic TEN-01. The three screen stories (US-TEN01-001 to 003) come later, as the delivery order puts the console after the APIs.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S11 | the Sprint S10 closing run (338 Jest, 51 pytest) | `sprints/S11/test-results/regression/2026-12-14_closing/` | check.sh PASS; 127 pytest passed, 8 skipped (the Jest suite is unchanged, no source changed) |

## Open in this release
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- Audit and security-log entries read back through the API: no audit read operation exists yet; each story's service tests prove the entry.

## Go / no-go
Open until the release closes. The decision is the product owner's.
