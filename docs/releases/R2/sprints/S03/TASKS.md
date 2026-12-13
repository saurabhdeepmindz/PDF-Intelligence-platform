# TASKS - Sprint S03 (Release R2)

Story: US-TEN01-004 Tenant onboarding: server rules (epic TEN, owns API-TEN-01, 02, 03, 05, 06, 07, 08). Written by /prd on 14 Dec 2026. Reuses the Security Baseline classes built in R1 (AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter, StateGuard, AfterCommitPublisher). Order follows the work order of the sub-task document, with a database task first because no database layer exists yet. Contract tests (pytest) need pytest installed and the API running against the test database: decision for the owner in the sprint notes.

- [ ] Task 0: Baseline regression (P0)
  - Run the whole back-end Jest suite and the Python unittest file of R1 (86 passed, 6 pending expected) and `scripts/check.sh`; save to `test-results/regression/<date>_baseline/`. Must be green.

- [ ] Task 1: Database layer for the back end (Prisma setup, `tenants` table migration, test database) (P0)  [none (prerequisite, not in the LLD)]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: The Prisma client reaches the test database from `docker compose`; one migration makes the tenants table; a rollback test exists. Open: the data dictionary of the HLD has the table; column names are taken from there
  - Files: backend/prisma/schema.prisma, backend/libs/db/src/
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`

- [ ] Task 2: Build TenantOnboardingDto (dto) (P0)  [ST-TEN01-004-BE-04]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: own unit tests
  - Files: backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`

- [ ] Task 3: Build TenantOnboardingRepository (repo) (P0)  [ST-TEN01-004-BE-03]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: own unit tests; rollback test
  - Files: backend/libs/tenancy/src/repositories/tenant-onboarding/ (contract.ts, database.ts, index.ts)
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/repositories/tenant-onboarding/ (contract.ts, database.ts, index.ts)` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`

- [ ] Task 4: Build TenantOnboardingService (service) (P0)  [ST-TEN01-004-BE-02]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: TC-TEN01-004-S03 to S07, J01, J02, P01, P02
  - Files: backend/libs/tenancy/src/services/tenant-onboarding.service.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/libs/tenancy/src/services/tenant-onboarding.service.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`

- [ ] Task 5: Build TenantOnboardingController (controller) (P0)  [ST-TEN01-004-BE-01]
  - Story / criterion: US-TEN01-004 / AC-TEN-01, AC-TEN-02 and the AC-SEC-PADM-04 criteria
  - Tests first: TC-TEN01-004-S01, S02 and the contract tests C01 to C08
  - Files: backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/pseudo-code/backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts` (copied on 14 Dec 2026)
  - Security: A01 to A10 as the card lists; reuse AccessGuard, RequestValidator, AuditWriter, IdempotencyInterceptor, TenantScopeFilter from the Security Baseline epic; no private copy
  - Acceptance: the card's "Done when" in `docs/modules/TEN/subtasks/EPIC-TEN-01/SUBTASKS-US-TEN01-004-v0.1.md`

- [ ] Task 6: Regression and close (P0)
  - Re-run the baseline set plus the new tests; save to `test-results/regression/<date>_closing/`; compare; write `test-results/summary.md`.
