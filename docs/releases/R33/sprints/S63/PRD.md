# PRD - Sprint S63 (Release R33)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Corruption detection and repair (FR VAL-03). Opens Release R33.

## 2. Goals (acceptance criteria)
AC-VAL-09 to AC-VAL-13 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As an application developer, I want a damaged PDF to be repaired where possible and refused with a reason where not, so that damaged files do not fail later in processing.

## 4. Architecture
LLD EPIC-VAL-01 section 6.3. Pure rules in libs/documents/src/validation/corruption-rules; the shared intake keeps the original and the repaired copy; two new columns on documents.

## 5. Out of scope
Repair that needs a full PDF parser (rebuilding a cross-reference table), the worker step, screens.

## 6. Dependencies
S62 checks, shared intake (S59), status history (S56).

## 7. Tests carried forward
1339 Jest passed; 833 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Original kept beside the repaired copy (blue).
