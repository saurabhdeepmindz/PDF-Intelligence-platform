# STANDBY DEP-32: EXT with PLT

## Trigger

Both modules EXT and PLT have state Built in the module checklist. Resolution trigger named in the epic: Baseline merged in sprint 1.

## Scope

Modules: EXT (needs) and PLT (gives).

Hand-overs: Security Baseline epic (Guards, tenant filter, file validation, audit writer).

IT journeys: security cases of EXT (S23); TC-IT-ALL-PLT-001.

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of EXT uses a stand-in for PLT (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of EXT that call the contracts of PLT.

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
