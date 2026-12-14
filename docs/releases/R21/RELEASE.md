# Release R21

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of epic PIP-01 (US-PIP01-013). Opens Release R21. The screen stories of the epic come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-PIP01-013 Check access, input limits and audit of pipelines, jobs and processing logs end to end (all built operations of the epic (API-PIP-01 to 05, 07, 08; API-JOB-01 to 05)) | ST-PIP01-013-IN-01 | S39 |

Server-side stories of epic PIP-01 are complete except API-PIP-06 (processing profiles), which no story owns yet (12 of 13 backend and integration stories built; the four screen stories 001 to 004 come last). Next in the module order: ADM (module 6).

## Sprints
S39 (built and closed 14 Dec 2026; see `sprints/S39/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S39 | the previous closing run (891 Jest, 381 pytest) | `sprints/S39/test-results/regression/2026-12-14_closing/` | check.sh PASS; 891 Jest passed; 441 pytest passed, 19 skipped |

## Open in this release
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- Audit entries read back through the API: no audit read operation exists yet; each story's service tests prove the entry.
- API-PIP-06 (processing profiles) is in the contract but no story owns it; it is not built and not in the pack. Goes to the product owner.
- The workers, the queue, the document check, the event channel and the tenant settings for limits, retries, lane, off-peak hours and keeping time are not built: the pack tests what is reachable over HTTP; the rest is proven below the API in each story.
- A tenant administrator is the only role that can run, copy and change pipelines, change routing rules, rerun and cancel; the platform administrator reads and may rerun and cancel any job (suggested; the contract names A3 for several).

## Go / no-go
Open until the release closes. The decision is the product owner's.
