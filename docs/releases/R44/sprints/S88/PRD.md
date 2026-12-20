# PRD - Sprint S88 (Release R44)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Text extraction: server rules (EXT-01).

## 2. Goals (acceptance criteria)
AC-EXT-01 to AC-EXT-05 with AC-SEC-EXT-01 to 04.

## 3. User story
As an application developer, I want the platform to provide text extraction, so that all text of a native PDF is extracted with its page and place.

## 4. Architecture
LLD EPIC-EXT-01 section 6.1. A light native reader (engine port), an extracted_content table with one row per version, a service and one route.

## 5. Out of scope
Layout analysis, font signals, noise removal, outline, links, metadata, languages and formulae (stories 002 to 009); recognition of scans; screens.

## 6. Dependencies
US-DOC01-003 (stored files), US-DOC01-005 (versions).

## 7. Tests carried forward
1566 Jest passed; 1319 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The text is read when first asked for and kept.
