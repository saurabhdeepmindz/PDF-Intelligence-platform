# PRD - Sprint S184 (Release R71)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Admin feedback console, server side (FB-08): API-FBK-02, API-FBK-03.

## 2. Goals (acceptance criteria)
AC-FBK-27; AC-SEC-TADM-25-01 to 06.

## 3. User story
As a tenant administrator, I want to see all feedback grouped by document and section, so that I can act on it.

## 4. Architecture
LLD EPIC-FBK-01 section 6.8. libs/feedback: list-model, services/admin-feedback-console, repositories/feedback-items (list, countBySection); controller admin-feedback-console.controller.ts.

## 5. Out of scope
The console screen (client); replies (US-FBK01-005); visibility rules (US-FBK01-007).

## 6. Dependencies
US-FBK01-002 (feedback), US-FBK01-003 (types).

## 7. Tests carried forward
2798 Jest passed; 2847 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: 50 items a page by default, at most 100.
