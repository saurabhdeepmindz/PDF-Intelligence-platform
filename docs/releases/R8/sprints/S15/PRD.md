# PRD - Sprint S15 (Release R8)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Map host roles, server side (FR-163): an administrator says how each role of the consuming application (a host role) maps to one or more platform roles. Fourth story of epic IDN-01; owns API-ACC-13 and API-ACC-14.

## 2. Goals (acceptance criteria)
AC-IDN-13 (a changed mapping applies at the next sign-in of each user; an unmapped host role gives no rights and is recorded), AC-IDN-14 (the map is kept apart for each tenant), AC-SEC-IDN-01, 02, 04.

## 3. User story
As a platform administrator, I want the platform to let an administrator map each role of the consuming application to platform roles (SEC-05).

## 4. Architecture
LLD section 6.11. New table `host_role_mappings` (tenant, host role, platform role; migration `20261214170000_host_role_mappings`). New in `libs/identity`: `host-role-map-rules.ts`, `HostRoleMapRepository` (contract, Prisma, in-memory), `HostRoleMapService`; in the app: controller, DTO, two routes.

Contract: API-ACC-13 `GET /api/v1/access/host-role-map` (right `access:read`), API-ACC-14 `PUT` (right `access:manage`, optional `Idempotency-Key`). Body `{entries: [{host_role, role_ids}]}`; answer 200 `{data: {entries: [...]}}`.

Design choices (section 9):
- A PUT replaces the whole map in one transaction (all rows or none). An empty list clears it.
- Nobody maps a role carrying rights they do not hold; platform-scope roles and other tenants' roles cannot be mapped.
- A host role differing only in letter case counts as the same (refused as a repeat; the database also refuses it).
- Limits: 50 entries, 5 roles per entry, host role 1 to 80 characters of letters, digits, space and `_ . : / @ -`.
- The service also has `resolve(tenant, user, hostRoles)` for the sign-in story: the roles for the host roles a person arrives with, read from the map as it stands at that moment; unmapped host roles give nothing and are audited (`host_role.unmapped`). It has no route.
- The defined minimum for an unmapped host role is "no rights" (suggestion; nothing configurable).
- Deleting a custom role removes its mappings (database cascade).

## 5. Out of scope
Using `resolve` at sign-in (federation story US-IDN01-008), 429, console screens.

## 6. Dependencies
Role-based access control (S13: roles, held rights), held-rights helper (S14).

## 7. Tests carried forward
396 Jest passed, 6 pending; 147 pytest passed, 11 skipped.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- "Defined minimum" = no rights; the limits and the allowed characters of a host role are suggestions.
- The table `host_role_mappings` is named `role_mappings` in the HLD data dictionary; the columns are ours.
- Which host roles KCHSL's applications send is not known (CQ-01, first sign-in method).
