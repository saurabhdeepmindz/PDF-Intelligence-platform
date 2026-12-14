# Release R4

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-007 Sub-tenants / workspaces: server rules | ST-TEN01-007-BE-01, ST-TEN01-007-BE-02, ST-TEN01-007-BE-03, ST-TEN01-007-BE-04 | S07 |
| US-TEN01-008 Isolation tiers: server rules | ST-TEN01-008-BE-01, ST-TEN01-008-BE-02, ST-TEN01-008-BE-04 (BE-03, the separate repository, is not built: the tier is a column of `tenants`) | S08 |

## Sprints
S07 (built and closed 14 Dec 2026; see `sprints/S07/test-results/summary.md`). S08 (built and closed 14 Dec 2026; see `sprints/S08/test-results/summary.md`). The release holds two sprints; the next story goes into Release R5.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S07 | the Release R3 closing run (253 Jest, 28 contract and script tests) | `sprints/S07/test-results/regression/2026-12-14_closing/` | check.sh PASS; 285 Jest passed; 34 pytest passed, 3 skipped |
| S08 | the Sprint S07 closing run (285 Jest, 34 pytest) | `sprints/S08/test-results/regression/2026-12-14_closing/` | see the sprint summary |

## Open in this release
- AC-TEN-09 (documents and members belong to one place), AC-TEN-10 (settings inherited from a parent and overridden below) and AC-TEN-11 (usage counted per level) need the document, member and usage modules; they are not built here (see PRD section 5).
- US-TEN01-008: AC-TEN-13 (planned, tested tier move) and AC-TEN-14 (all features the same in every tier) are not built; a tenant that has left onboarding cannot change tier.
- 429 on the routes; audit entries read back through the API.

## Go / no-go
Open until the release closes. The decision is the product owner's.
