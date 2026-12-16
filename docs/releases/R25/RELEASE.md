# Release R25

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Audit trail search and export, server side (US-AUD01-004): search the trail and start an export (API-AUD-01 and 02). The audit trail is now kept in the database. First sprint of Release R25. The console screens come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AUD01-004 Audit trail: server rules (API-AUD-01, API-AUD-02) | ST-AUD01-004-BE-01, BE-02, BE-03, BE-04 | S47 |
| US-AUD01-005 Processing analytics: server rules (API-AUD-03) | ST-AUD01-005-BE-01, BE-02, BE-03, BE-04 | S48 |

Next in module AUD: US-AUD01-005 processing analytics (API-AUD-03), 006 quality analytics (API-AUD-04), 007 engagement analytics (API-AUD-05), 008 logs, metrics and tracing export, then the AUD security pack 009.

## Sprints
S47 (built and closed 14 Dec 2026; see `sprints/S47/test-results/summary.md`).
S48 (built and closed 14 Dec 2026; see `sprints/S48/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S47 | the previous closing run (1051 Jest, 519 pytest) | `sprints/S47/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1075 Jest passed; 525 pytest passed, 21 skipped |
| S48 | the previous closing run (1075 Jest, 525 pytest) | `sprints/S48/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1094 Jest passed; 530 pytest passed, 21 skipped |

## Open in this release
- The audit trail was kept only in memory until now. It is now a database table (`audit_events`), chained per tenant, and the running API writes to it; the database refuses to change or delete a line.
- No retention clean-up exists: a line is kept past its keep-until date, because the database refuses deletes. How a retention job may remove old lines (for example by moving a whole old period to archive) is a decision for the product owner.
- The export answers 202 with a job; the export worker is not built, so the job stays queued on the stand-in queue. The file builder (csv or json, cells that look like formulas made plain text, at most 50000 lines) is built and tested.
- A search is itself written to the trail (`audit.searched`) so that reading the trail is also accountable.
- The platform administrator's own actions are recorded under the tenant name `platform`; a tenant administrator sees only lines of its own tenant.
- Checking that a chain is unbroken (re-computing the hashes) is not an operation yet; the hash of each line is shown so a later check is possible.
- The test database now runs on local port 54432 (Windows reserved the old port); the contract tests read it from the environment.
- 429 and audit read-back in the older security packs: the read-back now exists; the older packs can be extended later.
- Work is counted from the jobs table and the usage counts of metering for the same month and tenant, so the two cannot disagree. Nothing yet finishes a job (no worker), so over HTTP only waiting work shows; rates and averages are proven in the service and database tests.
- The contract asks for figures by document type. Documents and their types do not exist in the platform yet, so the answer groups by step and by day only; a document-type grouping comes with the documents module.
- AI cost is shown as AI tokens used. Money cost needs a price list that does not exist yet (see the price route question).
- Only the platform administrator reads these figures (the story names no tenant view). A tenant view can be added if KCHSL asks.
- Stories 006 and 007 read reviewer corrections, views and feedback of modules that are not built; building them now would mean inventing those tables. They are held back until REV, PUB and FBK exist.
- 429: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
