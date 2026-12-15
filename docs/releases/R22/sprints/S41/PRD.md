# PRD - Sprint S41 (Release R22)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Plans and entitlements, server rules (FR-183): plans switch features on or off for a tenant, carry default limits, and change at once or from the next period. First sprint of Release R22 and of module USG.

## 2. Goals (acceptance criteria)
AC-USG-05 (a feature not in the plan is refused with the plan needed), with the security criteria AC-SEC-PADM-15-01 to 04.

## 3. User story
As a platform administrator, I want plans that switch features and limits on or off for a tenant, so that each tenant gets what it pays for.

## 4. Architecture
LLD section 13.1 of USG. Migration `20261214350000_plan_entitlements` (columns on `plans`). New library `libs/plans-usage` (alias `@pdf/plans-usage`): `plan-rules.ts`, `PlansEntitlementsService` (`listPlans`, `createPlan`, `changePlan`, `requireFeature`, `limitsOf`), `repositories/plans-entitlements/*`, in-memory fake. In the app: controller, DTO, three routes, rights plans:read and plans:write; `FEATURE_NOT_IN_PLAN` error with the plan needed in the message.

## 5. Out of scope
Console screens, moving a tenant to another plan, calls of `requireFeature` from other modules, billing.

## 6. Dependencies
Tenants and plans table (R1), audit (R1).

## 7. Tests carried forward
911 Jest passed; 445 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Feature list, limit names, 50 plans, next period = first of next month are suggestions (blue).\n- Retired plans keep serving the tenants on them.
