# PRD - Sprint S98 (Release R47)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
OCR for scanned pages (OCR-01).

## 2. Goals (acceptance criteria)
AC-OCR-01 to AC-OCR-05.

## 3. User story
As a platform administrator, I want the platform to provide OCR for scanned pages, so that every image-only page is converted into text with the position of each word on the page.

## 4. Architecture
LLD EPIC-OCR-01 section 6.2. Engine port with a stand-in, scan reader, result store (ocr_results), service, controller, DTO.

## 5. Out of scope
Real engine choice; routing, pre-processing, languages, searchable PDF, handwriting, low-confidence flags (later stories).

## 6. Dependencies
US-EXT01-001 (page text, to tell picture-only pages).

## 7. Tests carried forward
1643 Jest passed; 1414 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: a stand-in engine now, a real engine after the licence review.
