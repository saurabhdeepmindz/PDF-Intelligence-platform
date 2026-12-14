# TASKS - Sprint S06 (Release R3)

Story: US-TEN01-006 Tenant-level configuration: server rules (epic TEN; owns API-TEN-09, API-TEN-10, API-TEN-18, API-TEN-04). Written by /prd on 14 Dec 2026, after the code of the first two tasks was already started: stated plainly, the PRD and this list were written close to the build and not before it.

- [x] Task 0: Baseline regression (P0)
  - Expect 206 Jest passed, 21 contract/script tests passed, 1 skipped.
  - Completed 2026-12-14: the R3 S05 closing run is the baseline; no code changed between. No separate baseline run (same slip as S05, stated).

- [x] Task 1: Table, repository and field rules (P0)  [ST-TEN01-006-BE-03, ST-TEN01-006-BE-04]
  - Tests first: `tenant-settings-rules.spec.ts` (S03 hostile and wrong values, ranges, unknown fields); `database.int.spec.ts` (row made and read back, replaced on second save, hostile text kept as text, one transaction with the tenant row, unknown tenant refused)
  - Files: `backend/prisma/schema.prisma` + migration `20261214120000_tenant_settings`; `libs/tenancy/src/tenant-settings-rules.ts`; `libs/tenancy/src/repositories/tenant-level-configuration/{contract,database,index}.ts`
  - Completed 2026-12-14: 6 rules tests and 5 database tests pass; `prisma migrate diff` shows no drift.

- [x] Task 2: Settings rules and merge (P0)  [ST-TEN01-006-BE-02]
  - Tests first: `tenant-settings.merge.spec.ts` (FR-154.2 default shown as default; FR-154.4 old and new value; reset; no-change); `tenant-level-configuration.service.spec.ts` (S01 to S05, J01)
  - Files: `libs/tenancy/src/services/{tenant-level-configuration.service,tenant-settings.merge}.ts`; `ExportPort` added to the types
  - Security: tenant of own-tenant calls from the session; audit entry written inside the transaction (no change without a record); refusals audited with field names only; same key twice has one effect
  - Completed 2026-12-14: 5 merge tests, 19 service tests. The in-memory test stores were made to share one transaction so a refused change leaves no settings row; the in-memory tenant store also now refuses a duplicate name on rename (it did not, only the database did).

- [x] Task 3: DTO, controller, routes and wiring (P0)  [ST-TEN01-006-BE-01, ST-TEN01-006-BE-04]
  - Tests first: `tenant-level-configuration.controller.spec.ts` (status codes, standard error body, right checked first); router spec rows for the four routes; contract tests `tests/contract/test_tenant_settings_api.py` (TC-TEN01-006-C09, C10, S03, S05, C18, C04, S01/S02)
  - Files: `controllers/tenancy/{tenant-level-configuration.controller,api-failure}.ts`; `dtos/tenancy/tenant-level-configuration.dto.ts`; `http/http-router.ts`; `bootstrap/compose.ts`; test-mode rights (`tenant:update`, `tenant:settings`, `tenant:export`) and an in-memory export queue
  - Completed 2026-12-14: 8 controller tests, 4 router rows, 8 contract tests (7 passed over HTTP with the database, 1 skipped: 429 not wired). The shared error answer moved out of the onboarding controller (no change in behaviour; its 13 tests still pass). The contract tests were written after the code, not watched failing (stated).

- [x] Task 4: Regression and close (P0)
  - Re-run the baseline set plus the new tests; save to `test-results/regression/<date>_closing/`; write `test-results/summary.md`; update LLD section 13, the test-results index and the RTM.
  - Completed 2026-12-14: see `test-results/summary.md`.
