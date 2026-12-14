# TASKS - Sprint S28 (Release R15)

Story: US-AIG01-011 Evaluation & quality benchmarks: server rules (epic AIG; owns API-AIG-12, API-AIG-13, API-AIG-14). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules and scoring (P0)  [ST-AIG01-011-BE-04]: `evaluation-rules.ts`. Completed: 8 cases (set body, item fields, run target, scoring, nested answers, worse flag, empty answers).
- [x] Task 2: Service, repository (P0)  [ST-AIG01-011-BE-02, BE-03]: `EvaluationQualityBenchmarksService`, repository with two tables, in-memory fake. Completed: 13 service cases and 4 database cases.
- [x] Task 3: Routes and contract tests (P0)  [ST-AIG01-011-BE-01]: three routes, rights, wiring. Completed: 8 contract tests over HTTP and 3 router rows.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
