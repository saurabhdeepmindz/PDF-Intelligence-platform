# TASKS - Sprint S05 (Release R3)

Story: US-TEN01-005 Data isolation: platform rules (epic TEN, owns no contract). Written by /prd on 14 Dec 2026. The owner decided on 14 Dec 2026: keep Nest 10 and the thin Node adapter in this project; continue.

- [x] Task 0: Baseline regression (P0)
  - Run the whole Jest suite (with the test database), `python -m pytest` and `scripts/check.sh`; expect 183 passed, 11 contract tests passed, 1 skipped.
  - Completed 2026-12-14: no separate baseline run before coding; the Release R2 closing run of the same day (183 Jest passed, 11 contract tests passed, 1 skipped, `check.sh` PASS) is the baseline and no code changed between. Stated plainly: this task was not run as written.

- [x] Task 1: Build DataIsolationPolicy (policy) (P0)  [ST-TEN01-005-BE-02]
  - Tests first: TC-TEN01-005-J01 to J03 (table of cases; no I/O)
  - Files: backend/libs/tenancy/src/policies/data-isolation.policy.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/policies/data-isolation.policy.ts` (copied 14 Dec 2026)
  - Completed 2026-12-14: DataIsolationPolicy built; 12 tests written first and seen failing (compile). One failure came from my code: the cache key helper needs a part after the tenant; fixed in the code.

- [x] Task 2: Build DataIsolationRules (service) (P0)  [ST-TEN01-005-BE-01]
  - Tests first: TC-TEN01-005-J01 to J04
  - Files: backend/libs/tenancy/src/services/data-isolation.rules.ts
  - Pseudo-code: `docs/modules/TEN/lld/EPIC-TEN-01/pseudo-code/backend/libs/tenancy/src/services/data-isolation.rules.ts` (copied 14 Dec 2026)
  - Security: reuse TenantScopeFilter and the audit writer; the audit entry holds ids and counts, never content
  - Completed 2026-12-14: DataIsolationRules built; 8 tests (J01 to J04): own or unnamed request tied to the caller, cross-tenant refused and audited, one foreign record refuses the whole result, audit holds counts and ids only, refusal stands when the audit trail is down.

- [x] Task 3: Use the rules inside tenant read (P0)  [ST-TEN01-005-BE-01]
  - Tests first: service test (a tenant administrator who asks for another tenant gets NOT_FOUND and an audit entry); pytest TC-TEN01-005-P02 over HTTP
  - Completed 2026-12-14: `TenantOnboardingService.getTenant` calls `checkFR153_2` through the new `IsolationPort`; another tenant's row still looks missing (NOT_FOUND) and now leaves an audit entry; pytest TC-TEN01-005-P02 passes over HTTP. The constructor gained a parameter, so the service spec, the controller spec and `compose.ts` were changed.

- [x] Task 4: Regression and close (P0)
  - Re-run the baseline set plus the new tests; save to `test-results/regression/<date>_closing/`; write `test-results/summary.md`; update LLD section 13.
  - Completed 2026-12-14: closing run in `test-results/regression/2026-12-14_closing/`; summary in `test-results/summary.md`.
