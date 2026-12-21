# PRD - Sprint S103 (Release R49)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Handwriting recognition (OCR-06).

## 2. Goals (acceptance criteria)
AC-OCR-24 to AC-OCR-27.

## 3. User story
As a platform administrator, I want handwriting recognition, so that handwritten text and signatures on a page are found.

## 4. Architecture
LLD EPIC-OCR-01 section 6.7. Handwriting engine port and the stand-in are in ocr/handwriting.ts; the service reads print first, then looks at the rest of the picture as handwriting.

## 5. Out of scope
Identifying whose a signature is (not allowed).

## 6. Dependencies
US-OCR01-002 to 005.

## 7. Tests carried forward
1708 Jest passed; 1433 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: handwriting is off unless asked for.
