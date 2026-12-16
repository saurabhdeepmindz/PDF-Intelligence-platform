# PRD - Sprint S53 (Release R28)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Developer portal content, server rules (FR-148). First sprint of Release R28.

## 2. Goals (acceptance criteria)
AC-DEV-24 with AC-SEC-PADM-20-01 to 05.

## 3. User story
As a platform administrator, I want to keep the developer portal pages up to date, so that developers see guides that name the version they apply to.

## 4. Architecture
LLD section 6.8 and 13.3 of DEV. New table portal_pages (migration 20261216110000, five seeded pages); repository, service, controller, DTO; rights portal:read, portal:write.

## 5. Out of scope
Screens, sandbox tenant, reference generation.

## 6. Dependencies
Version list (S52).

## 7. Tests carried forward
1145 Jest passed; 587 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Only the platform administrator edits pages (blue).
