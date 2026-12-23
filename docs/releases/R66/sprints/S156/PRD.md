# PRD - Sprint S156 (Release R66)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Change history and undo (REV-06), server side: API-REV-06 and the undo operation of API-REV-04.

## 2. Goals (acceptance criteria)
AC-REV-26 to AC-REV-29.

## 3. User story
As a reviewer, I want to see what was changed, by whom and when, and to undo a change, so that mistakes can be taken back.

## 4. Architecture
LLD EPIC-REV-01 section 6.6. review/history-request, review/undo (pure rules), services/review-history (read only), the undo path of services/review-node-operations.

## 5. Out of scope
The history screen, redo.

## 6. Dependencies
US-REV01-002, US-REV01-003.

## 7. Tests carried forward
2356 Jest passed; 2234 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: no undo when a later change touched the same sections.
