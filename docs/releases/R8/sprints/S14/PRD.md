# PRD - Sprint S14 (Release R8)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Fine-grained permissions, server side (FR-162): list the rights that can be given. Third story of epic IDN-01; owns only API-ACC-08. It is small on purpose: the contract has one call.

## 2. Goals (acceptance criteria)
AC-IDN-12 (show an administrator which rights exist and who carries them), AC-SEC-IDN-01 (no session or no right is refused). AC-IDN-09, 10 and 11 (permissions on a collection, document, version and section; narrowing and widening; search and export respecting them) need documents, which do not exist yet; they move to the document module (see section 5).

## 3. User story
As a platform administrator, I want the platform to provide fine-grained permissions (SEC-04).

## 4. Architecture
LLD section 6.10. New in `libs/identity`: `held-rights.ts` (the rights a caller holds, moved out of the access-control service so both use one answer), `FineGrainedPermissionsService`; in the app: controller, DTO, one route. No new table.

Contract: API-ACC-08 `GET /api/v1/access/permissions`, right `access:read`. Answer 200 `{data: [{right, resource, action, standard_roles, can_give}]}`: the 15 rights of the catalogue, the standard roles that carry each, and whether the caller holds it (so may give it, AC-IDN-07).

Design choices (section 9): own-tenant call (a platform administrator gets 403 `FORBIDDEN`, recorded); a query is ignored; no audit row for a successful read, as for the role list.

## 5. Out of scope
Setting permissions on collections, documents, versions and sections (AC-IDN-09 to 11) and "who can reach this item and why" for items: the items do not exist until the document module (DOC). 429. Console screens.

## 6. Dependencies
Role-based access control (S13: rights catalogue, users, roles).

## 7. Tests carried forward
390 Jest passed, 6 pending; 144 pytest passed, 10 skipped.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- `standard_roles` and `can_give` are our answer fields; the contract names none.
- The item-level permission model waits for the document module and KCHSL's answer on CQ-03.
