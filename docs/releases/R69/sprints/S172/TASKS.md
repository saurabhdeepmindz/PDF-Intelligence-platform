# TASKS - Sprint S172 (Release R69)

Story: US-GEN01-005 Re-assemble edited document: platform rules (epic GEN; owns -). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules (P0)  [ST-GEN01-005-BE-01, ST-GEN01-005-BE-02]. Completed: assemblyDecision, assemble in the export request, clean PDF writer, rules and audit in the export service, assembly number and draft mark.
- [x] Task 2: Setting (P0)  [ST-GEN01-005-BE-01]. Completed: tenant setting allow_draft_assembly (rules, store, answer under settings.generation); migration 20261225100000.
- [x] Task 3: Tests (P0)  [ST-GEN01-005-BE-01]. Completed: unit tests of the decision, the request, the PDF, the service and the store; TC_GEN01_005 in tests/contract/test_generation_api.py (3 tests).
- [x] Task 4: Fix (P0)  [PLT audit writer]. Completed: the audit writer gave up after 8 tries when many writers of one tenant raced for the same place in the chain, which turned a good request into a 500 (found by a flaky test of PUB, 2 failures in 4 gates; the log showed AUDIT_APPEND_FAILED). It now tries up to 40 times with a capped wait; test with twelve writers at once added (before: 14 of 300 writes failed; after: 0).
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
