# TASKS - Sprint S08 (Release R4)

Story: US-TEN01-008 Isolation tiers: server rules (epic TEN; owns API-TEN-12). The PRD and this list were written after the code, not before (same slip as S06 and S07).

- [x] Task 0: Baseline regression (P0)
  - Completed 2026-12-14: the R4 S07 closing run (285 Jest, 34 pytest, `check.sh` PASS) is the baseline; no separate run.

- [x] Task 1: Tier rules and service (P0)  [ST-TEN01-008-BE-02, ST-TEN01-008-BE-04]
  - Tests first: `isolation-tiers.service.spec.ts` (change while onboarding, same tier no-op, unavailable tier refused, tenant in use keeps its tier, deleting refused, platform-only, hostile input, audit down, one key one effect)
  - Files: `libs/tenancy/src/isolation-tier-rules.ts`, `services/isolation-tiers.service.ts`
  - Completed 2026-12-14: 9 tests.

- [x] Task 2: DTO, controller, route and wiring (P0)  [ST-TEN01-008-BE-01, ST-TEN01-008-BE-04]
  - Tests first: `isolation-tiers.controller.spec.ts`; router row; `tests/contract/test_isolation_tier_api.py`
  - Files: controller, DTO, `http/http-router.ts` (PUT route), `bootstrap/compose.ts`, `http/api-failure.ts` (TIER_MOVE_NOT_ALLOWED), test-mode right `tenant:isolation`
  - Completed 2026-12-14: 3 controller tests, 1 router row, 5 contract tests over HTTP (1 skipped: 429). Contract tests written after the code (stated).

- [x] Task 3: Repair of an old test I found flaky (P1)
  - `PrismaTenantOnboardingRepository` paging test compared the number of rows it saw with the number of all tenants in the shared test database; other test files add tenants at the same time, so it failed once in a while. It now checks that the five tenants it made are all seen once. The cause was the test, not the repository.

- [x] Task 4: Regression and close (P0)
  - Completed 2026-12-14: see `test-results/summary.md`.
