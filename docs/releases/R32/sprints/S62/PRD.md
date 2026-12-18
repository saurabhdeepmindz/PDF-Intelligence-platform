# PRD - Sprint S62 (Release R32)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
File signature validation, size and page-count limits (FR VAL-01, VAL-02). Closes Release R32.

## 2. Goals (acceptance criteria)
AC-VAL-01 to AC-VAL-08 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As an application developer, I want a file that is not a real PDF or is too big to be refused at once with a clear reason, so that bad files never enter processing.

## 4. Architecture
LLD EPIC-VAL-01 sections 6.1 and 6.2. Pure rules and a light PDF scan in libs/documents/src/validation; the shared intake runs them; tenant setting max_pages in the settings rules.

## 5. Out of scope
Corruption repair, encryption, malware, profiling, standards, screens, the Python worker steps.

## 6. Dependencies
Shared intake (S59), tenant settings (S58).

## 7. Tests carried forward
1326 Jest passed; 825 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- max_pages default 2000 and the constant file type list (blue).
