# STANDBY DEP-63: PUB with REV

## Trigger

Both modules PUB and REV have state Built in the module checklist. Resolution trigger named in the epic: Review epic merged.

## Scope

Modules: PUB (needs) and REV (gives).

Hand-overs: Review and approval (Approved state of a document).

IT journeys: IT-PUB-REV (TC-IT-PUB-REV-001; chain IBW3).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of PUB uses a stand-in for REV (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of PUB that call the contracts of REV.

## Work

1. Task 0: baseline - run the existing suites and record the result.
2. Tests first: write the journeys and cases listed in the scope.
3. Build: switch off the stand-ins named in the scope.
4. Closing regression: all earlier suites.
5. RTM: run `maintain-rtm --require-security` and `check-workflow-coverage`.
6. Release gate.

## Exit

Every IT journey of the scope passes; each stand-in is off; the status in the epic of PUB is changed from INTERNAL-TBD-Future to INTERNAL-CONFIRMED; the checklist row is set to done.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
