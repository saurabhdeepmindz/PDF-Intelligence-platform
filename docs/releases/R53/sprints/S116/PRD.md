# PRD - Sprint S116 (Release R53)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Document templates / type profiles (STR-10).

## 2. Goals (acceptance criteria)
AC-STR-37 to AC-STR-40.

## 3. User story
As an application developer, I want type profiles, so that structuring is more accurate for known kinds of document.

## 4. Architecture
LLD EPIC-STR-01 section 6.10. Policy structuring/type-profile.ts (no I/O), StructureProfilesService, table structure_profiles with its repository; the build and the re-generation take a profile.

## 5. Out of scope
Route and console screen to define profiles.

## 6. Dependencies
US-STR01-009.

## 7. Tests carried forward
1877 Jest passed; 1535 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: eight kinds, up to 50 words, level 1 to 6.
