# Release R10

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-014 IP allow-listing & network controls: platform rules (no route of its own (extends API-ACC-15, 16)) | ST-IDN01-014-BE-01, BE-02 | S18 |
| US-IDN01-013 Secure links: server rules (API-DOC-34, API-DOC-35) | ST-IDN01-013-BE-01, BE-02, BE-03 | S19 |

Next in the suggested order: US-IDN01-015 (the epic security pack). Screen stories 001 to 006 come last.

## Sprints
S18 (built and closed 14 Dec 2026; see `sprints/S18/test-results/summary.md`).
S19 (built and closed 14 Dec 2026; see `sprints/S19/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S18 | the previous closing run (465 Jest, 159 pytest) | `sprints/S18/test-results/regression/2026-12-14_closing/` | check.sh PASS; 500 Jest passed; 162 pytest passed, 13 skipped |
| S19 | the previous closing run (500 Jest, 162 pytest) | `sprints/S19/test-results/regression/2026-12-14_closing/` | check.sh PASS; 513 Jest passed; 167 pytest passed, 13 skipped |

## Open in this release
- The address the platform sees is the socket address. Behind a proxy (Railway or the AWS front door) that is the proxy's address; reading the forwarded address safely needs a trusted proxy setting that comes with deployment (OPX). Until then a tenant list should be used only where the platform sees real addresses.
- A tenant that confirmed a list excluding itself is locked out; the only way back is an operator change. A platform administrator is not limited by a tenant list but has no call to edit another tenant's settings.
- The session check after sign-out ('a call after the session ended is refused') belongs to the session story.
- The document module does not exist yet. A test-mode stand-in (five fixed document ids for every tenant) answers the document check; the real document lookup replaces it with the DOC module.
- The contract has no route to cancel a link. The cancel call exists in the service and is tested, but has no route until the contract adds one.
- The link signing key is made at start-up in this build, so links stop working after a restart. A key kept in configuration (with rotation) comes with the key store decision.

## Go / no-go
Open until the release closes. The decision is the product owner's.
