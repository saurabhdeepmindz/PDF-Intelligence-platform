# PRD - Sprint S94 (Release R46)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Metadata extraction (EXT-07).

## 2. Goals (acceptance criteria)
AC-EXT-26 to AC-EXT-28.

## 3. User story
As an application developer, I want the platform to extract the author, dates, producer, language and page size of a PDF, so that they are known without guessing.

## 4. Architecture
LLD EPIC-EXT-01 section 6.7. A properties reader in the extraction folder, properties in extras, a properties block in the layout answer.

## 5. Out of scope
XMP; writing into the document metadata catalogue.

## 6. Dependencies
US-EXT01-005 extras.

## 7. Tests carried forward
1623 Jest passed; 1339 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: the layout route is the place to read the properties.
