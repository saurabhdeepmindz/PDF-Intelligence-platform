# PRD - Sprint S83 (Release R42)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Document lifecycle states and soft delete (FR-021).

## 2. Goals (acceptance criteria)
AC-DOC-19 to AC-DOC-23 with AC-SEC-DOC-01, 02, 04.

## 3. User story
As a tenant administrator, I want every document to have a lifecycle state with controlled moves, so that review and publication are traceable.

## 4. Architecture
LLD EPIC-DOC-01 section 6.7. Policy (states, moves, roles, reasons), a lifecycle store with a record table, a service, and one route.

## 5. Out of scope
Routes for the other moves; screens; retention; restore; file removal.

## 6. Dependencies
US-DOC01-004, US-DOC01-005.

## 7. Tests carried forward
1504 Jest passed; 1172 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Default moves and roles are suggested.
