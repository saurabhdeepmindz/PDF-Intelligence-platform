# Release R28

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Developer portal pages, server side (US-DEV01-008): list the pages (API-DEV-03) and change a page (API-DEV-04). First sprint of Release R28.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DEV01-008 Developer portal pages: server rules (API-DEV-03, API-DEV-04) | ST-DEV01-008-BE-01, BE-02, BE-03, BE-04 | S53 |

Next: S54 DEV security pack (US-DEV01-012), closing Release R28 and module DEV (server side).

## Sprints
S53 (built and closed 14 Dec 2026; see `sprints/S53/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S53 | the previous closing run (1145 Jest, 587 pytest) | `sprints/S53/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1161 Jest passed; 593 pytest passed, 22 skipped |

## Open in this release
- Pages are the same for every tenant (platform content); only the platform administrator may change one (right portal:write); both administrators read (portal:read).
- Five first pages are made by the migration (getting-started, authentication, api-reference, code-samples, sandbox) with a short first-draft text; the real guides, the reference made from the published specification and the code samples follow with the SDK and screen work.
- A change edits an existing page; making or removing pages is not in the contract.
- A page may only name a version the platform has (now v1).
- The sandbox tenant and its reset schedule are not built; the sandbox page is text only.
- 429 not wired (as before).
- The database test of the scheduling records (US-PIP01-009) timed out under load (5 s) because the test database holds many queued jobs; its time limit was raised to 60 s. No product code changed.

## Go / no-go
Open until the release closes. The decision is the product owner's.
