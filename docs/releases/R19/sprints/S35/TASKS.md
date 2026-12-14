# TASKS - Sprint S35 (Release R19)

Story: US-PIP01-009 Priority lanes, scheduling and cancel (epic PIP; owns API-JOB-05). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules (P0)  [ST-PIP01-009-BE-04]: `scheduling-rules.ts`. Completed: 10 rule cases; `checkRun` takes `run_at` and `off_peak`.
- [x] Task 2: Service, repository (P0)  [ST-PIP01-009-BE-02, BE-03]: `PrioritySchedulingService`, repository, in-memory fake, migration; runs set lane and start. Completed: 7 service cases, 5 database cases and 3 run cases.
- [x] Task 3: Route and contract tests (P0)  [ST-PIP01-009-BE-01]: cancel route, right, error, wiring. Completed: 6 contract tests over HTTP and 1 router row.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
