# PRD - Sprint S140 (Release R61)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Hybrid ranking (SRCH-03) as mode both of API-SRC-01.

## 2. Goals (acceptance criteria)
AC-SRC-11 to AC-SRC-14.

## 3. User story
As an application developer, I want the platform to combine the keyword score and the meaning score into one ranking, so that I get the best of both.

## 4. Architecture
LLD EPIC-SRC-01 section 6.3. search/hybrid (fuse) used by the service; scoring parts on each result and weights on the answer.

## 5. Out of scope
A weight setting per tenant; tuned fusion.

## 6. Dependencies
US-SRC01-001, US-SRC01-002.

## 7. Tests carried forward
2144 Jest passed; 1944 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: weighted sum with default weights 0.5 and 0.5.
