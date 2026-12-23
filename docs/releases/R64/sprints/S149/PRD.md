# PRD - Sprint S149 (Release R64)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Visual comparison (CMP-05) as a rule inside API-DOC-32.

## 2. Goals (acceptance criteria)
AC-CMP-18 to AC-CMP-21.

## 3. User story
As an application developer, I want the regions that differ with their position, so that a viewer can draw them on the page pictures of the two versions.

## 4. Architecture
LLD EPIC-CMP-01 section 6.5. compare/visual builds the regions from the changes and the page sizes; the service keeps them in the column visual.

## 5. Out of scope
The screen, pictures of earlier versions, pixel comparison.

## 6. Dependencies
US-CMP01-001; page pictures (API-DOC-17).

## 7. Tests carried forward
2245 Jest passed; 2121 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: pages paired by number.
