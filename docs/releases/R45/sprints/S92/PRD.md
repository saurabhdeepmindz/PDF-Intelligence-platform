# PRD - Sprint S92 (Release R45)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Native outline and bookmark extraction (EXT-05).

## 2. Goals (acceptance criteria)
AC-EXT-18 to AC-EXT-21.

## 3. User story
As an application developer, I want the platform to read the native outline of a PDF, so that the structure the author gave is used first.

## 4. Architecture
LLD EPIC-EXT-01 section 6.5. An outline reader in the extraction folder, an extras column on extracted_content, the layout route shows the outline.

## 5. Out of scope
Detecting the structure when there is none (a later module); text of tagged headings from page content.

## 6. Dependencies
US-EXT01-001, US-EXT01-002.

## 7. Tests carried forward
1608 Jest passed; 1332 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Bookmarks are shown on the layout route.
