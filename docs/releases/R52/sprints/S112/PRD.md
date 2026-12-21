# PRD - Sprint S112 (Release R52)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Canonical structured output (STR-06), API-CNT-06.

## 2. Goals (acceptance criteria)
AC-STR-21 to AC-STR-24.

## 3. User story
As an application developer, I want canonical structured output, so that I get the structure in one documented, versioned schema of document, sections and blocks.

## 4. Architecture
LLD EPIC-STR-01 section 6.6. Policy structuring/canonical-output.ts, service StructuredOutputService (reads the layout once, joins the stages), controller and DTO in the platform API.

## 5. Out of scope
Storing the result; re-generation; validation; the developer-portal schema page.

## 6. Dependencies
US-STR01-001 to 005; module EXT layout; tenant settings.

## 7. Tests carried forward
1816 Jest passed; 1516 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: schema 1.0, older versions kept 12 months, JSON default, flag below 60 percent.
