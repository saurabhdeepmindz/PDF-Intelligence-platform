# PRD - Sprint S110 (Release R51)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Hybrid rule + AI approach (STR-04).

## 2. Goals (acceptance criteria)
AC-STR-13 to AC-STR-16.

## 3. User story
As an application developer, I want a hybrid rule and AI approach, so that cost is controlled and the model can be replaced.

## 4. Architecture
LLD EPIC-STR-01 section 6.4. Policy structuring/hybrid-structure.ts (port, doubts, verdicts, refine) and service HybridStructureService.

## 5. Out of scope
A real model; tenant setting wiring; usage counting; the route.

## 6. Dependencies
US-STR01-001, US-AIG (gateway, later).

## 7. Tests carried forward
1792 Jest passed; 1516 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: thresholds 0.7 and 0.6, default limit 20 per document.
