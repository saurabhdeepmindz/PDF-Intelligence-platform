# TASKS - Sprint S30 (Release R16)

Story: US-AIG01-013 Check access, input limits and audit of AI providers, routing, prompts, cost and quality end to end (epic AIG; owns all of the epic (API-AIG-01 to API-AIG-16)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack (P0)  [ST-AIG01-013-IN-01]: `tests/security/aig/test_aig_security.py`. Completed: 69 passed, 2 skipped with owners (429, audit read-back) over 16 operations: access (no sign-in, wrong token, tenant administrator on platform-only operations, other tenant), input (unknown field on every body, bad id, malformed and wrong types, hostile text), keys never shown, size 413, error shape, one journey.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
