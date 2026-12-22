# PRD - Sprint S129 (Release R57)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Entity extraction (AI-03).

## 2. Goals (acceptance criteria)
AC-INS-10 to AC-INS-13.

## 3. User story
As an application developer, I want the platform to extract the entities of a document, so that people, dates, amounts and clauses are available with their source.

## 4. Architecture
LLD EPIC-INS-01. insights/entity-model (port, stand-in), entity-grouping, entity-options; EntityExtractionService uses the structure service; the routes are served by DocumentInsightsService.

## 5. Out of scope
Schema-driven extraction and other tasks (later stories).

## 6. Dependencies
US-INS01-001 and US-INS01-002.

## 7. Tests carried forward
2054 Jest passed; 1747 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: day-first dates; 60% flag limit; 500 entities at most.
