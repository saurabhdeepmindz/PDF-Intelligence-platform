# PRD - Sprint S90 (Release R44)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Layout analysis: server rules (EXT-02).

## 2. Goals (acceptance criteria)
AC-EXT-06 to AC-EXT-09 with AC-SEC-EXT-01 to 04.

## 3. User story
As an application developer, I want the platform to provide layout analysis, so that the blocks of a document are identified by type and read in the right order.

## 4. Architecture
LLD EPIC-EXT-01 section 6.2. A reading-order policy, a layout policy, a service that reuses the kept reading and one route.

## 5. Out of scope
Removal of running headers and footers from the body (US-EXT01-004); tables; screens.

## 6. Dependencies
US-EXT01-001, US-EXT01-003.

## 7. Tests carried forward
1591 Jest passed; 1325 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The layout is worked out from the kept reading each time it is asked for.
