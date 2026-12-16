# Release R26

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Security pack of epic AUD-01 (US-AUD01-009) over the operations built so far. Opens Release R26. The screen stories of the epic come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-AUD01-009 Check access, input limits and audit of the audit trail and analytics end to end (all built operations of the epic (API-AUD-01 to 03, and API-AUD-06 owned by the console epic)) | ST-AUD01-009-IN-01 | S49 |

Quality analytics (006), engagement analytics (007) and logs, metrics and tracing export (008) wait for the modules that hold their data (review, publishing, feedback, monitoring). Next in the module order: DEV (module 9, developer portal and SDK keys).

## Sprints
S49 (built and closed 14 Dec 2026; see `sprints/S49/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S49 | the previous closing run (1094 Jest, 530 pytest) | `sprints/S49/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1094 Jest passed; 566 pytest passed, 22 skipped |

## Open in this release
- API-AUD-04 and 05 (quality and engagement analytics) and the logs, metrics and tracing export (008) are not built: they read reviewer corrections, views, feedback and monitoring data of modules that do not exist yet. The pack must be extended when they are built.
- The audit read-back skipped in the older security packs now exists (API-AUD-01); those packs can be extended to use it.
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- The pack checks that lines of one tenant are never shown to another, that hostile search text is refused or stored as plain text, that the trail cannot be changed or deleted over HTTP, and that refusals are recorded without the values sent.

## Go / no-go
Open until the release closes. The decision is the product owner's.
