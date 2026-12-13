# STANDBY DEP-04: TEN with IDN

## Trigger

Both modules TEN and IDN have state Built in the module checklist. Resolution trigger named in the epic: Sign-in service named by KCHSL.

## Scope

Modules: TEN (needs) and IDN (gives).

Hand-overs: Customer sign-in service (first administrator invited by e-mail) (Identity adapter; CQ-01 open).

IT journeys: IT-TEN-IDN (TC-IT-TEN-IDN-001; chain IBW1).

Stand-ins to remove: the assumed interface of each hand-over above, wherever the story of TEN uses a stand-in for IDN (see the integration matrix, `docs/coverage/INTEGRATION-MATRIX-v0.1.md`).

Stories touched: the stories of TEN that call the contracts of IDN.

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
