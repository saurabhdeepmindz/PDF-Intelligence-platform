# PRD - Sprint S121 (Release R55)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Form field extraction (RICH-03).

## 2. Goals (acceptance criteria)
AC-RCH-10 to AC-RCH-13.

## 3. User story
As an application developer, I want the platform to extract form fields with their values, so that filled forms can be processed.

## 4. Architecture
LLD EPIC-RCH-01 section 6.3. forms/form-model.ts, form-reader.ts, xfa-reader.ts (no I/O), FormFieldExtractionService on the layout service, the document store and the file storage; controller and DTO; no table of its own.

## 5. Out of scope
Key-value pairs from page text; running form scripts; a stored result.

## 6. Dependencies
EXT layout, US-RCH01-002 pattern.

## 7. Tests carried forward
1962 Jest passed; 1615 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: empty fields are listed; password values and signatures are never returned.
