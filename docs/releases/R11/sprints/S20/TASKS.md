# TASKS - Sprint S20 (Release R11)

Story: US-IDN01-015 Check access, input limits and audit of sign-in, users, roles, keys and security settings end to end (epic IDN; owns all of the epic (API-ACC-01 to 08, 13 to 16, 18; API-DOC-34, 35)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack (P0)  [ST-IDN01-015-IN-01]: `tests/security/idn/test_idn_security.py`. Completed: 61 passed, 2 skipped with owners (429, audit read-back) over 14 operations: access (no sign-in, wrong token, platform administrator, other tenant), input (unknown field, bad id, malformed and wrong types, hostile text), size 413, error shape, public link call, one journey.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
