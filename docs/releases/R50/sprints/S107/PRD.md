# PRD - Sprint S107 (Release R50)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Heading and hierarchy detection (STR-01).

## 2. Goals (acceptance criteria)
AC-STR-01 to AC-STR-04.

## 3. User story
As an application developer, I want heading and hierarchy detection, so that main sections, subsections and nested subsections are identified.

## 4. Architecture
LLD EPIC-STR-01 section 6.1. Policy structuring/heading-hierarchy.ts (no I/O) and service HeadingHierarchyService, which reads the layout of module EXT.

## 5. Out of scope
The AI check of doubtful headings; the route.

## 6. Dependencies
US-EXT01-002 (layout), US-EXT01-004 (outline).

## 7. Tests carried forward
1757 Jest passed; 1516 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: bookmark, then number, then looks decide the level, in that order.
