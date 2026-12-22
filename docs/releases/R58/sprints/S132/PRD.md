# PRD - Sprint S132 (Release R58)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Translation (AI-06).

## 2. Goals (acceptance criteria)
AC-INS-24 to AC-INS-27.

## 3. User story
As an application developer, I want the platform to translate a document or a section, so that I get the text in another language with the structure of the original, clearly marked as machine-produced.

## 4. Architecture
LLD EPIC-INS-01. insights/text-scope (the part of the document), insights/translation-options, insights/translation-model (port, stand-in); TranslationService uses the structure service; served by DocumentInsightsService on API-CNT-09 and API-CNT-10.

## 5. Out of scope
Key points, rewrite, feedback analytics (later stories); the review queue (REV module); keeping the translation.

## 6. Dependencies
US-INS01-001 to US-INS01-005 (insights pattern), US-STR (structure).

## 7. Tests carried forward
2080 Jest passed; 1761 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: for_review is kept with the job; 500 pieces and 60000 characters at most; 60% review limit.
