# PRD - Sprint S66 (Release R34)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Document profiling (FR VAL-06). Closes Release R34.

## 2. Goals (acceptance criteria)
AC-VAL-23 to AC-VAL-26 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As an application developer, I want each PDF classified, so that the right extraction path is chosen and I can correct a wrong guess.

## 4. Architecture
LLD EPIC-VAL-01 section 6.6. Pure profiling rules in libs/documents/src/validation; the shared intake stores the class; the status and metadata routes show and change it.

## 5. Out of scope
Image analysis beyond picture size, the worker step, screens.

## 6. Dependencies
S62 to S65, status route (S56), metadata route (S56).

## 7. Tests carried forward
1357 Jest passed; 851 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Scan threshold and extraction paths (blue).
