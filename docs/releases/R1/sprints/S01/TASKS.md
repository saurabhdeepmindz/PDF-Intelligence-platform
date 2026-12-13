# TASKS - Sprint S01 (Release R1)

Stories: US-PLT00-001, US-PLT00-003, US-PLT00-004 (epic PLT, Security Baseline). Written by /prd on 13 Dec 2026. Order follows the dependencies on the cards: AccessGuard first, then AuditWriter (uses it), then the rest. Test files are written under `backend/tests/api/security/` (location assumed; confirm at the first `/dev` run). Every task: write the test first, see it fail, build, save results to `sprints/S01/test-results/`, run the security gate of `/dev`.

- [x] Task 0: Baseline regression (P0)
  - There are no earlier sprints; run `bash scripts/check.sh` and `bash scripts/docs-check.sh` and save the output to `test-results/regression/<date>_baseline/`. Must be green.
  - Acceptance: both gates pass before any new code.
  - Completed 2026-12-14: no earlier tests exist; `scripts/check.sh` PASS; `docs-check.sh` PASS except RTM (stories now in a sprint have no saved result yet). Also set up the back-end toolchain (TypeScript, Jest, ts-jest, Nest common). Results `test-results/regression/2026-12-14_baseline/`.

- [x] Task 1: Build AccessGuard.canActivate (P0)  [ST-PLT00-001-BE-03]
  - Story / criterion: US-PLT00-001 / AC-SEC-PLT-01..05
  - Tests first: TC-PLT00-001-S01-S05 in `backend/tests/api/security/access.guard.spec.ts`
  - Files: backend/apps/platform-api/src/guards/access.guard.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/guards/access.guard.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A01 · AC-SEC-PLT-01..05 · new shared class (reached only through the library door) · tests TC-PLT00-001-S01-S05
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-001-v0.1.md` (ST-PLT00-001-BE-03); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: AccessGuard built, 7 tests pass (S01 to S05 plus session-check refusal), `@status built`. A platform administrator crossing tenants is an open point (LLD section 13).

- [~] Task 2: Build AuditWriter.write (P0)  [ST-PLT00-004-BE-03]
  - Story / criterion: US-PLT00-004 / AC-SEC-PLT-48..52
  - Tests first: TC-PLT00-004-S01-S05 in `backend/tests/api/security/audit-writer.service.spec.ts`
  - Files: backend/libs/audit-analytics/src/services/audit-writer.service.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/audit-analytics/src/services/audit-writer.service.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A09 · AC-SEC-PLT-48..52 · new shared class (reached only through the library door) · tests TC-PLT00-004-S01-S05
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-004-v0.1.md` (ST-PLT00-004-BE-03); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: AuditWriter elaborated, 6 tests pass (S01 to S04), `@status elaborated`, NOT built: S05 (the written incident plan, AC-SEC-PLT-52) is a document with no code; owner to be named by the product owner.

- [x] Task 3: Build TenantScopeFilter.apply (P0)  [ST-PLT00-001-BE-04]
  - Story / criterion: US-PLT00-001 / AC-SEC-PLT-56
  - Tests first: TC-PLT00-001-S06 in `backend/tests/api/security/tenant-scope.filter.spec.ts`
  - Files: backend/libs/security/src/tenant-scope.filter.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/tenant-scope.filter.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A01 · AC-SEC-PLT-56 · new shared class (reached only through the library door) · tests TC-PLT00-001-S06
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-001-v0.1.md` (ST-PLT00-001-BE-04); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: TenantScopeFilter built, 3 tests pass (S06), `@status built`.

- [~] Task 4: Build SecretMasker.mask (P0)  [ST-PLT00-003-BE-03]
  - Story / criterion: US-PLT00-003 / AC-SEC-PLT-06..12, 57
  - Tests first: TC-PLT00-003-S01-S07 and S14 in `backend/tests/api/security/secret-masker.spec.ts`
  - Files: backend/libs/security/src/secret-masker.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/secret-masker.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A02 · AC-SEC-PLT-06..12, 57 · new shared class (reached only through the library door) · tests TC-PLT00-003-S01-S07 and S14
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-003-v0.1.md` (ST-PLT00-003-BE-03); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: SecretMasker elaborated, 5 tests pass (S03 to S07), `@status elaborated`, NOT built: S01, S02 (owner US-PLT00-005) and S14 (key service) are pending tests with no code here.

- [x] Task 5: Build SessionEndService.end (P0)  [ST-PLT00-003-BE-06]
  - Story / criterion: US-PLT00-003 / AC-SEC-PLT-60
  - Tests first: TC-PLT00-003-S16 in `backend/tests/api/security/session-end.service.spec.ts`
  - Files: backend/libs/identity/src/services/session-end.service.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-end.service.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A07 · AC-SEC-PLT-60 · new shared class (reached only through the library door) · tests TC-PLT00-003-S16
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-003-v0.1.md` (ST-PLT00-003-BE-06); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: SessionEndService built, 11 tests pass (S16: 7 reasons, all-sessions, reuse family, audit-down), `@status built`.

- [x] Task 6: Build RefreshTokenConsumer.consume (P0)  [ST-PLT00-003-BE-05]
  - Story / criterion: US-PLT00-003 / AC-SEC-PLT-59
  - Tests first: TC-PLT00-003-S15 in `backend/tests/api/security/refresh-token-consumer.service.spec.ts`
  - Files: backend/libs/identity/src/services/refresh-token-consumer.service.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/refresh-token-consumer.service.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A07 · AC-SEC-PLT-59 · new shared class (reached only through the library door) · tests TC-PLT00-003-S15
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-003-v0.1.md` (ST-PLT00-003-BE-05); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: RefreshTokenConsumer built, 3 tests pass (S15 including two requests at the same moment), `@status built`.

- [~] Task 7: Build SessionVerifier.verify (P0)  [ST-PLT00-003-BE-04]
  - Story / criterion: US-PLT00-003 / AC-SEC-PLT-37..42
  - Tests first: TC-PLT00-003-S08-S13 in `backend/tests/api/security/session-verifier.service.spec.ts`
  - Files: backend/libs/identity/src/services/session-verifier.service.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/identity/src/services/session-verifier.service.ts` (already copied into the source repository; keep the `@status` and `@lld` tags and change `@status` to built)
  - Security: A07 · AC-SEC-PLT-37..42 · new shared class (reached only through the library door) · tests TC-PLT00-003-S08-S13
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-003-v0.1.md` (ST-PLT00-003-BE-04); results saved to `test-results/jest/` and `test-results/security/`
  - Completed 2026-12-14: SessionVerifier elaborated, 4 tests pass (S08 lock, S09 age and revoked, S13 second proof), `@status elaborated`, NOT built: S08 counting and unlock, S10, S11, S12 are pending tests owned by module IDN and US-PLT00-006.

- [x] Task 8: Regression and close (P0)
  - Re-run the baseline set plus all new tests; save to `test-results/regression/<date>_closing/`; compare with the baseline; write `test-results/summary.md`.
  - Acceptance: nothing newly skipped; every `AC-SEC-PLT` test of the three stories passes.
  - Completed 2026-12-14: closing run `test-results/regression/2026-12-14_closing/` equals the baseline plus the new tests (39 passed, 8 pending, 0 failed, none newly skipped). The sprint is NOT fully closed: 3 classes stay `elaborated` and 8 tests are pending; see `test-results/summary.md`.
