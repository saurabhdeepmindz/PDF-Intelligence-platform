# Release R8

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-010 Fine-grained permissions: server rules (API-ACC-08) | ST-IDN01-010-BE-01, BE-02, BE-04 | S14 |
| US-IDN01-011 Map host roles: server rules (API-ACC-13, API-ACC-14) | ST-IDN01-011-BE-01 to BE-04 | S15 |

R8 is full. Next in the suggested order (release R9): US-IDN01-008 (federation, High), then 012 to 014 (platform rules) and 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S14 (built and closed 14 Dec 2026; see `sprints/S14/test-results/summary.md`).
S15 (built and closed 14 Dec 2026; see `sprints/S15/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S14 | the Sprint S13 closing run (390 Jest, 144 pytest) | `sprints/S14/test-results/regression/2026-12-14_closing/` | check.sh PASS; 396 Jest passed; 147 pytest passed, 11 skipped |
| S15 | the Sprint S14 closing run (396 Jest, 147 pytest) | `sprints/S15/test-results/regression/2026-12-14_closing/` | check.sh PASS; 418 Jest passed; 153 pytest passed, 12 skipped |

## Open in this release
- Permissions on collections, documents, versions and sections (AC-IDN-09 to 11) wait for the document module.
- The host role map is not used at sign-in until the federation story (US-IDN01-008).
- Everything open in R7 (token stand-in, users not made through the API, session ending a stand-in, 429).

## Go / no-go
Open until the release closes. The decision is the product owner's.
