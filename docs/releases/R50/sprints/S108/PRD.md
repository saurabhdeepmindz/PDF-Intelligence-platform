# PRD - Sprint S108 (Release R50)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Content-to-section association (STR-02).

## 2. Goals (acceptance criteria)
AC-STR-05 to AC-STR-08.

## 3. User story
As an application developer, I want content-to-section association, so that each paragraph, list, table and image goes to the correct section.

## 4. Architecture
LLD EPIC-STR-01 section 6.2. Policy structuring/section-association.ts (no I/O) and service SectionAssociationService on top of heading detection and the layout of module EXT.

## 5. Out of scope
Tables and images (not extracted yet); the route.

## 6. Dependencies
US-STR01-001, US-EXT01-002.

## 7. Tests carried forward
1770 Jest passed; 1516 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: doubtful below confidence 0.6.
