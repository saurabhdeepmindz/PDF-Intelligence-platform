# Release R19

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic PIP-01 continued: priority lanes, timed and off-peak runs, cancel. Opens Release R19.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PIP01-009 Priority lanes, scheduling and cancel (API-JOB-05) | ST-PIP01-009-BE-01, BE-02, BE-03, BE-04 | S35 |
| US-PIP01-010 Custom steps and plug-ins: platform rules (none (platform rule)) | ST-PIP01-010-BE-01 | S36 |

Next in the suggested order: US-PIP01-011 conditional routing (API-PIP-07, API-PIP-08), 012 processing logs (API-JOB-04), 013 security pack.

## Sprints
S35 (built and closed 14 Dec 2026; see `sprints/S35/test-results/summary.md`).
S36 (built and closed 14 Dec 2026; see `sprints/S36/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S35 | the previous closing run (814 Jest, 363 pytest) | `sprints/S35/test-results/regression/2026-12-14_closing/` | check.sh PASS; 839 Jest passed; 369 pytest passed, 17 skipped |
| S36 | the previous closing run (839 Jest, 369 pytest) | `sprints/S36/test-results/regression/2026-12-14_closing/` | check.sh PASS; 850 Jest passed; 369 pytest passed, 17 skipped |

## Open in this release
- The lane of a tenant by plan, and the tenant's off-peak hours, come from a stand-in (normal lane, platform window 20:00 to 06:00 UTC); the plan table and the tenant settings (AC-PIP-16) are not built. The suggested plan lanes are enterprise high, standard normal, trial low.
- Workers and the queue are not built: `nextJobs` (lane order with ageing: one rank per 10 minutes waited) is proven with prepared data; the worker story calls it.
- The run request gains two optional fields, `run_at` and `off_peak`; the contract text says the detail of fields follows with the story, so this is an additive change that goes to the product owner.
- A platform administrator may cancel any job (the contract names A3); suggested.
- Cancelling a running job marks it cancelled; the worker must stop the running step when it sees this (worker story).
- 429 and audit read-back: as before.
- No plug-in is loaded yet: the registry and the run guard exist and are tested; loading plug-ins from a project comes with the workers.
- Which tenants may use which plug-in is suggested as all tenants of the project that registered it; goes to the product owner.
- A custom step gets the suggested limit of 300 seconds and 2 retries until the tenant sets its own; the tenant settings are not built.
- No route of its own: the story is a platform rule; it shows in the configure route (custom codes accepted when registered).
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
