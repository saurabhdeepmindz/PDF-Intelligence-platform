# STANDBY DEP-37: OCR with VAL

## Trigger

Both modules OCR and VAL have state Built in the module checklist. Resolution trigger named in the epic: Batch 2 epics written.

## Scope

Modules: OCR (needs) and VAL (gives).

Hand-overs: Validation and extraction (Step contract in the pipeline library).

IT journeys: IT-OCR-VAL (TC-IT-OCR-VAL-001).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of OCR uses a stand-in for VAL (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of OCR that call the contracts of VAL.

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
