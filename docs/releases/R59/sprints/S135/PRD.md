# PRD - Sprint S135 (Release R59)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Source citations and grounding (AI-10).

## 2. Goals (acceptance criteria)
AC-INS-41 to AC-INS-43 (AC-INS-44 waits for the result store).

## 3. User story
As an application developer, I want every AI statement tied to its source, so that I never get a statement the document does not support.

## 4. Architecture
LLD EPIC-INS-01. insights/grounding (tied, locate, tally) used by the summary, entity, key points, question and extraction services; counts in the DTOs.

## 5. Out of scope
Keeping citations with saved results (needs ai_results); judging whether a paraphrase is faithful.

## 6. Dependencies
US-INS01-001 to US-INS01-008 (all tasks that cite text).

## 7. Tests carried forward
2109 Jest passed; 1779 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: a statement that cannot be tied is left out (not shown as unsupported).
