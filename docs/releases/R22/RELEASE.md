# Release R22

**Created 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## Scope
Plans and entitlements, server side (US-USG01-006): list, create and change plans (API-USG-01 to 03). Opens Release R22 and module USG. The console screens come last.

| Story | Sub-tasks | Sprint |
|---|---|---|
| US-USG01-006 Plans and entitlements: server rules (API-USG-01, API-USG-02, API-USG-03) | ST-USG01-006-BE-01, BE-02, BE-03, BE-04 | S41 |
| US-USG01-005 Quotas and limits: server rules (API-USG-04, API-USG-05) | ST-USG01-005-BE-01, BE-02, BE-03, BE-04 | S42 |

Next in module USG: US-USG01-005 (quotas and limits, API-USG-04 and 05), then 004 (usage metering), 008 (licences), 007 (usage reports and export) and the USG security pack 009.

## Sprints
S41 (built and closed 14 Dec 2026; see `sprints/S41/test-results/summary.md`).
S42 (built and closed 14 Dec 2026; see `sprints/S42/test-results/summary.md`).

## Regression gate
| Sprint | Baseline | Closing | Result |
|---|---|---|---|
| S41 | the previous closing run (911 Jest, 445 pytest) | `sprints/S41/test-results/regression/2026-12-14_closing/` | check.sh PASS; 942 Jest passed; 451 pytest passed, 19 skipped |
| S42 | the previous closing run (942 Jest, 451 pytest) | `sprints/S42/test-results/regression/2026-12-14_closing/` | check.sh PASS; 972 Jest passed; 456 pytest passed, 19 skipped |

## Open in this release
- The entitlement check (`requireFeature`) is built and tested but not yet called by the other modules; each module story calls it when its feature is built.
- The feature list (10 features) and the four default limit names are suggestions for the product owner; KCHSL has not named its plans.
- A tenant administrator reads only its own plan (list shows one plan); the contract names only the platform administrator, so this is a suggestion.
- A change "for the next period" starts on the first day of the next month 00:00 UTC (suggested); only features, limits and name can wait, not the status.
- A plan with tenants on it cannot be retired; moving tenants to another plan is a tenant story (TEN) and is not changed here.
- The request body fields `apply` and the answer fields `pending_change` and `tenant_count` are additive to the contract draft; they go to the product owner.
- 429 and audit read-back: as before.
- The use so far (`used`) is empty until metering (US-USG01-004) is built; the check `checkUse` takes the use as a parameter and is not yet called by the document intake.
- The warning to the tenant administrator goes through a stand-in that sends nothing until the notification channel is built.
- Soft limit when nobody set one: 80 percent of the hard limit (suggested). A tenant administrator reads its own quota but cannot change it (the tenant-console rule "changeable only within the plan" needs a decision).
- The set operation replaces the whole list of the tenant\u0027s own limits; an empty list goes back to the plan (suggested; the contract draft does not fix this).
- Answer fields `hard_source`, `soft_source` and `used` are additive to the contract draft; they go to the product owner.
- 429 and audit read-back: as before.

## Go / no-go
Open until the release closes. The decision is the product owner's.
