# PRD - Sprint S120 (Release R54)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Image and figure extraction (RICH-02).

## 2. Goals (acceptance criteria)
AC-RCH-06 to AC-RCH-09.

## 3. User story
As an application developer, I want the platform to extract images and figures, so that they can be used on their own.

## 4. Architecture
LLD EPIC-RCH-01 section 6.2. images/image-reader.ts and png.ts (no I/O), ImageExtractionService on the layout service, the document store and the file storage; controller and DTO; no table of its own.

## 5. Out of scope
Pictures in form objects or inline; a stored result.

## 6. Dependencies
EXT layout (captions), US-RCH01-001 pattern.

## 7. Tests carried forward
1947 Jest passed; 1610 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: preview 96 pixels; 16 KB JPEG is its own preview; at most 500 pictures.
