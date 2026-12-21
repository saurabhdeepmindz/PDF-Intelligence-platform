# PRD - Sprint S102 (Release R48)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Searchable PDF output (OCR-05).

## 2. Goals (acceptance criteria)
AC-OCR-19 to AC-OCR-22.

## 3. User story
As a platform administrator, I want searchable PDFs made from scans, so that scanned documents can be searched without changing how they look.

## 4. Architecture
LLD EPIC-OCR-01 section 6.6. The writer of the layer is ocr/searchable-pdf.ts; the rule in services/searchable-pdf.service.ts stores the result as a new version through the version service.

## 5. Out of scope
A route to start it; compressed cross-reference files.

## 6. Dependencies
US-OCR01-002 to 005; US-DOC01 versions.

## 7. Tests carried forward
1696 Jest passed; 1433 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: the searchable copy is a new version of the same document.
