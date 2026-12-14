# TASKS - Sprint S39 (Release R21)

Story: US-PIP01-013 Check access, input limits and audit of pipelines, jobs and processing logs end to end (epic PIP; owns all built operations of the epic (API-PIP-01 to 05, 07, 08; API-JOB-01 to 05)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack (P0)  [ST-PIP01-013-IN-01]: `tests/security/pip/test_pip_security.py`. Completed: 60 passed, 2 skipped with owners (429, audit read-back) over 12 operations: access (no sign-in, wrong token, platform administrator on tenant-only operations, other tenant, ready-made read-only, wrong job state), input (unknown field on every body, bad id, malformed and wrong types, limits, hostile text), log read only, repeated key, size 413, error shape, one journey.
- [x] Task 2: Test database hygiene (P1)  [ST-PIP01-013-IN-01]: `tests/contract/conftest.py` clears the platform-wide golden sets of the throwaway test database before each session (the platform keeps at most 100 and the API cannot delete them, so four AIG contract tests failed with 422 once the limit was reached). Completed: only runs against a database whose name contains "test".
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
