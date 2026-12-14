# TASKS - Sprint S10 (Release R5)

Story: US-TEN01-010 Data residency: server rules (epic TEN; owns API-TEN-11). The PRD and this list were written after the code (same slip as earlier sprints).

- [x] Task 0: Baseline regression (P0) - the R5 S09 closing run is the baseline; no separate run.
- [x] Task 1: Region rules and service (P0)  [ST-TEN01-010-BE-02, BE-04]
  - Tests first: `data-residency.service.spec.ts` (pin while onboarding, on-premise, same region no-op, unavailable region refused, tenant in use keeps region, deleting refused, platform-only, hostile input, audit down, one key one effect)
  - Files: `region-rules.ts`, `services/data-residency.service.ts`
  - Completed: 10 tests.
- [x] Task 2: DTO, controller, route and wiring (P0)  [ST-TEN01-010-BE-01, BE-04]
  - Files: controller, DTO, `http-router.ts` (PUT), `compose.ts`, `api-failure.ts` (REGION_MOVE_NOT_ALLOWED), right `tenant:region`
  - Completed: 3 controller tests, 1 router row, 6 contract tests over HTTP (1 skipped: 429).
- [x] Task 3: Regression and close (P0) - see `test-results/summary.md`.
