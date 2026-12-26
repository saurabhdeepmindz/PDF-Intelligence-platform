# PRD - Sprint S182 (Release R71)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Feedback types (FB-02): API-FBK-08, 09 and 10.

## 2. Goals (acceptance criteria)
AC-FBK-06 to AC-FBK-09.

## 3. User story
As a tenant administrator, I want to define the types of feedback, so that readers can say what kind of feedback they leave.

## 4. Architecture
LLD EPIC-FBK-01 section 6.3. New library libs/feedback (alias @pdf/feedback): types-model, services/feedback-types, repositories/feedback-types (table feedback_types, migration 20261226120000); controller feedback-types.controller.ts; new rights feedback:read, feedback:write and feedback:manage.

## 5. Out of scope
Using a type on feedback (US-FBK01-002).

## 6. Dependencies
EPIC-PLT-00 guards and audit.

## 7. Tests carried forward
2766 Jest passed; 2838 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: at most 50 types per tenant; the four starting types can be retired.
