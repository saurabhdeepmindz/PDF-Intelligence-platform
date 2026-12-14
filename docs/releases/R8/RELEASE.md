# Release R8

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-010 Fine-grained permissions: server rules (API-ACC-08) | ST-IDN01-010-BE-01, BE-02, BE-04 | S14 |

Next in the suggested order: US-IDN01-011 map host roles (API-ACC-13, 14) in S15, then 008 (federation, High), 012 to 014 (platform rules) and 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S14 (built and closed 14 Dec 2026; see `sprints/S14/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S14 | the Sprint S13 closing run (390 Jest, 144 pytest) | `sprints/S14/test-results/regression/2026-12-14_closing/` | check.sh PASS; 396 Jest passed; 147 pytest passed, 11 skipped |

## Open in this release
- Permissions on collections, documents, versions and sections (AC-IDN-09 to 11) wait for the document module.
- Everything open in R7 (token stand-in, users not made through the API, session ending a stand-in, 429).

## Go / no-go
Open until the release closes. The decision is the product owner's.
