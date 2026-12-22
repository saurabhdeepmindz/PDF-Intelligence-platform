# PRD - Sprint S133 (Release R59)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Key points, obligations and risks (AI-07).

## 2. Goals (acceptance criteria)
AC-INS-28 to AC-INS-31.

## 3. User story
As an application developer, I want the platform to find the obligations, deadlines, risks and actions in a document, so that I get them with their source and usable dates.

## 4. Architecture
LLD EPIC-INS-01. insights/key-points-options, insights/key-points-model (port, stand-in); KeyPointsService uses the structure service and the text scope; served by DocumentInsightsService on API-CNT-09 and API-CNT-10.

## 5. Out of scope
Rewrite, feedback analytics (later stories); checking deadlines against today's date; keeping results.

## 6. Dependencies
US-INS01-001 to US-INS01-006 (insights pattern, text scope), US-STR (structure).

## 7. Tests carried forward
2090 Jest passed; 1767 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: 200 items at most; 60% flag limit; the wording of the statement that it is not legal advice.
