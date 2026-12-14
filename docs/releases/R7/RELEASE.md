# Release R7

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. The order below is a suggestion for the owner; two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-007 Application authentication: server rules (API-ACC-17) | ST-IDN01-007-BE-01, BE-02, BE-04 (BE-03 the repository is built as the read side of `application_keys`) | S12 |
| US-IDN01-009 Role-based access control: server rules (API-ACC-01 to 07) | its server sub-tasks | S13 |

R7 is full. Next in the suggested order (release R8): US-IDN01-010 fine-grained permissions (API-ACC-08), 011, 008 (federation, High), then 012 to 014 (platform rules) and 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S12 (built and closed 14 Dec 2026; see `sprints/S12/test-results/summary.md`).
S13 (built and closed 14 Dec 2026; see `sprints/S13/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S12 | the Sprint S11 closing run (338 Jest, 127 pytest) | `sprints/S12/test-results/regression/2026-12-14_closing/` | check.sh PASS; 358 Jest passed; 134 pytest passed, 9 skipped |
| S13 | the Sprint S12 closing run (358 Jest, 134 pytest) | `sprints/S13/test-results/regression/2026-12-14_closing/` | check.sh PASS (second run); 390 Jest passed; 144 pytest passed, 10 skipped |

## Open in this release
- The token is an opaque stand-in; real signing and the check of a token by the guard come with the sign-in and session stories.
- Application keys cannot be made, listed or revoked through the API yet (API-ACC-09 to 12 belong to epic DEV-01, module 9 in the build order); in test mode `test-client-<tenant id>` stands in.
- Users cannot be made through the API yet (federation story); session ending is a stand-in in test mode.
- 429 on the routes; per-key lock after repeated failures; audit read back through the API.

## Go / no-go
Open until the release closes. The decision is the product owner's.
