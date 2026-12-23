# PRD - Sprint S154 (Release R66)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Review queue (REV-04), server side: API-REV-01.

## 2. Goals (acceptance criteria)
AC-REV-16 to AC-REV-20.

## 3. User story
As a content reviewer, I want a queue of what waits for review, so that I take the next item without two people taking the same one.

## 4. Architecture
LLD EPIC-REV-01 section 6.4. review/review-queue-request (query and cursor), services/review-queue (rules), the repository reads reviews without nodes.

## 5. Out of scope
Assigning to a named reviewer, the queue screen.

## 6. Dependencies
US-REV01-001, US-REV01-002.

## 7. Tests carried forward
2309 Jest passed; 2226 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: oldest first, waiting = open and returned.
