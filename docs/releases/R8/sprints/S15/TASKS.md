# TASKS - Sprint S15 (Release R8)

Story: US-IDN01-011 Map host roles: server rules (epic IDN; owns API-ACC-13 and API-ACC-14). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the S14 closing run is the baseline; no separate run.
- [x] Task 1: Table, rules and repository (P0)  [ST-IDN01-011-BE-03]
  - Files: `schema.prisma` + migration `20261214170000_host_role_mappings`, `host-role-map-rules.ts`, `repositories/host-role-map/*`, `in-memory-host-role-map.ts`
  - Completed: rules spec 4 tests; database.int.spec 4 tests.
- [x] Task 2: Service (P0)  [ST-IDN01-011-BE-02]
  - Completed: 11 service tests (save and read, replace, tenants apart, repeat, bad bodies, bad roles, rights ceiling, rollback, platform administrator and stopped tenant, audit down, resolve).
- [x] Task 3: DTO, controller, routes and wiring (P0)  [ST-IDN01-011-BE-01, BE-04]
  - Completed: 1 controller test, 2 router rows, contract tests over HTTP `test_host_role_map_api.py` (6 passed, 1 skipped: 429).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
