# Release R9

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Epic IDN-01 (sign-in, users, roles, keys and security settings), server-side stories only. Two sprints to a release.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-IDN01-008 User identity federation: server rules (API-ACC-15, API-ACC-16, API-ACC-18) | ST-IDN01-008-BE-01 to BE-04 | S16 |
| US-IDN01-012 Encryption: platform rules (no route of its own) | ST-IDN01-012-BE-01 | S17 |

R9 is full. Next in the suggested order (release R10): US-IDN01-014 IP allow-listing (platform rules; adds the allowed networks to the sign-in settings), 013 secure links (API-DOC-34, 35), then 015 (the security pack). Screen stories 001 to 006 come last.

## Sprints
S16 (built and closed 14 Dec 2026; see `sprints/S16/test-results/summary.md`).
S17 (built and closed 14 Dec 2026; see `sprints/S17/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S16 | the previous closing run (418 Jest, 153 pytest) | `sprints/S16/test-results/regression/2026-12-14_closing/` | check.sh PASS; 458 Jest passed; 159 pytest passed, 13 skipped |
| S17 | the previous closing run (458 Jest, 159 pytest) | `sprints/S17/test-results/regression/2026-12-14_closing/` | check.sh PASS; 465 Jest passed; 159 pytest passed, 13 skipped |

## Open in this release
- Real sign-in with an organisation service waits for CQ-01 (which service, OIDC or SAML); SAML is not built; the key lookup of the sign-in service (fetch with a time limit) is a port with no real fetcher yet.
- The identity token check has no route: the session story calls it, then the host role map (S15) and the roles apply.
- Encryption is a library (`DataEncryptor`, `KeyRing`, `SecretKey`, `isSecureTransport`); the modules that store documents and records (DOC and others) must call it, and the real key store (key service, schedule of rotation) is wired with deployment (OPX).
- Encryption of data in transit is the front door's (TLS) job; the platform refuses unencrypted calls outside test mode through `isSecureTransport`, which no route calls yet.

## Go / no-go
Open until the release closes. The decision is the product owner's.
