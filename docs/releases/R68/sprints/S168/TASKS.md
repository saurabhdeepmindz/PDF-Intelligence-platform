# TASKS - Sprint S168 (Release R68)

Story: US-PUB01-009 Security pack of the viewer routes (epic PUB; owns API-REV-14 to API-REV-17 (viewer routes and controls)). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Security pack of the viewer (P0)  [ST-PUB01-009-IN-01]. Completed: tests/security/pub/test_pub_viewer_security.py (98 tests, 1 skipped for 429): caller types, tenant walls, hostile identifiers and queries, methods, a blocked download that stays blocked whatever the request says, taken-off and never-approved documents, audience compared exactly, answer types and headers, six readers at once, a block set during downloads, audit without names or file bytes, hostile and unreadable themes, themes of tenants kept apart.
- [x] Task 2: Regression and close (P0) - see `test-results/summary.md`.
