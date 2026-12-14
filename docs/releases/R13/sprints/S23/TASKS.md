# TASKS - Sprint S23 (Release R13)

Story: US-AIG01-006 Model routing & fallback: server rules (epic AIG; owns API-AIG-06, API-AIG-07). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Routing rules (P0)  [ST-AIG01-006-BE-04]: `ai-routing-rules.ts`. Completed: 3 cases (read, wrong bodies with exact field names, tenant list).
- [x] Task 2: Service, repository (P0)  [ST-AIG01-006-BE-02, BE-03]: `ModelRoutingFallbackService`, repository with table, in-memory fake. Completed: 7 service cases and 3 database cases.
- [x] Task 3: Router library (P0)  [ST-AIG01-006-BE-05]: `ModelRouter`. Completed: 8 cases (order, fall-back on failure and delay, all fail, forbidden, private-only, no rule, time limit).
- [x] Task 4: Routes and contract tests (P0)  [ST-AIG01-006-BE-01]: two routes, rights, wiring. Completed: 6 contract tests over HTTP.
- [x] Task 5: Regression and close (P0) - see `test-results/summary.md`.
