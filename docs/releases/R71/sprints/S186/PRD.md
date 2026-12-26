# PRD - Sprint S186 (Release R71)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Status workflow (FB-06): API-FBK-05, API-FBK-12, API-FBK-13.

## 2. Goals (acceptance criteria)
AC-FBK-19 to AC-FBK-21.

## 3. User story
As an administrator, I want to move feedback through statuses, so that everyone sees what happened to it.

## 4. Architecture
LLD EPIC-FBK-01 section 6.6. libs/feedback: status-model, services/status-workflow, repositories/feedback-statuses (tables feedback_statuses, feedback_status_changes, migration 20261226150000); controller status-workflow.controller.ts.

## 5. Out of scope
The status screens (client); sending the notice (module 26).

## 6. Dependencies
US-FBK01-002, US-FBK01-008.

## 7. Tests carried forward
2826 Jest passed; 2855 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: any status may move to any other.
