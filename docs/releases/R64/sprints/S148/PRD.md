# PRD - Sprint S148 (Release R64)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Feedback carry-forward (CMP-04) as a rule inside API-DOC-32.

## 2. Goals (acceptance criteria)
AC-CMP-14 to AC-CMP-17.

## 3. User story
As an application developer, I want feedback to follow its section into the new version, so that reviewers do not lose their remarks.

## 4. Architecture
LLD EPIC-CMP-01 section 6.4. compare/carry-forward maps feedback with the section pairs of the structure-aware comparison; the service keeps the result in the column carried.

## 5. Out of scope
A store of feedback, settling a flagged item, the visual comparison.

## 6. Dependencies
US-CMP01-002.

## 7. Tests carried forward
2236 Jest passed; 2118 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: feedback sent with the request; at most 200 items.
