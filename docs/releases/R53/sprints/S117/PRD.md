# PRD - Sprint S117 (Release R53)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Learning from corrections (STR-11).

## 2. Goals (acceptance criteria)
AC-STR-41 to AC-STR-44.

## 3. User story
As a reviewer, I want my corrections to improve later structuring, so that the same mistake is not made again.

## 4. Architecture
LLD EPIC-STR-01 section 6.11. Policy structuring/learning.ts (no I/O), StructureLearningService, table structure_lessons with its repository; the build applies the lessons after the profile.

## 5. Out of scope
Route and console screen to teach, list and remove lessons.

## 6. Dependencies
US-STR01-010.

## 7. Tests carried forward
1903 Jest passed; 1536 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: lesson is the shape of the text; learning on by default.
