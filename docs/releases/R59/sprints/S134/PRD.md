# PRD - Sprint S134 (Release R59)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Plain-language rewrite (AI-08).

## 2. Goals (acceptance criteria)
AC-INS-32 to AC-INS-35.

## 3. User story
As an application developer, I want the platform to rewrite a section in plain language, so that readers get a simpler version that is clearly a rewrite and linked to the original.

## 4. Architecture
LLD EPIC-INS-01. insights/rewrite-options, insights/rewrite-model (port, stand-in), shared text scope and numbering helper; RewriteService uses the structure service (read only); served by DocumentInsightsService on API-CNT-09 and API-CNT-10.

## 5. Out of scope
Feedback analytics (next story); keeping rewrites; a grade-level formula.

## 6. Dependencies
US-INS01-006 (text scope), US-STR (structure).

## 7. Tests carried forward
2099 Jest passed; 1773 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: three levels (simple, standard, professional); 500 pieces and 60000 characters at most; words per sentence as the reading measure.
