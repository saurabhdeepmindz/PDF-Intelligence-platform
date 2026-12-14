# PRD - Sprint S13 (Release R7)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Role-based access control, server side: list, make, change and delete roles, list and read users, and set the roles of a user, with the rule that nobody gives rights they do not hold. Second story of epic IDN-01; owns API-ACC-01 to API-ACC-07.

## 2. Goals (acceptance criteria)
AC-IDN-07 (a role holder cannot give rights above their own), and the story's criteria for roles, users and the Tenant Admin safeguard; every change audited; sessions of affected users ended.

## 3. User story
As a tenant administrator, I want to manage roles and assign them to users so that each person has only the rights they need.

## 4. Architecture
LLD section 6.7. New tables `users`, `roles`, `user_roles` (migration `20261214160000_users_roles`, which also seeds the six standard roles with fixed ids). New in `libs/identity`: `rbac-rules.ts` (catalogue of 15 `resource:action` rights, standard roles, list checks), `RbacContext`, `RoleBasedAccessControlService`, repository (contract, Prisma, in-memory), `InMemoryUserSessions`; in the app: DTO, controller, seven routes, `TestModeUsers`.

Contract: API-ACC-01..07 under `/api/v1/access/roles` and `/api/v1/access/users`. Rights: `access:read` (GET), `access:manage` (writes). Answers: 201 on create, 204 on delete.

Design choices (all in section 9):
- Own-tenant calls: a tenant administrator (A4). A platform administrator has no own tenant and gets 403 `FORBIDDEN`.
- Nobody gives rights they do not hold: held rights come from the caller's user record roles, else the Tenant Admin rights.
- A platform-scope role is never assignable by a tenant administrator. A tenant keeps at least one active Tenant Admin.
- The six standard roles are fixed (422 `STANDARD_ROLE_FIXED`); custom role names are unique per tenant and may not equal a standard name.
- Roles are held in a join table `user_roles` rather than a JSON list of ids, so the database keeps the links true.
- When rights change, a role is deleted or a user's roles change, the holders' sessions are ended after the change is committed (through `UserSessionsPort`).
- Changes and refusals are audited (refusals with field names only); the change and its audit row are in one transaction.
- Users are not created here (the federation story makes them); in test mode three users per tenant (admin, reviewer, viewer @tenant.test) are seeded on the first users list.

## 5. Out of scope
Creating users, real session ending (a stand-in in test mode), application keys (API-ACC-09 to 12 belong to epic DEV-01), permissions list (US-IDN01-010), console screens, 429.

## 6. Dependencies
Tenant management (R2: tenant status), Security Baseline (audit, idempotency), application authentication (S12).

## 7. Tests carried forward
358 Jest passed, 6 pending; 134 pytest passed, 9 skipped.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The catalogue of 15 rights and the rights of the six standard roles are suggestions pending KCHSL (CQ-03).
- The join table `user_roles`, the extra columns of `users` and `roles`, and the error codes are suggestions.
- Role names A3 and A4 and the two access rights are suggestions.
