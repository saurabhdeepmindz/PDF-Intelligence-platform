# TASKS - Sprint S09 (Release R5)

Story: US-TEN01-009 Bring-your-own keys and models: server rules (epic TEN; owns API-TEN-13). The PRD and this list were written after the code (same slip as S06 to S08).

- [x] Task 0: Baseline regression (P0) - the R4 S08 closing run is the baseline; no separate run.
- [x] Task 1: Table, repository and rules (P0)  [ST-TEN01-009-BE-03]
  - Files: `schema.prisma` + migration `20261214140000_tenant_keys`, `key-rules.ts`, `repositories/bring-your-own-keys-models/*`
  - Completed: `key-rules.spec.ts` 8 tests; `database.int.spec.ts` 4 tests.
- [x] Task 2: Service (P0)  [ST-TEN01-009-BE-02]
  - Files: `bring-your-own-keys-models.service.ts`, `KeyServicePort`, in-memory fakes
  - Completed: 10 service tests (set, never in audit or error, bad key, rotate, withdraw and impact, side by side, audit down undoes the key, tenant admin refused, bad or closed tenant, one key one effect).
- [x] Task 3: DTO, controller, route and wiring (P0)  [ST-TEN01-009-BE-01, BE-04]
  - Files: DTO, controller, `http-router.ts` (PUT), `compose.ts`, `api-failure.ts` (KEY_NOT_FOUND), right `tenant:keys`
  - Completed: 3 controller tests, 1 router row, 6 contract tests over HTTP (1 skipped: 429).
- [x] Task 4: Regression and close (P0) - see `test-results/summary.md`.
