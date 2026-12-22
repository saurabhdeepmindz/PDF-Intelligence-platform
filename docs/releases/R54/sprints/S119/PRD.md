# PRD - Sprint S119 (Release R54)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Table detection and extraction (RICH-01).

## 2. Goals (acceptance criteria)
AC-RCH-01 to AC-RCH-05.

## 3. User story
As an application developer, I want the platform to detect and extract tables, so that tables of a document can be used as data.

## 4. Architecture
LLD EPIC-RCH-01 section 6.1. Policies tables/table-grid.ts, table-detection.ts, table-export.ts and zip-store.ts (no I/O), TableExtractionService on the layout service, controller and DTO; no table of its own.

## 5. Out of scope
Lines drawn on the page; a stored result; review of flagged tables; tables of scanned pages without OCR.

## 6. Dependencies
EXT layout (US-EXT01-002).

## 7. Tests carried forward
1926 Jest passed; 1601 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: confidence level 70 percent; at most one header row, or two when the first row spans columns.
