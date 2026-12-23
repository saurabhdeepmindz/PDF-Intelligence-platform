# PRD - Sprint S153 (Release R66)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Add, remove, reorder, merge, split nodes (REV-03), server side: API-REV-04.

## 2. Goals (acceptance criteria)
AC-REV-10 to AC-REV-14.

## 3. User story
As a content reviewer, I want to reshape the section tree, so that the structure matches the document.

## 4. Architecture
LLD EPIC-REV-01 section 6.3. review/node-operation-request and review/node-operations (pure rules), services/review-node-operations (checks, one transaction with the record).

## 5. Out of scope
The drag and drop screen, undo.

## 6. Dependencies
US-REV01-001, US-REV01-002.

## 7. Tests carried forward
2287 Jest passed; 2222 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: renumber numbered sections by place.
