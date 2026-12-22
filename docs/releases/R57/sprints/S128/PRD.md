# PRD - Sprint S128 (Release R57)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Summarisation (AI-02).

## 2. Goals (acceptance criteria)
AC-INS-05 to AC-INS-08.

## 3. User story
As an application developer, I want the platform to summarise a document, pages or a section, so that readers get the main points with a way back to the source.

## 4. Architecture
LLD EPIC-INS-01. insights/summary-model (port, stand-in), summary-options, insight-request; DocumentSummarisationService uses the structure service; DocumentInsightsService serves both routes.

## 5. Out of scope
Entities, translation and other tasks (later stories); the worker and ai_results.

## 6. Dependencies
US-INS01-001; EPIC-STR-01 structure service.

## 7. Tests carried forward
2047 Jest passed; 1744 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: lengths 3, 6 and 12 sentences; below 60% confidence a summary is flagged.
