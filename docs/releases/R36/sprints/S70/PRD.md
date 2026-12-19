# PRD - Sprint S70 (Release R36)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Page operations: server rules (FR-026) and the operation status route.

## 2. Goals (acceptance criteria)
AC-OPS-05 to AC-OPS-08 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to rotate, delete, extract, reorder, crop and insert pages in one request, so that I know the page count of the result before the worker finishes.

## 4. Architecture
LLD EPIC-OPS-01 section 6.2. Rules in libs/documents/src/operations; PageOperationsService and DocumentOperationsService; shared OperationSupport.

## 5. Out of scope
The worker that applies the steps.

## 6. Dependencies
S69 (document_operations, page count).

## 7. Tests carried forward
1391 Jest passed; 928 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Up to 20 steps per request, 10000 pages at most in a result (blue).
