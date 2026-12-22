# PRD - Sprint S130 (Release R58)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Schema-driven data extraction (AI-04).

## 2. Goals (acceptance criteria)
AC-INS-14 to AC-INS-18.

## 3. User story
As an application developer, I want the platform to fill a schema I give from a document, so that I get the values with their source and never an invented one.

## 4. Architecture
LLD EPIC-INS-01. insights/extraction-schema (schema, limits, check of a value), insights/extraction-model (port, stand-in); SchemaExtractionService uses the layout gate and the structure service; route served by SchemaExtractionController.

## 5. Out of scope
Question answering and other tasks (later stories); lists and nested objects in a schema; a stored schema per tenant.

## 6. Dependencies
US-INS01-001 to US-INS01-003 (insights pattern), US-STR (structure).

## 7. Tests carried forward
2063 Jest passed; 1750 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Decision of the product owner: answer at once with 200. Suggested: right documents:read; 60% flag limit; at most 50 values.
