# Release R2

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-004 Tenant onboarding: server rules | ST-TEN01-004-BE-01 to 04 | S03 (built 14 Dec 2026), S04 (HTTP wiring and contract tests, 14 Dec 2026) |

## Sprints
S03 (built and closed 14 Dec 2026; see `sprints/S03/test-results/summary.md`). S04 (HTTP adapter, wiring, test-mode sign-in stand-in, contract tests; closed 14 Dec 2026; see `sprints/S04/test-results/summary.md`). Release R2 holds these two sprints.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S03 | Jest before coding: 86 passed, 6 pending (screen output, not saved) | `sprints/S03/test-results/regression/2026-12-14_closing/` | see the sprint summary |
| S04 | the S03 closing run (155 passed) | `sprints/S04/test-results/regression/2026-12-14_closing/` | check.sh PASS; 183 Jest passed; 11 contract tests passed, 1 skipped |

## Open in this release
- RATE_LIMITED (429) is not built (one skipped contract test). The removal job after the waiting period, persistent audit and idempotency stores and the notices belong to later stories.
- The sign-in stand-in (test mode only) is removed when sign-in (IDN) is built.
- DEF-PLT-001, 002 and 005: Nest 12 upgrade or accept (owner decision).

## Go / no-go
Open until the release closes. The decision is the product owner's.
