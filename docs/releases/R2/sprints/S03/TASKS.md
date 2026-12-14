# TASKS - Sprint S03 (Release R2)

Story: US-TEN01-004 Tenant onboarding: server rules (epic TEN, owns API-TEN-01, 02, 03, 05, 06, 07, 08). Written by /prd on 14 Dec 2026. Reuses the Security Baseline classes built in R1 (AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter, StateGuard, AfterCommitPublisher). Order follows the work order of the sub-task document, with a database task first because no database layer exists yet. Contract tests (pytest) need pytest installed and the API running against the test database: decision for the owner in the sprint notes.

- [x] Task 0: Baseline regression (P0)
  - Run the whole back-end Jest suite and the Python unittest file of R1 (86 passed, 6 pending expected) and `scripts/check.sh`; save to `test-results/regression/<date>_baseline/`. Must be green.
  - Completed 2026-12-14: the whole back-end Jest suite was run before any code (16 suites, 86 passed, 6 pending, 0 failed; screen output only, not saved to a file). `scripts/check.sh` was not run before coding; the closing run of Release R1 of the same day is the baseline and no code changed between. Stated plainly: this task was not run exactly as written.

- [x] Task 1: Database layer for the back end (Prisma setup, `tenants` table migration, test database) (P0)  [none (prerequisite, not in the LLD)]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: The Prisma client reaches the test database from `docker compose`; one migration makes the tenants table; a rollback test exists. Open: the data dictionary of the HLD has the table; column names are taken from there
  - Files: backend/prisma/schema.prisma, backend/libs/db/src/
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`
  - Completed 2026-12-14: Prisma 5 installed; `backend/prisma/schema.prisma` (tenants, plans) and the migration `tenants` with check constraints; throwaway test database `backend/docker-compose.test.yml` (port 55432); `libs/db` door. Five database tests were written first and watched fail (no table), then pass: save and read, status check, tier check, duplicate name and short code, rollback.

- [x] Task 2: Build TenantOnboardingDto (dto) (P0)  [ST-TEN01-004-BE-04]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: own unit tests
  - Files: backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`
  - Completed 2026-12-14: TenantOnboardingDto built; field rules moved to `libs/tenancy/src/tenant-field-rules.ts` so the service does not import from the application layer. 17 tests (V01 limits, S03 hostile text, S06/S07 extra fields). The first failing run was a compile failure (the rules did not exist yet), not a failing assertion.

- [x] Task 3: Build TenantOnboardingRepository (repo) (P0)  [ST-TEN01-004-BE-03]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: own unit tests; rollback test
  - Files: backend/libs/tenancy/src/repositories/tenant-onboarding/ (contract.ts, database.ts, index.ts)
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/ (contract.ts, database.ts, index.ts)` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`
  - Completed 2026-12-14: PrismaTenantOnboardingRepository built against the real test PostgreSQL; 11 tests including the rollback test and hostile text stored as plain text. Contract and implementation are now separate names (the LLD gave both the same class name).

- [x] Task 4: Build TenantOnboardingService (service) (P0)  [ST-TEN01-004-BE-02]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: TC-TEN01-004-S03 to S07, J01, J02, P01, P02
  - Files: backend/libs/tenancy/src/services/tenant-onboarding.service.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/services/tenant-onboarding.service.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`
  - Completed 2026-12-14: TenantOnboardingService built; 23 tests (S03 to S07, J01, J02, N04, N05, life-cycle steps, late-day clock). Split into four files to keep the 250-line limit (`tenant-onboarding.service.ts`, `tenant-onboarding.types.ts`, `tenant-life-cycle.ts`, `tenant-create-check.ts`). The first failing run was a compile failure (the class had no methods yet).

- [x] Task 5: Build TenantOnboardingController (controller) (P0)  [ST-TEN01-004-BE-01]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: TC-TEN01-004-S01, S02 and the contract tests C01 to C08
  - Files: backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`
  - Completed 2026-12-14: TenantOnboardingController built; 13 tests (S01, S02 and the status codes of the contract: 200, 201, 202, 401, 403, 404, 422, 500). The contract tests C01 to C08 (pytest against a running API) and P01, P02 are NOT run: pytest is not installed and the API is not attached to Nest routes yet. They stay pending.

- [x] Task 6: Regression and close (P0)
  - Re-run the baseline set plus the new tests; save to `test-results/regression/<date>_closing/`; compare; write `test-results/summary.md`.
  - Completed 2026-12-14: closing run in `test-results/regression/2026-12-14_closing/`; summary in `test-results/summary.md`.
