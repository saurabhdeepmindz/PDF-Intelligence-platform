# TASKS - Sprint S16 (Release R9)

Story: US-IDN01-008 User identity federation: server rules (epic IDN; owns API-ACC-15, API-ACC-16, API-ACC-18). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline - the previous closing run is the baseline; no separate run.
- [x] Task 1: Table, rules and repository (P0)  [ST-IDN01-008-BE-03]: `schema.prisma` + migration `20261214180000_security_settings`, `security-settings-rules.ts`, `repositories/security-settings/*`, in-memory fake. Completed: rules spec 5 tests; database.int.spec 2 tests.
- [x] Task 2: Services (P0)  [ST-IDN01-008-BE-02]: `SecuritySettingsService`, `CurrentUserService`, `IdentityTokenService`. Completed: 5 + 2 + 18 tests (token: accepted, ten refusal reasons, clock slack, failing key lookup, non-RSA key).
- [x] Task 3: DTO, controller, routes and wiring (P0)  [ST-IDN01-008-BE-01, BE-04]: 1 controller test, 3 router rows, test right `session:read`, contract tests over HTTP `test_security_settings_api.py` (6 passed, 1 skipped: 429).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
