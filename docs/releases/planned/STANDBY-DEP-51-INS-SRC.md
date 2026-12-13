# STANDBY DEP-51: INS with SRC

## Trigger

Both modules INS and SRC have state Built in the module checklist. Resolution trigger named in the epic: Search epic merged.

## Scope

Modules: INS (needs) and SRC (gives).

Hand-overs: Search and retrieval (Retrieval port for grounding).

IT journeys: IT-INS-SRC (TC-IT-INS-SRC-001).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of INS uses a stand-in for SRC (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of INS that call the contracts of SRC.

## Work

1. Task 0: baseline - run the existing suites and record the result.
2. Tests first: write the journeys and cases listed in the scope.
3. Build: switch off the stand-ins named in the scope.
4. Closing regression: all earlier suites.
5. RTM: run `maintain-rtm --require-security` and `check-workflow-coverage`.
6. Release gate.

## Exit

Every IT journey of the scope passes; each stand-in is off; the status in the epic of INS is changed from INTERNAL-TBD-Future to INTERNAL-CONFIRMED; the checklist row is set to done.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
