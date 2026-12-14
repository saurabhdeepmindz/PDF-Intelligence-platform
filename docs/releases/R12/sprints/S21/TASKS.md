# TASKS - Sprint S21 (Release R12)

Story: US-AIG01-004 Multi-provider support: server rules (epic AIG; owns API-AIG-01, API-AIG-02, API-AIG-03, API-AIG-04, API-AIG-05). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Provider rules (P0)  [ST-AIG01-004-BE-04]: `ai-provider-rules.ts`. Completed: 5 cases (accepted forms, field named for each wrong request, update rules, address rules, key mask).
- [x] Task 2: Service and repository (P0)  [ST-AIG01-004-BE-02, BE-03]: `MultiProviderSupportService`, repository with database table, in-memory fake. Completed: 9 service cases and 2 database cases.
- [x] Task 3: Routes, wiring and contract tests (P0)  [ST-AIG01-004-BE-01]: five routes, errors, rights, probe stand-in. Completed: 8 contract tests over HTTP.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
