# PRD - Sprint S71 (Release R37)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Compression and optimisation: server rules (FR-027). Opens Release R37.

## 2. Goals (acceptance criteria)
AC-OPS-09 to AC-OPS-12 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to shrink a PDF at a quality level and know its size before and after, so that I can send it by mail or show it quickly.

## 4. Architecture
LLD EPIC-OPS-01 section 6.3. Rules in libs/documents/src/operations; CompressionOptimisationService on the shared OperationSupport.

## 5. Out of scope
The worker that compresses.

## 6. Dependencies
S69, S70 (document_operations, operation route).

## 7. Tests carried forward
1402 Jest passed; 938 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Three quality levels; real settings per level for KCHSL (blue).
