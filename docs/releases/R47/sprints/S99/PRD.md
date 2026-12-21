# PRD - Sprint S99 (Release R47)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Automatic OCR routing (OCR-02).

## 2. Goals (acceptance criteria)
AC-OCR-06 to AC-OCR-09.

## 3. User story
As a platform administrator, I want the platform to route pages automatically, so that recognition is applied only to the pages that need it.

## 4. Architecture
LLD EPIC-OCR-01 section 6.3. Routing rules in ocr/routing-rules.ts, used by the recognition service.

## 5. Out of scope
Tenant-level default; screens.

## 6. Dependencies
US-OCR01-002.

## 7. Tests carried forward
1662 Jest passed; 1421 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: usable text means at least 3 letters or digits and no undecoded part.
