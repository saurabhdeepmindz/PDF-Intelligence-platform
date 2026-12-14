# Release R9

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-008 User identity federation: server rules (API-ACC-15, API-ACC-16, API-ACC-18) | ST-IDN01-008-BE-01 to BE-04 | S16 |

Next in the suggested order: US-IDN01-012 encryption (platform rules), 013 secure links (API-DOC-34, 35), 014 IP allow-listing (platform rules), then 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S16 (built and closed 14 Dec 2026; see `sprints/S16/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S16 | the previous closing run (418 Jest, 153 pytest) | `sprints/S16/test-results/regression/2026-12-14_closing/` | check.sh PASS; 458 Jest passed; 159 pytest passed, 13 skipped |

## Open in this release
- Real sign-in with an organisation service waits for CQ-01 (which service, OIDC or SAML); SAML is not built; the key lookup of the sign-in service (fetch with a time limit) is a port with no real fetcher yet.
- The identity token check has no route: the session story calls it, then the host role map (S15) and the roles apply.

## Go / no-go
Open until the release closes. The decision is the product owner's.
