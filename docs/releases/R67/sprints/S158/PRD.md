# PRD - Sprint S158 (Release R67)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Extraction correction (REV-08), server side: API-REV-05.

## 2. Goals (acceptance criteria)
AC-REV-34 to AC-REV-36.

## 3. User story
As a reviewer, I want to correct a wrong table or field value, so that the data handed on is right and I can show it was checked by a person.

## 4. Architecture
LLD EPIC-REV-01 section 6.8. review/extraction-correction-request, review/extraction-correction (pure rules), services/review-correction (reads the machine value from the table and field readers, saves with the change), table review_corrections.

## 5. Out of scope
The correction screen, insertion of rows and columns.

## 6. Dependencies
US-REV01-001, US-REV01-002.

## 7. Tests carried forward
2396 Jest passed; 2240 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: cell text and deletion of whole rows and columns.
