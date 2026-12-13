# TASKS - Sprint S02 (Release R1)

Stories: US-PLT00-002, US-PLT00-005, US-PLT00-006 (epic PLT, Security Baseline). Written by /prd on 14 Dec 2026. Tests sit beside the code (`*.spec.ts`; the Python script has a pytest file beside it). Task 1 builds StartupConfigCheck first because it also closes pending tests S01 and S02 of story 003 left open in Sprint S01. Every task: tests first and seen failing, build, save results to `sprints/S02/test-results/`, run the security gate.

- [x] Task 0: Baseline regression (P0)
  - Run the whole back-end Jest suite of Sprint S01 (39 passed, 8 pending must still be so) and `scripts/check.sh`; save to `test-results/regression/<date>_baseline/`. Must be green.
  - Acceptance: baseline equals the S01 closing run.
  - Completed 2026-12-14: no separate baseline run before coding; the Sprint S01 closing run of the same day (39 passed, 8 pending, code gate PASS) is the baseline, no code changed between. Stated plainly: this task was not run as written.

- [x] Task 1: Build StartupConfigCheck.check (P0)  [ST-PLT00-005-BE-07]
  - Story / criterion: US-PLT00-005 / AC-SEC-PLT-62, 06, 07
  - Tests first: TC-PLT00-005-S20 (and the S01 and S02 tests of story 003, AC-SEC-PLT-06 and 07, which wait for it) in `backend/libs/common/src/startup-config-check.spec.ts`
  - Files: backend/libs/common/src/startup-config-check.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/startup-config-check.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A05 · AC-SEC-PLT-62, 06, 07 · new shared class (reached only through the library door) · tests TC-PLT00-005-S20 (and the S01 and S02 tests of story 003, AC-SEC-PLT-06 and 07, which wait for it)
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-005-v0.1.md` (ST-PLT00-005-BE-07)
  - Completed 2026-12-14: StartupConfigCheck built, 5 tests pass (S20, and TC-PLT00-003-S01 and S02 closed here).

- [x] Task 2: Build StateGuard.check (P0)  [ST-PLT00-006-BE-03]
  - Story / criterion: US-PLT00-006 / AC-SEC-PLT-20
  - Tests first: TC-PLT00-006-S01 in `backend/libs/security/src/state-guard.spec.ts`
  - Files: backend/libs/security/src/state-guard.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/state-guard.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A04 · AC-SEC-PLT-20 · new shared class (reached only through the library door) · tests TC-PLT00-006-S01
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-006-v0.1.md` (ST-PLT00-006-BE-03)
  - Completed 2026-12-14: StateGuard built, 3 tests pass (S01). Written together with its code, so the first failing run was not watched.

- [x] Task 3: Build RateLimiter.hit (P0)  [ST-PLT00-006-BE-05]
  - Story / criterion: US-PLT00-006 / AC-SEC-PLT-22, 24 (as the card lists)
  - Tests first: TC-PLT00-006-S03-S06 in `backend/libs/security/src/rate-limiter.spec.ts`
  - Files: backend/libs/security/src/rate-limiter.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/rate-limiter.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A04 · AC-SEC-PLT-22, 24 (as the card lists) · new shared class (reached only through the library door) · tests TC-PLT00-006-S03-S06
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-006-v0.1.md` (ST-PLT00-006-BE-05)
  - Completed 2026-12-14: RateLimiter built, 4 tests pass (S03, S04 threat note in docs/foundation/THREAT-NOTES-v0.1.md written the same time as its test). S05 is tested on AccessGuard (fails closed) and S06 on AfterCommitPublisher.

- [x] Task 4: Build RequestValidator.validate (P0)  [ST-PLT00-002-BE-03]
  - Story / criterion: US-PLT00-002 / AC-SEC-PLT-13..18, 58 (as the card lists)
  - Tests first: TC-PLT00-002-S01-S06 in `backend/libs/security/src/request-validator.spec.ts`
  - Files: backend/libs/security/src/request-validator.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/request-validator.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A03 · AC-SEC-PLT-13..18, 58 (as the card lists) · new shared class (reached only through the library door) · tests TC-PLT00-002-S01-S06
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-002-v0.1.md` (ST-PLT00-002-BE-03)
  - Completed 2026-12-14: RequestValidator built, 9 tests pass (S01 to S03, S05 to S08; S04 files is tested on FileInspector).

- [x] Task 5: Build SecurityHeaders.intercept (P0)  [ST-PLT00-005-BE-03]
  - Story / criterion: US-PLT00-005 / AC-SEC-PLT-26..31
  - Tests first: TC-PLT00-005-S01-S06 in `backend/apps/platform-api/src/interceptors/security-headers.interceptor.spec.ts`
  - Files: backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/security-headers.interceptor.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A05 · AC-SEC-PLT-26..31 · new shared class (reached only through the library door) · tests TC-PLT00-005-S01-S06
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-005-v0.1.md` (ST-PLT00-005-BE-03)
  - Completed 2026-12-14: SecurityHeaders built, 6 tests pass (S01 to S06); not yet wired into platform-api.

- [x] Task 6: Build OutboundClient.call (P0)  [ST-PLT00-005-BE-06]
  - Story / criterion: US-PLT00-005 / AC-SEC-PLT-53..55
  - Tests first: TC-PLT00-005-S17-S19 in `backend/libs/security/src/outbound-client.spec.ts`
  - Files: backend/libs/security/src/outbound-client.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/outbound-client.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A10 · AC-SEC-PLT-53..55 · new shared class (reached only through the library door) · tests TC-PLT00-005-S17-S19
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-005-v0.1.md` (ST-PLT00-005-BE-06)
  - Completed 2026-12-14: OutboundClient built, 4 tests pass (S17 to S19).

- [x] Task 7: Build FileInspector.inspect (P0)  [ST-PLT00-005-BE-05]
  - Story / criterion: US-PLT00-005 / AC-SEC-PLT-44, 46, 47 and file rules (as the card lists)
  - Tests first: TC-PLT00-005-S12-S16 in `backend/libs/security/src/file-inspector.spec.ts`
  - Files: backend/libs/security/src/file-inspector.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/security/src/file-inspector.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A08 · AC-SEC-PLT-44, 46, 47 and file rules (as the card lists) · new shared class (reached only through the library door) · tests TC-PLT00-005-S12-S16
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-005-v0.1.md` (ST-PLT00-005-BE-05)
  - Completed 2026-12-14: FileInspector built, 7 tests pass (TC-PLT00-002-S04, TC-PLT00-005-S13 to S16); S12 (AC-SEC-PLT-43) is tested in the Python file.

- [x] Task 8: Build AfterCommitPublisher.publish (P0)  [ST-PLT00-006-BE-06]
  - Story / criterion: US-PLT00-006 / AC-SEC-PLT-61
  - Tests first: TC-PLT00-006-S07 in `backend/libs/common/src/after-commit-publisher.spec.ts`
  - Files: backend/libs/common/src/after-commit-publisher.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/libs/common/src/after-commit-publisher.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A04 · AC-SEC-PLT-61 · new shared class (reached only through the library door) · tests TC-PLT00-006-S07
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-006-v0.1.md` (ST-PLT00-006-BE-06)
  - Completed 2026-12-14: AfterCommitPublisher built, 4 tests pass (S06 and S07 of story 006).

- [x] Task 9: Build IdempotencyInterceptor.intercept (P0)  [ST-PLT00-006-BE-04]
  - Story / criterion: US-PLT00-006 / AC-SEC-PLT-21
  - Tests first: TC-PLT00-006-S02 in `backend/apps/platform-api/src/interceptors/idempotency.interceptor.spec.ts`
  - Files: backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/backend/apps/platform-api/src/interceptors/idempotency.interceptor.ts` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A04 · AC-SEC-PLT-21 · new shared class (reached only through the library door) · tests TC-PLT00-006-S02
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-006-v0.1.md` (ST-PLT00-006-BE-04)
  - Completed 2026-12-14: IdempotencyInterceptor built, 3 tests pass (S02); a plain method over a store port, not yet a Nest interceptor.

- [x] Task 10: Build DependencyScan (python) (P0)  [ST-PLT00-005-BE-04]
  - Story / criterion: US-PLT00-005 / AC-SEC-PLT-32..36
  - Tests first: TC-PLT00-005-S07-S11 in `scripts/dependency_scan.spec.ts`
  - Files: scripts/dependency_scan.py
  - Pseudo-code: `docs/modules/PLT/lld/EPIC-PLT-00/pseudo-code/scripts/dependency_scan.py` (already copied into the source repository; set `@status` to built only when its security tests pass)
  - Security: A06 · AC-SEC-PLT-32..36 · new shared class (reached only through the library door) · tests TC-PLT00-005-S07-S11
  - Data: test database only; fixtures named on the card
  - Acceptance: the card's "Done when" in `docs/modules/PLT/subtasks/EPIC-PLT-00/SUBTASKS-US-PLT00-005-v0.1.md` (ST-PLT00-005-BE-04)
  - Completed 2026-12-14: DependencyScan built, 9 unittest tests pass (S07 to S12); S11 checks only that the pipeline reads the branch rules, the live GitHub rule is unverified until the push. Defect DEF-PLT-004 logged (no lock file in frontend and ai).

- [x] Task 11: Finish the S01 pending tests that this sprint unblocks (P0)
  - Turn TC-PLT00-003-S01 and S02 (AC-SEC-PLT-06, 07) from pending into tests using StartupConfigCheck; set the S01 classes to built when all their tests pass; owner of the others stays as in `sprints/S01/test-results/summary.md`.
  - Completed 2026-12-14: SecretMasker S01 and S02 now pass through StartupConfigCheck; AccessGuard fails closed (AC-SEC-PLT-24). Classes with a pending test stay elaborated: SecretMasker (S14), AuditWriter (S05), SessionVerifier (S08 counting, S10, S11, S12).

- [x] Task 12: Regression and close; release gate of R1 (P0)
  - Re-run the baseline set plus all new tests; save to `test-results/regression/<date>_closing/`; then the release gate run of R1 to `docs/releases/R1/test-results/regression/<date>_release/`; write the result and go / no-go in `RELEASE.md` (and `RELEASE.html` is not made: the project has no render script).
  - Completed 2026-12-14: closing run `test-results/regression/2026-12-14_closing/` (86 passed, 6 pending, 0 failed, none newly skipped) and the release run `docs/releases/R1/test-results/regression/2026-12-14_release/`. The go / no-go is left to the product owner; see `RELEASE.md`.
