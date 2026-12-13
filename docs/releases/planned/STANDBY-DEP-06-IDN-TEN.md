# STANDBY DEP-06: IDN with TEN

## Trigger

Both modules IDN and TEN have state Built in the module checklist. Resolution trigger named in the epic: Tenants epic merged.

## Scope

Modules: IDN (needs) and TEN (gives).

Hand-overs: Tenant management (getCurrentTenant (API-TEN-09)).

IT journeys: IT-IDN-TEN (TC-IT-IDN-TEN-001; chain IBW1).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of IDN uses a stand-in for TEN (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of IDN that call the contracts of TEN.

## Work

1. Task 0: baseline - run the existing suites and record the result.
2. Tests first: write the journeys and cases listed in the scope.
3. Build: switch off the stand-ins named in the scope.
4. Closing regression: all earlier suites.
5. RTM: run `maintain-rtm --require-security` and `check-workflow-coverage`.
6. Release gate.

## Exit

Every IT journey of the scope passes; each stand-in is off; the checklist row is set to done.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
