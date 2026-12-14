# Release R10

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-014 IP allow-listing & network controls: platform rules (no route of its own (extends API-ACC-15, 16)) | ST-IDN01-014-BE-01, BE-02 | S18 |

Next in the suggested order: US-IDN01-013 secure links (API-DOC-34, 35), then 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S18 (built and closed 14 Dec 2026; see `sprints/S18/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S18 | the previous closing run (465 Jest, 159 pytest) | `sprints/S18/test-results/regression/2026-12-14_closing/` | check.sh PASS; 500 Jest passed; 162 pytest passed, 13 skipped |

## Open in this release
- The address the platform sees is the socket address. Behind a proxy (Railway or the AWS front door) that is the proxy's address; reading the forwarded address safely needs a trusted proxy setting that comes with deployment (OPX). Until then a tenant list should be used only where the platform sees real addresses.
- A tenant that confirmed a list excluding itself is locked out; the only way back is an operator change. A platform administrator is not limited by a tenant list but has no call to edit another tenant's settings.
- The session check after sign-out ('a call after the session ended is refused') belongs to the session story.

## Go / no-go
Open until the release closes. The decision is the product owner's.
