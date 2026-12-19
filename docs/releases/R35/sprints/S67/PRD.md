# PRD - Sprint S67 (Release R35)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
PDF standards conformance check (FR VAL-07). Opens Release R35.

## 2. Goals (acceptance criteria)
AC-VAL-27 to AC-VAL-30 with AC-SEC-VAL-01, 02, 04.

## 3. User story
As an application developer, I want a report of how a document meets PDF/A and PDF/UA, so that I know what to correct.

## 4. Architecture
LLD EPIC-VAL-01 section 6.7. A list of standards with named rules in libs/documents/src/validation; the shared intake stores the report; two tenant settings; the status route shows the report.

## 5. Out of scope
A full validator, the worker step, screens.

## 6. Dependencies
S62 to S66, tenant settings (S58).

## 7. Tests carried forward
1366 Jest passed; 856 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Default standards pdfa and pdfua, no blocking (blue).
