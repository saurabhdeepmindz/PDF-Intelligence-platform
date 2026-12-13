# STANDBY DEP-53: SRC with DOC

## Trigger

Both modules SRC and DOC have state Built in the module checklist. Resolution trigger named in the epic: Documents epic merged.

## Scope

Modules: SRC (needs) and DOC (gives).

Hand-overs: Documents (stored files and versions) (Document and version references).

IT journeys: IT-SRC-DOC (TC-IT-SRC-DOC-001).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of SRC uses a stand-in for DOC (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of SRC that call the contracts of DOC.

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
