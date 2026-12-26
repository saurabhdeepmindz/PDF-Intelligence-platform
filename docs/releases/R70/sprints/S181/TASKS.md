# TASKS - Sprint S181 (Release R70)

Story: US-RDX01-007 Security pack of redaction, signatures and compliance (epic RDX; owns API-DOC-29, API-DOC-30, API-DOC-31, API-DOC-41 to API-DOC-52, API-DOC-53, API-DOC-54, API-DOC-55 (all routes of the epic)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack of redaction, signatures and compliance (P0)  [ST-RDX01-007-IN-01]. Completed: tests/security/rdx/test_rdx_security.py (154 tests passed, 1 skipped for 429): caller types, tenant walls, hostile identifiers, bodies and methods, a body above the limit, six callers at once, refusals recorded with a code, audit without a personal value, certificate or key. The same find named twice in one list of decisions is now refused (unit test added).
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
