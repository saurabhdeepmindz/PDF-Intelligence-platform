# TASKS - Sprint S22 (Release R12)

Story: US-AIG01-005 On-premise / private models: platform rules (epic AIG; owns no route of its own (setting through API-TEN-04 and API-TEN-10)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Setting (P0)  [ST-AIG01-005-BE-01]: `ai_private_models_only` in the tenant settings rules, database mapping and answer. Completed: 1 rules case, 1 database case, 4 contract tests.
- [x] Task 2: Policy and rules (P0)  [ST-AIG01-005-BE-01, BE-02]: policy and rules service. Completed: 4 policy cases and 5 rules cases.
- [x] Task 3: Validator (P1): a field sent as null is refused. Completed: 1 case in the validator spec; one contract helper corrected.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
