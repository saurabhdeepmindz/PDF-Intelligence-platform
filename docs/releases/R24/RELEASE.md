# Release R24

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Usage statements and their export, server side (US-USG01-007): list monthly statements and start an export (API-USG-07 and 08). First sprint of Release R24. The console screens come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-USG01-007 Usage reports and export: server rules (API-USG-07, API-USG-08) | ST-USG01-007-BE-01, BE-02, BE-03, BE-04 | S45 |
| US-USG01-009 Check access, input limits and audit of usage, plans, quotas, statements and licences end to end (all built operations of the epic (API-USG-01 to 10)) | ST-USG01-009-IN-01 | S46 |

Next in module USG: the USG security pack (US-USG01-009), then module AUD.

## Sprints
S45 (built and closed 14 Dec 2026; see `sprints/S45/test-results/summary.md`).
S46 (built and closed 14 Dec 2026; see `sprints/S46/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S45 | the previous closing run (1020 Jest, 467 pytest) | `sprints/S45/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1051 Jest passed; 471 pytest passed, 19 skipped |
| S46 | the previous closing run (1051 Jest, 471 pytest) | `sprints/S46/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1051 Jest passed; 519 pytest passed, 21 skipped |

## Open in this release
- A statement is made only for a month that is over, once for each tenant with use, by the scheduled job `issueStatements`; there is no scheduler yet, so no statement exists over HTTP. Nothing counts use yet either (metering `record` is not called).
- An issued statement is never changed: the database refuses an update. A correction is a separate adjustment (plus or minus amount with a reason) added by `addAdjustment`; it is a service method and has no route, because the contract does not name one. Whether to add one is for the product owner.
- The export answers 202 with a job; the export worker is not built, so the job stays queued on the stand-in queue. The file builder (`buildExport`, csv or json, cells that look like formulas made plain text) is built and tested.
- The statement lines, the kinds of source and the csv columns are suggestions; KCHSL has not named the billing format.
- A tenant administrator sees and exports only its own statements; another tenant answers 404.
- 429 and audit read-back: as before.
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- Audit entries read back through the API: no audit read operation exists yet; each story's service tests prove the entry.
- Nothing yet counts use, checks plan features or limits, or reads the licence mode; these are built with the intake, workers and scheduler.
- A statement is made by a scheduled job that does not exist yet, so the pack proves statements only through empty lists and refusals; making them is proven in the service and database tests.
- Unknown identifier on the licence route is a new licence (activate or replace), not an error; the pack states this.

## Go / no-go
Open until the release closes. The decision is the product owner's.
