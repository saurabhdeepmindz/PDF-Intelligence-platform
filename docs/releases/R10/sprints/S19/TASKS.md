# TASKS - Sprint S19 (Release R10)

Story: US-IDN01-013 Secure links: server rules (epic IDN; owns API-DOC-34, API-DOC-35). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Link rules (P0)  [ST-IDN01-013-BE-01]: `secure-link-rules.ts`. Completed: 4 cases (reads back, any change refused, other key or retired key, wrong content).
- [x] Task 2: Service and repository (P0)  [ST-IDN01-013-BE-02, BE-03]: `SecureLinksService`, repository with database table, in-memory fake. Completed: 7 service cases and 2 database cases.
- [x] Task 3: Routes, wiring and contract tests (P0): two routes, errors, test right `links:create`, document stand-in. Completed: 5 contract tests over HTTP.
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
