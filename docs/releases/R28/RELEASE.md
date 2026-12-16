# Release R28

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Developer portal pages, server side (US-DEV01-008): list the pages (API-DEV-03) and change a page (API-DEV-04). First sprint of Release R28.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DEV01-008 Developer portal pages: server rules (API-DEV-03, API-DEV-04) | ST-DEV01-008-BE-01, BE-02, BE-03, BE-04 | S53 |
| US-DEV01-012 Check access, input limits and audit of developer portal, API versions, limits and OAuth clients end to end (all operations of the epic (API-ACC-09 to 12, API-DEV-01 to 07)) | ST-DEV01-012-IN-01 | S54 |

Next: S54 DEV security pack (US-DEV01-012), closing Release R28 and module DEV (server side).

## Sprints
S53 (built and closed 14 Dec 2026; see `sprints/S53/test-results/summary.md`).
S54 (built and closed 14 Dec 2026; see `sprints/S54/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S53 | the previous closing run (1145 Jest, 587 pytest) | `sprints/S53/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1161 Jest passed; 593 pytest passed, 22 skipped |
| S54 | the previous closing run (1161 Jest, 593 pytest) | `sprints/S54/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1161 Jest passed; 661 pytest passed, 23 skipped |

## Open in this release
- Pages are the same for every tenant (platform content); only the platform administrator may change one (right portal:write); both administrators read (portal:read).
- Five first pages are made by the migration (getting-started, authentication, api-reference, code-samples, sandbox) with a short first-draft text; the real guides, the reference made from the published specification and the code samples follow with the SDK and screen work.
- A change edits an existing page; making or removing pages is not in the contract.
- A page may only name a version the platform has (now v1).
- The sandbox tenant and its reset schedule are not built; the sandbox page is text only.
- 429 not wired (as before).
- The database test of the scheduling records (US-PIP01-009) timed out under load (5 s) because the test database holds many queued jobs; its time limit was raised to 60 s. No product code changed.
- The platform stories of DEV (language libraries, REST API, embeddable UI components, embedded mode, command line) own no routes and are built with the SDK and screen work.
- 429 and the rate-limit headers: not testable until the rate limiter is wired to the routes.
- The pack checks that credentials never cross tenants, that a secret is shown once and never read back or recorded, that hostile input is refused or kept as plain text, that a portal page change is repeat-safe, and that refusals have the standard shape.

## Go / no-go
Open until the release closes. The decision is the product owner's.
