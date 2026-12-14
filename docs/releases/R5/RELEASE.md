# Release R5

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-009 Bring-your-own keys and models: server rules | ST-TEN01-009-BE-01, ST-TEN01-009-BE-02, ST-TEN01-009-BE-03, ST-TEN01-009-BE-04 | S09 |

## Sprints
S09 (built and closed 14 Dec 2026; see `sprints/S09/test-results/summary.md`). The release holds two sprints; the next story (US-TEN01-010 data residency) goes into this release as S10.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S09 | the Sprint S08 closing run (298 Jest, 39 pytest and script tests) | `sprints/S09/test-results/regression/2026-12-14_closing/` | check.sh PASS; 324 Jest passed; 45 pytest passed, 5 skipped |

## Open in this release
- The real key service does not exist: in test mode the key is held in memory by a stand-in; the database holds only a reference.
- The key is checked for form only (no call to the provider); a live check is pending.
- A tenant administrator cannot set the tenant's own keys yet (platform administrator acts for the tenant).
- 429 on the route; audit entries read back through the API.

## Go / no-go
Open until the release closes. The decision is the product owner's.
