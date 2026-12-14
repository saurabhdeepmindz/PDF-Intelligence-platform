# TASKS - Sprint S32 (Release R17)

Story: US-PIP01-006 Configurable pipelines: server rules (epic PIP; owns API-PIP-04, API-PIP-03). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules (P0)  [ST-PIP01-006-BE-04]: step settings, options, `checkConfigure`, `checkCopy`. Completed: 9 more rule cases (switches, order rules on enabled steps, options, names).
- [x] Task 2: Service, repository (P0)  [ST-PIP01-006-BE-02, BE-03]: `ConfigurablePipelinesService`, repository, in-memory fake; the S31 records changed to step settings. Completed: 14 service cases and 5 database cases.
- [x] Task 3: Routes and contract tests (P0)  [ST-PIP01-006-BE-01]: two routes, right, errors, wiring. Completed: 6 contract tests over HTTP and 2 router rows; the S31 tests follow the new step shape.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
