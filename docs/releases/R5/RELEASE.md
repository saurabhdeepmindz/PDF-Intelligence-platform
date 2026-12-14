# Release R5

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
| Story | Sub-tasks | Sprint |
|---|---|---|
| US-TEN01-009 Bring-your-own keys and models: server rules | ST-TEN01-009-BE-01, ST-TEN01-009-BE-02, ST-TEN01-009-BE-03, ST-TEN01-009-BE-04 | S09 |
| US-TEN01-010 Data residency: server rules | ST-TEN01-010-BE-01, ST-TEN01-010-BE-02, ST-TEN01-010-BE-04 (BE-03, the separate repository, is not built: the region is a column of `tenants`) | S10 |

## Sprints
S09 and S10 (built and closed 14 Dec 2026; see `sprints/S09/test-results/summary.md` and `sprints/S10/test-results/summary.md`). The release holds two sprints and is full; the next story (US-TEN01-011) goes into Release R6.

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S09 | the Sprint S08 closing run (298 Jest, 39 pytest and script tests) | `sprints/S09/test-results/regression/2026-12-14_closing/` | check.sh PASS; 324 Jest passed; 45 pytest passed, 5 skipped |
| S10 | the Sprint S09 closing run (324 Jest, 45 pytest) | `sprints/S10/test-results/regression/2026-12-14_closing/` | check.sh PASS; 338 Jest passed; 51 pytest passed, 6 skipped |

## Open in this release
- The real key service does not exist: in test mode the key is held in memory by a stand-in; the database holds only a reference.
- The key is checked for form only (no call to the provider); a live check is pending.
- A tenant administrator cannot set the tenant's own keys yet (platform administrator acts for the tenant).
- US-TEN01-010: AC-TEN-17 (refuse storage, processing or AI outside the pinned place) needs the storage, processing and AI modules to read the pin; they do not exist yet. A tenant that has left onboarding cannot change region (AC-TEN-19 covers the audited change only).
- 429 on the routes; audit entries read back through the API.

## Go / no-go
Open until the release closes. The decision is the product owner's.
