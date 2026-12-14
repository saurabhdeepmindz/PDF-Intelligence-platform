# TASKS - Sprint S04 (Release R2)

Story: US-TEN01-004 (continued). Written 14 Dec 2026 after the owner's decision to install pytest and build the stand-in and wiring.

- [x] Task 1: Install pytest and write `requirements-dev.txt` and `pytest.ini` (P0)
  - Completed 2026-12-14: pytest 9.2.0 and requests installed; `python -m pytest` runs the 9 Python tests of `scripts/` and the contract tests; committed as `84fe18b`.

- [x] Task 2: Test-mode sign-in stand-in (P0)  [ST-TEN01-004-BE-01]
  - Tests first: `test-session-verifier.spec.ts` (9 tests): refuses any environment but `test`, refuses short or equal tokens, knows the two roles, refuses bad credentials, gives the tenant administrator read only.
  - Files: backend/apps/platform-api/src/test-mode/test-session-verifier.ts, in-memory-stores.ts
  - Completed 2026-12-14: tokens come from settings, are compared in constant time, and the user ids are fixed UUIDs (the first run failed in the database because the ids were not UUIDs).

- [x] Task 3: HTTP adapter (P0)  [ST-TEN01-004-BE-01]
  - Tests first: `http-router.spec.ts` (15 tests): the 7 routes, handed-over values, bad JSON 422, body over 64 KB 413, unknown address 404, security headers, 500 without detail, documentation paths hidden in production.
  - Files: backend/apps/platform-api/src/http/http-router.ts
  - Completed 2026-12-14: Node `http` module. The Express and Fastify adapters of Nest 10 were tried and taken out: high and critical advisories (DEF-PLT-005).

- [x] Task 4: Start-up wiring (P0)  [ST-TEN01-004-BE-01]
  - Tests first: `compose.spec.ts` (4 tests; the whole stack over HTTP against the test database): refuses to start outside test, 401 / 403 / 201.
  - Files: backend/apps/platform-api/src/bootstrap/compose.ts, main.ts, backend/config/environment.ts; npm script `start:test`
  - Completed 2026-12-14: settings checked by `StartupConfigCheck` (bad setting named, never its value).

- [x] Task 5: Contract tests C01 to C08, P01, P02 (P0)  [ST-TEN01-004-BE-01]
  - Files: tests/contract/conftest.py, tests/contract/test_tenants_api.py
  - Completed 2026-12-14: 11 tests pass against the API that the fixture starts itself (fresh test tokens each run; migration applied first; the process tree is stopped at the end). One test is skipped on purpose: RATE_LIMITED (429) is not built. Written after the code, so the first failing run was not watched. P02 cannot read the audit entry through the API (audit table not built).

- [x] Task 6: Regression and close (P0)
  - Completed 2026-12-14: `test-results/regression/2026-12-14_closing/`; summary in `test-results/summary.md`.
