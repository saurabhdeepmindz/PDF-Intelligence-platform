# STANDBY MCT-ING: module completion testing of ING

## Trigger

Module ING has state Built (every story built, last release gate Go).

## Scope

Module: ING (User stories - EPIC-ING-01 Document ingestion, batches and connectors).

Functional: re-run of the test cases of the epic from the RTM (192 cases).

Workflows: one WF- journey per workflow: WF-W1 (TC-ING01-001-W01), WF-W2 (TC-ING01-002-W01), WF-W35 (TC-ING01-003-W01).

Integration: IT- journeys with every module already Built (rows of the dependency table that name ING).

Access pack; security: all 32 S cases of the module, the OWASP web probes on its routes, static analysis and dependency audit (`run-tests`, mode mct); RTM check; coverage check.

UX: the UX suite of 0 screen(s) (`check-hf-fidelity`).

Defect gate: no open S1 or S2 defect of the module; every open S3 has a release and sprint in the register; no S3 raised by a security or workflow test.

Performance smoke: the heaviest scenarios of the module in staging once staging exists (indicative while staging is smaller than production).

## Work

1. Task 0: baseline - run the existing suites and record the result.
2. Tests first: write the journeys and cases listed in the scope.
3. Build: switch off the stand-ins named in the scope.
4. Closing regression: all earlier suites.
5. RTM: run `maintain-rtm --require-security` and `check-workflow-coverage`.
6. Release gate.

## Exit

All of the scope passes; the checklist state of ING is set to Completion-tested.

## Status

Standby (written 11 Dec 2026). No release or sprint number yet; `/prd` gives them when it turns this file into a sprint.
