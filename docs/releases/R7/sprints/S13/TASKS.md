# TASKS - Sprint S13 (Release R7)

Story: US-IDN01-009 Role-based access control: server rules (epic IDN; owns API-ACC-01 to 07). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the S12 closing run is the baseline; no separate run.
- [x] Task 1: Tables, seeds and rules (P0)
  - Files: `schema.prisma` + migration `20261214160000_users_roles`, `rbac-rules.ts`, repository (contract, database, in-memory)
  - Completed: rules spec; database.int.spec; Prisma drift check clean.
- [x] Task 2: Service and context (P0)
  - Files: `rbac-context.ts`, `role-based-access-control.service.ts`
  - Completed: service spec (roles, users, rights ceiling, Tenant Admin safeguard, standard roles fixed, sessions ended, audit down, bad fields).
- [x] Task 3: DTO, controller, routes and wiring (P0)
  - Files: DTO, controller (+ spec), `http-router.ts` (7 routes), `compose.ts`, `api-failure.ts` (3 codes), `TestModeUsers`, test-mode rights
  - Completed: contract tests over HTTP `test_rbac_api.py` (10 passed, 1 skipped: 429).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
