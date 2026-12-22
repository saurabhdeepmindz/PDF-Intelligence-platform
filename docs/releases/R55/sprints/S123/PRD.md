# PRD - Sprint S123 (Release R55)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Annotation and comment extraction (RICH-07).

## 2. Goals (acceptance criteria)
AC-RCH-26 to AC-RCH-29.

## 3. User story
As an application developer, I want the platform to extract existing annotations and comments, so that the review notes in a file are not lost.

## 4. Architecture
LLD EPIC-RCH-01 section 6.5. annotations/annotation-reader.ts and marked-text.ts (no I/O) used by the fields service; the route is read only; no table of its own.

## 5. Out of scope
Writing or removing annotations; word-exact marked text; a stored copy.

## 6. Dependencies
EXT layout (blocks), US-RCH01-003 route.

## 7. Tests carried forward
1989 Jest passed; 1625 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: items given on the fields route; whole blocks as marked text; 1000 items at most.
