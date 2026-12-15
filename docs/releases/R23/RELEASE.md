# Release R23

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Usage metering, server side (US-USG01-004): count use for each tenant and read it against the quota (API-USG-06). Opens Release R23. The console screens come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-USG01-004 Usage metering: server rules (API-USG-06) | ST-USG01-004-BE-01, BE-02, BE-03, BE-04 | S43 |

Next in module USG: US-USG01-008 (licences, API-USG-09 and 10), then 007 (usage reports and export, API-USG-07 and 08) and the USG security pack 009.

## Sprints
S43 (built and closed 14 Dec 2026; see `sprints/S43/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S43 | the previous closing run (972 Jest, 456 pytest) | `sprints/S43/test-results/regression/2026-12-14_closing/` | check.sh PASS; 994 Jest passed; 461 pytest passed, 19 skipped |

## Open in this release
- Nothing counts yet: the workers, the intake of documents, the AI gateway and the storage module are not built, so they do not call `record`. Over HTTP every figure is zero; records and totals are proven in service and database tests.
- Seven measures are named in the contract draft only as "documents, pages, text recognition pages, AI tokens, storage and calls"; the six measure names and the source kinds are suggestions.
- Storage is a level, so a month shows its peak (the platform total is the sum of the peaks of the tenants); calls have no limit yet because the plan limit is per minute, not per month. Suggested.
- The contract draft says the summary has no parameter; two optional query fields were added: `period` (a month, default this month) and `tenant_id` (platform administrator only). They go to the product owner.
- Records stay for the life of the tenant (a tenant with records cannot be deleted from the database); how long billing evidence is kept is a decision for KCHSL.
- "Counts available within a short agreed time" (FR-181.4): counts are read from the records at once; no delay is built. The agreed time is not named.
- A list of the records behind a figure (FR-181.2) has no operation in the contract draft; it may belong to the statements story (007).
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
