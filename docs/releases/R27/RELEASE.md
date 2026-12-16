# Release R27

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Application keys and OAuth clients, server side (US-DEV01-007): list, make, rotate and end application keys (API-ACC-09 to 12) and list, make and delete OAuth clients (API-DEV-05 to 07). First sprint of Release R27; opens module 9 DEV.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-DEV01-007 API keys and OAuth clients: server rules (API-ACC-09, API-ACC-10, API-ACC-11, API-ACC-12, API-DEV-05, API-DEV-06, API-DEV-07) | ST-DEV01-007-BE-01, BE-02, BE-03, BE-04 | S51 |
| US-DEV01-009, US-DEV01-011 API versions and rate-limit information: server rules (API-DEV-01, API-DEV-02) | ST-DEV01-009-BE-01..04, ST-DEV01-011-BE-01..04 | S52 |

Next: S52 API versions (US-DEV01-009) and rate-limit information (US-DEV01-011), closing Release R27.

## Sprints
S51 (built and closed 14 Dec 2026; see `sprints/S51/test-results/summary.md`).
S52 (built and closed 14 Dec 2026; see `sprints/S52/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S51 | the previous closing run (1096 Jest, 574 pytest) | `sprints/S51/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1130 Jest passed; 582 pytest passed, 22 skipped |
| S52 | the previous closing run (1130 Jest, 582 pytest) | `sprints/S52/test-results/regression/2026-12-14_closing/` | check.sh PASS; 1145 Jest passed; 587 pytest passed, 22 skipped |

## Open in this release
- A secret is shown once, in the answer that makes or rotates a key or client; only a hash is kept and no list shows it. The make, rotate and create routes are not repeat-safe on purpose: a stored repeat answer would hold the secret.
- Only a tenant administrator makes, rotates or ends credentials; the platform administrator may read (right keys:read, oauth:read) a tenant by tenant_id.
- Limits (20 keys, 20 clients per tenant, key lifetime up to 730 days) and the seven OAuth scopes are Suggested values (blue) until KCHSL confirms.
- Last used of an OAuth client stays empty until the OAuth token flow exists; the key last-used time is set by the key check when applications call.
- A new table oauth_clients (migration 20261216100000); keys use the application_keys table of the sign-in module.
- 429 not wired (as before).
- Only version v1 exists, so no old-version notice shows over HTTP; the notice and change log order are proven in the rule tests with a made-up old version.
- Notice period of 12 months, repeat window of 24 hours and the per-minute window of 60 seconds are Suggested values (blue) until KCHSL confirms.
- Limits are shown, not yet applied: the rate limiter is not wired into the running API (429 still not wired), and repeat-window storage is not read here.
- The number comes from the plan quotas (api_requests_per_minute); it is empty when the plan sets none.
- The platform administrator must name the tenant for the limits question.
- 429 not wired (as before).

## Go / no-go
Open until the release closes. The decision is the product owner's.
