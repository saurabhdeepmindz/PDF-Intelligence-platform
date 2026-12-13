# STANDBY DEP-15: ADM with USG

## Trigger

Both modules ADM and USG have state Built in the module checklist. Resolution trigger named in the epic: Those epics merged.

## Scope

Modules: ADM (needs) and USG (gives).

Hand-overs: Jobs, usage and audit figures on the dashboards (Summary reads).

IT journeys: IT-ADM-USG (TC-IT-ADM-USG-001; chain IBW5).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of ADM uses a stand-in for USG (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of ADM that call the contracts of USG.

## Work

1. Task 0: baseline - run the existing suites and record the result.
2. Tests first: write the journeys and cases listed in the scope.
3. Build: switch off the stand-ins named in the scope.
4. Closing regression: all earlier suites.
5. RTM: run `maintain-rtm --require-security` and `check-workflow-coverage`.
6. Release gate.

## Exit

Every IT journey of the scope passes; each stand-in is off; the status in the epic of ADM is changed from INTERNAL-TBD-Future to INTERNAL-CONFIRMED; the checklist row is set to done.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
