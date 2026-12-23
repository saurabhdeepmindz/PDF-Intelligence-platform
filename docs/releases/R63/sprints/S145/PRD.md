# PRD - Sprint S145 (Release R63)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Version-to-version text diff (CMP-01) on API-DOC-32 and API-DOC-33.

## 2. Goals (acceptance criteria)
AC-CMP-01 to AC-CMP-05.

## 3. User story
As an application developer, I want to compare two versions of a document, so that I can show what changed.

## 4. Architecture
LLD EPIC-CMP-01 section 6.1. compare/ (diff, text units, compare units, request), services/document-comparison, repositories/document-comparisons (table document_comparisons), controller and dto, routes in http/comparison-routes.

## 5. Out of scope
Sections matched by content (S146), the AI summary, carried feedback, the visual comparison.

## 6. Dependencies
Versions of documents (DOC), text extraction (EXT).

## 7. Tests carried forward
2187 Jest passed; 2105 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: right documents:read; 201 at once; limit 2000 blocks.
