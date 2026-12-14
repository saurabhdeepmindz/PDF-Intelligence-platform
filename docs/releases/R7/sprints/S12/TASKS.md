# TASKS - Sprint S12 (Release R7)

Story: US-IDN01-007 Application authentication: server rules (epic IDN; owns API-ACC-17). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the R6 S11 closing run is the baseline; no separate run.
- [x] Task 1: Table, rules and repository (P0)  [ST-IDN01-007-BE-03, BE-04]
  - Files: `schema.prisma` + migration `20261214150000_application_keys`, `application-authentication-rules.ts`, `repositories/application-authentication/*`
  - Completed: rules spec 5 tests; database.int.spec 4 tests.
- [x] Task 2: Service (P0)  [ST-IDN01-007-BE-02]
  - Completed: 7 service tests (token issued, wrong key = wrong secret, secret never in audit or error, revoked, expired, stopped tenant, scope narrowing, bad fields, audit down).
- [x] Task 3: DTO, controller, route and wiring (P0)  [ST-IDN01-007-BE-01]
  - Files: controller (public), DTO, `http-router.ts` (POST), `compose.ts`, `api-failure.ts` (five codes), `TestModeApplicationKeys`, token issuer stand-in, `TEST_MODE_CLIENT_SECRET`
  - Completed: 3 controller tests, 1 router row, 7 contract tests over HTTP (1 skipped: 429).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
