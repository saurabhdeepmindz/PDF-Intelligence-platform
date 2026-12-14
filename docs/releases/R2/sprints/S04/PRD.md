# PRD - Sprint S04 (Release R2)

**Written 14 Dec 2026. Draft; dates are filled at sprint planning.**

## 1. Overview
Makes the tenant onboarding of Sprint S03 reachable over HTTP and testable end to end: an HTTP adapter, the start-up wiring, a sign-in stand-in for the test environment only, and the contract tests (pytest) that call the running API.

## 2. Goals
Story US-TEN01-004 (continued): contract tests TC-TEN01-004-C01 to C08 and P01, P02 run against the real API and the real test database. Criteria: AC-TEN-01, AC-TEN-02, AC-SEC-PADM-04-01 and 02 (checked again over HTTP).

## 3. Decisions taken by the owner (14 Dec 2026)
Install pytest; build the sign-in stand-in and the wiring; no redeploy. The stand-in is allowed only in the test environment.

## 4. Architecture
`main.ts` reads settings through `config/` and `StartupConfigCheck`, `bootstrap/compose.ts` builds the parts, `http/http-router.ts` turns requests into `ApiCall`s for the existing controller. The stand-in (`test-mode/`) refuses to be made unless `APP_ENV=test`; the API refuses to start in any other environment (`PLATFORM_API_NOT_WIRED`) until sign-in and the audit table exist.

## 5. Out of scope
Sign-in (module IDN), the audit table and Redis stores (in-memory stores are used in test mode), rate limiting (429), the removal job, Nest routes (blocked by the Nest 12 decision, DEF-PLT-005), any deployment.

## 6. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S03 | US-PLT00-001 to 006, US-TEN01-004 | 155 passed, 6 pending | `cd backend && npx jest` (with `TEST_DATABASE_URL` for the database tests) |
