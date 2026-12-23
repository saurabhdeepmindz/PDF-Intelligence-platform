# PRD - Sprint S152 (Release R65)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Edit headings and content (REV-02), server side: API-REV-03.

## 2. Goals (acceptance criteria)
AC-REV-05 to AC-REV-09.

## 3. User story
As a content reviewer, I want to correct the heading and text of a section without overwriting a colleague, so that the structure is right.

## 4. Architecture
LLD EPIC-REV-01 section 6.2. review/node-edit-request, services/review-editing and review-access, the store changes the draft and writes the record in one transaction.

## 5. Out of scope
Adding, removing, moving, merging and splitting nodes, the history route, the screens.

## 6. Dependencies
US-REV01-001.

## 7. Tests carried forward
2268 Jest passed; 2218 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: review:approve is the right to edit.
