# PRD - Sprint S91 (Release R45)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Header/footer and noise removal: platform rules (EXT-04).

## 2. Goals (acceptance criteria)
AC-EXT-14 to AC-EXT-17.

## 3. User story
As an application developer, I want the platform to provide header and footer and noise removal, so that repeating items do not pollute the body.

## 4. Architecture
LLD EPIC-EXT-01 section 6.4. A noise policy (zones, repetition, patterns, turned and light text), a rules class that splits body and removed list, a query switch on the text route.

## 5. Out of scope
A switch kept per document; screens.

## 6. Dependencies
US-EXT01-001, US-EXT01-003.

## 7. Tests carried forward
1601 Jest passed; 1329 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The switch is per request.
