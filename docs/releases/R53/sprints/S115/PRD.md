# PRD - Sprint S115 (Release R53)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Re-generation (STR-09), API-CNT-07.

## 2. Goals (acceptance criteria)
AC-STR-33 to AC-STR-36.

## 3. User story
As an application developer, I want re-generation, so that I can build the structure again for a document, a page range or a section.

## 4. Architecture
LLD EPIC-STR-01 section 6.9. Policy structuring/regeneration.ts and regeneration-rules.ts; StructureRegenerationService; shared build in services/structure-build.ts; table structure_versions with its repository; controller and DTO in the platform API.

## 5. Out of scope
Compare and restore routes; workers.

## 6. Dependencies
US-STR01-006 to 008; module OPS (operations record).

## 7. Tests carried forward
1860 Jest passed; 1529 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: builds kept without a limit; model names rules and stand-in-structure-1.
