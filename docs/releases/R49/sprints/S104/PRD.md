# PRD - Sprint S104 (Release R49)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Pluggable OCR engines (OCR-07).

## 2. Goals (acceptance criteria)
AC-OCR-28, AC-OCR-29 and the security criteria of the engines screen.

## 3. User story
As a platform administrator, I want pluggable OCR engines, so that open-source, commercial and cloud engines can be used.

## 4. Architecture
LLD EPIC-OCR-01 section 6.8. Engine registry table ocr_engines, adapters in ocr/engine-adapters.ts, rules in ocr/engine-rules.ts, service PluggableOcrEnginesService (also chooses the engine of a request), OCR service takes the chooser.

## 5. Out of scope
A real engine connector; the Engines and Storage screen (US-OCR01-001).

## 6. Dependencies
US-OCR01-002 to 007; US-DOC01-010 (storage backends, same screen).

## 7. Tests carried forward
1720 Jest passed; 1438 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: the default engine is always offline; cloud use is a tenant permission (default off).
