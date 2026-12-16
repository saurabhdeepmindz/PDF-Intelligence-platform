# TASKS - Sprint S47 (Release R25)

Story: US-AUD01-004 Audit trail: server rules (epic AUD; owns API-AUD-01, API-AUD-02). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Rules (P0)  [ST-AUD01-004-BE-04]: `audit-trail-rules.ts`. Completed: rule and file cases.
- [x] Task 2: Service, repository (P0)  [ST-AUD01-004-BE-02, BE-03]: `AuditTrailService`, database store, in-memory fake, migration with triggers. Completed: service cases and 5 database cases.
- [x] Task 3: Routes and contract tests (P0)  [ST-AUD01-004-BE-01]: two routes, wiring (database audit store), rights. Completed: 6 contract tests over HTTP and router rows.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
