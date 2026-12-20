# PRD - Sprint S85 (Release R43)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Soft delete and restore (FR-023). Opens Release R43.

## 2. Goals (acceptance criteria)
AC-DOC-25 to AC-DOC-27 with AC-SEC-DOC-01, 02, 04.

## 3. User story
As a tenant administrator, I want a deleted document to wait in a recycle bin, so that a mistake can be undone within a set time.

## 4. Architecture
LLD EPIC-DOC-01 section 6.9. Policy (window in days, state after restore), a recycle-bin store, a service with one route and two platform runs.

## 5. Out of scope
A route for the bin list; the scheduler; 'Remove for good'; screens.

## 6. Dependencies
US-DOC01-007, US-DOC01-008, tenant settings (restore_window_days).

## 7. Tests carried forward
1536 Jest passed; 1187 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The restore window is the tenant setting; the restore right is documents:delete.
