# PRD - Sprint S122 (Release R55)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Key-value pair extraction (RICH-04).

## 2. Goals (acceptance criteria)
AC-RCH-14 to AC-RCH-17.

## 3. User story
As an application developer, I want the platform to provide key-value pair extraction, so that label and value pairs are extracted from semi-structured documents.

## 4. Architecture
LLD EPIC-RCH-01 section 6.4. pairs/key-value-pairs.ts (no I/O) used by the form fields service on the layout service; no table of its own; the pairs are on route API-CNT-05.

## 5. Out of scope
A stored list of labels per document type; reading scans without OCR.

## 6. Dependencies
EXT layout, US-RCH01-003 route.

## 7. Tests carried forward
1977 Jest passed; 1622 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: flag below 70%; 20 labels of 48 characters; 500 pairs; labels named per request.
