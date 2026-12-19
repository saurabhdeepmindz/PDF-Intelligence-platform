# PRD - Sprint S76 (Release R39)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
PDF/A conversion: server rules (FR-032). Closes Release R39.

## 2. Goals (acceptance criteria)
AC-OPS-29 to AC-OPS-32 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to convert a PDF to PDF/A at the level I choose, so that a document can be archived.

## 4. Architecture
LLD EPIC-OPS-01 section 6.8. Rules in pdfa-rules.ts; PdfaService on OperationSupport; new route API-DOC-37.

## 5. Out of scope
The worker that converts and reports what it changed.

## 6. Dependencies
S69 to S75.

## 7. Tests carried forward
1442 Jest passed; 986 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Levels 1b, 2b and 3b: KCHSL to confirm (blue).
