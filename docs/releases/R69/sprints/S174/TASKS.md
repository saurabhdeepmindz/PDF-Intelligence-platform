# TASKS - Sprint S174 (Release R69)

Story: US-GEN01-006 Security pack of generation, conversion and export (epic GEN; owns API-DOC-26, API-DOC-27, API-DOC-28, API-DOC-38, API-DOC-39, API-DOC-40 (all routes of the epic)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack of generation, conversion and export (P0)  [ST-GEN01-006-IN-01]. Completed: tests/security/gen/test_gen_security.py (61 tests, 1 skipped for 429): caller types, tenant walls, hostile identifiers, bodies and methods, a file above the limit, rows and text above the limits, six callers at once (exports, clean copies, generations, repeated key), refusals recorded with a code, audit without document, template or value text. Control characters in a template value are now refused (unit test added).
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
