# TASKS - Sprint S62 (Release R32)

Story: US-VAL01-001, US-VAL01-002 File signature validation, size and page-count limits (epic VAL; owns none owned (checks run inside the upload routes API-DOC-01, API-DOC-05, API-BAT-01 and the tenant setting of API-TEN-10)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules and PDF scan (P0)  [ST-VAL01-001-BE-01, BE-02, ST-VAL01-002-BE-01, BE-02]: signature, size and page rules, light page count. Completed: unit tests.
- [x] Task 2: Intake and setting (P0)  [ST-VAL01-001-BE-02, ST-VAL01-002-BE-02]: checks in the shared intake, max_pages setting, audit record, batch reasons. Completed: unit tests and 8 contract tests.
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
