# Release R11

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of epic IDN-01 (US-IDN01-015). The screen stories of the epic come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-015 Check access, input limits and audit of sign-in, users, roles, keys and security settings end to end (all of the epic (API-ACC-01 to 08, 13 to 16, 18; API-DOC-34, 35)) | ST-IDN01-015-IN-01 | S20 |

Server-side stories of epic IDN-01 are complete (14 of 14 backend and integration stories; the six screen stories 001 to 006 come last). Next in the module order: AIG (module 4).

## Sprints
S20 (built and closed 14 Dec 2026; see `sprints/S20/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S20 | the previous closing run (513 Jest, 167 pytest) | `sprints/S20/test-results/regression/2026-12-14_closing/` | check.sh PASS; 513 Jest passed; 228 pytest passed, 15 skipped |

## Open in this release
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- Audit entries read back through the API: no audit read operation exists yet; each story's service tests prove the entry.
- The key endpoints API-ACC-09 to 12 (application keys) are owned by epic DEV-01 and are tested there.

## Go / no-go
Open until the release closes. The decision is the product owner's.
