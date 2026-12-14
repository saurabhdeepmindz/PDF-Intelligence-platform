# TASKS - Sprint S14 (Release R8)

Story: US-IDN01-010 Fine-grained permissions: server rules (epic IDN; owns API-ACC-08). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the S13 closing run is the baseline; no separate run.
- [x] Task 1: Held rights helper and service (P0)  [ST-IDN01-010-BE-02]
  - Files: `held-rights.ts`, `fine-grained-permissions.service.ts`; the S13 service now uses the helper
  - Completed: 4 service tests.
- [x] Task 2: DTO, controller, route and wiring (P0)  [ST-IDN01-010-BE-01, BE-04]
  - Completed: 1 controller test (200, 403, 401, 403 for platform administrator), 1 router row, contract tests over HTTP `test_permissions_api.py` (3 passed, 1 skipped: 429).
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
