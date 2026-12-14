# PRD - Sprint S07 (Release R4)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Workspaces, server side (FR-155.1 to FR-155.4): a tenant arranges itself as a hierarchy of organisation, department and project. This sprint builds the hierarchy itself (list, create, rename, delete) with tenant separation and an audit entry for every change. What lives *in* a workspace (documents, members, settings, usage) comes with the modules that own those things.

## 2. Goals (acceptance criteria)
AC-TEN-08 (the hierarchy) and the epic security criteria AC-SEC-TEN-01 (permission refused and logged), AC-SEC-TEN-02 (field outside the contract refused, nothing stored), AC-SEC-TEN-04 (audit of every change). AC-SEC-TEN-03 (rate and size limits) is covered for size (64 KB) and waits for rate limiting wiring.

## 3. User story
As a platform administrator, I want the platform to provide sub-tenants / workspaces (TEN-04), so that a tenant can arrange itself as a hierarchy of organisation, department and project.

## 4. Architecture
LLD section 6.7. New table `workspaces` (HLD A.M1: parent_id, name, kind) with the common columns and `tenant_id`; a unique index on name among the children of one parent (letter case ignored); database checks on kind and on "an organisation has no parent, every other level has one". Library `tenancy`: `workspace-rules.ts` (hierarchy and field rules), `SubTenantsWorkspacesService`, repository `sub-tenants-workspaces/` (every call names the tenant, so another tenant's row looks missing). Platform API: `SubTenantsWorkspacesController`, `SubTenantsWorkspacesDto`, four routes in the thin HTTP adapter (the router now takes the path name from the route: `workspace_id`).

Contracts: API-TEN-14 `GET /tenants/current/workspaces`, API-TEN-15 `POST` (201), API-TEN-16 `PATCH .../{workspace_id}`, API-TEN-17 `DELETE .../{workspace_id}` (204).

Design choices (the contract names no body fields; all in section 9):
- Levels: an organisation is at the top; a department sits directly under an organisation; a project directly under a department.
- Request fields are `name`, `kind`, `parent_id` (snake case, like the answers and the S06 settings).
- Rename only: level and parent never change (they are refused as unknown fields); moving a workspace is a later decision.
- Delete refuses a workspace that still has workspaces below it (422 WORKSPACE_NOT_EMPTY). It is a real delete for now; when documents and members point at workspaces the rule gains "and nothing is in it".
- All four calls belong to the tenant administrator and take the tenant from the session; a platform administrator has no own tenant (403). Rights `workspace:read`, `workspace:create`, `workspace:update`, `workspace:delete`.
- A tenant being deleted or removed takes no workspace change.

## 5. Out of scope
AC-TEN-09 (documents and members belong to one place, access follows the place), AC-TEN-10 (settings inherited and overridden: needs the workspace-level settings design), AC-TEN-11 (usage counted per level and rolled up: needs the usage module), console screens (US-TEN01-001 to 003), a platform administrator listing another tenant's workspaces.

## 6. Dependencies
Tenant onboarding (R2), data isolation (R3 S05), settings (R3 S06), Security Baseline (R1).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S06 | US-PLT00-001 to 006, US-TEN01-004 to 006 | 253 Jest passed, 6 pending; 28 pytest passed, 2 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The three levels and "each directly under the one above" are our reading of "organisation, department and project"; a project directly under an organisation is refused.
- Names: letters, digits, spaces and . , & ( ) ' - , 2 to 100 characters.
- No limit on how many workspaces a tenant may have yet (a plan limit comes with the plans story).
