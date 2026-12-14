# PRD - Sprint S08 (Release R4)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Isolation tiers, server side (FR-156.1 to FR-156.4): a tenant is on one of three tiers (shared, dedicated database, fully dedicated deployment); the platform describes what each tier changes; a move to another tier is planned and tested.

## 2. Goals (acceptance criteria)
AC-TEN-12 (tier chosen at creation, each tier described) and the security criteria AC-SEC-PADM-06-01, 03, 04, 05. AC-TEN-13 (planned, tested move with no data loss) and AC-TEN-14 (all features behave the same in every tier) are not built here (section 5).

## 3. User story
As a platform administrator, I want the platform to provide isolation tiers (TEN-05), so that the platform will support three isolation tiers for a tenant.

## 4. Architecture
LLD section 6.8. No new table: the tier is the `isolation_tier` column of `tenants` (S03), already chosen at creation (API-TEN-01). New: `isolation-tier-rules.ts` (the three tiers, a plain description of each, field rules), `IsolationTiersService`, `IsolationTiersController`, `IsolationTiersDto`, one route in the thin HTTP adapter. The separate `IsolationTiersRepository` of the LLD is not built: it would only repeat the tenant repository.

Contract: API-TEN-12 `PUT /tenants/{tenant_id}/isolation-tier`, body `{ "isolation_tier": "shared" | "dedicated_db" | "dedicated_deployment" }`, answer 200 with the tenant plus `isolation_tier_description`.

Design choices (the contract names no body fields; all in section 9):
- Platform administrator only, right `tenant:isolation`.
- Only a tier this installation offers is accepted (test mode offers shared and dedicated_db; the third is refused with the field named).
- A tenant in the `onboarding` state can change tier at once. A tenant in any other open state (active, suspended) is refused with 422 `TIER_MOVE_NOT_ALLOWED`: it may hold data, and the planned, tested move that keeps all data does not exist yet. A tenant being deleted or removed is refused.
- The same tier again is a no-op (no audit entry). Every change is audited with the old and new tier.

## 5. Out of scope
The planned move itself (AC-TEN-13: copy, verify, cut over, roll back), creating the dedicated database or deployment (infrastructure work: HLD section 14), proof that every feature behaves the same in every tier (AC-TEN-14, needs the features), the console screen (US-TEN01-003).

## 6. Dependencies
Tenant onboarding (R2), data isolation (R3 S05), Security Baseline (R1).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S07 | US-PLT00-001 to 006, US-TEN01-004 to 007 | 285 Jest passed, 6 pending; 34 pytest passed, 3 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The wording of the three tier descriptions is ours.
- Refusing a tier change once a tenant has left `onboarding` is a safe stop, not a final rule; the owner decides how the planned move should work and who approves it.
- HLD C-15 assumes KCHSL starts on the shared tier.
