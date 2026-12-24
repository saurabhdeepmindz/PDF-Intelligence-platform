# TASKS - Sprint S163 (Release R68)

Story: US-PUB01-009 Security pack of publishing (epic PUB; owns API-REV-09 to API-REV-13 (all routes of the epic)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack (P0)  [ST-PUB01-009-IN-01]. Completed: tests/security/pub (81 tests, 1 skipped for 429): caller types, tenant walls, hostile identifiers and bodies, methods, limits, six publishers at once, audit without text, one end-to-end flow.
- [x] Task 2: Fix of the race (P0)  [ST-PUB01-001-BE-03]. Completed: compare-and-set save in the publication repository, error PUBLICATION_CHANGED (409), 1 unit and 1 integration test added.
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
