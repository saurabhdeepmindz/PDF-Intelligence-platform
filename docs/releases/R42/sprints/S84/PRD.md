# PRD - Sprint S84 (Release R42)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Retention and legal hold (FR-022).

## 2. Goals (acceptance criteria)
AC-DOC-24 to AC-DOC-27 with AC-SEC-DOC-01, 02, 04.

## 3. User story
As a tenant administrator, I want retention and legal hold, so that documents are kept as long as needed and no longer, and never removed while a hold stands.

## 4. Architecture
LLD EPIC-DOC-01 section 6.8. Policy (dates, roles, rules), a retention store, a service with two routes and two platform runs.

## 5. Out of scope
A route for the due list; the scheduler; recycle bin and restore; removal of other modules' data.

## 6. Dependencies
US-DOC01-007, tenant settings (document_retention_years).

## 7. Tests carried forward
1520 Jest passed; 1179 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Retention counts from first storage; the hold roles are A2 and A4.
