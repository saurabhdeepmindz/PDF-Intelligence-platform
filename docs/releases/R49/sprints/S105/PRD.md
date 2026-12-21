# PRD - Sprint S105 (Release R49)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Low-confidence flagging (OCR-08).

## 2. Goals (acceptance criteria)
AC-OCR-30 to AC-OCR-34.

## 3. User story
As a platform administrator, I want low-confidence flagging, so that doubtful readings are reviewed by a person.

## 4. Architecture
LLD EPIC-OCR-01 section 6.9. Rules in ocr/low-confidence.ts, review in services/ocr-review.service.ts, corrections kept in ocr_results.corrections.

## 5. Out of scope
A route to correct; the review screen.

## 6. Dependencies
US-OCR01-002 to 008.

## 7. Tests carried forward
1741 Jest passed; 1445 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: threshold default 85 percent.
