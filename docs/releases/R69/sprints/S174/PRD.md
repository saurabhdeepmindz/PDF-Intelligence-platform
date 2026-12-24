# PRD - Sprint S174 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of generation, conversion and export: API-DOC-26, 27, 28, 38, 39 and 40.

## 2. Goals (acceptance criteria)
AC-SEC-GEN-01 to AC-SEC-GEN-04 on every route of the epic.

## 3. User story
As a QA engineer, I want one test pack that proves access control, input limits and audit for every operation of generation, conversion and export, so that the epic is not released with a hole.

## 4. Architecture
tests/security/gen/test_gen_security.py, using the running API of the contract tests (conftest.py). One rule added in libs/documents/src/generation/template/template-model.ts (control characters in a value).

## 5. Out of scope
Rate limiting (429); roles other than the tenant administrator (the test stack signs in as one).

## 6. Dependencies
US-GEN01-001 to US-GEN01-005.

## 7. Tests carried forward
2650 Jest passed; 2598 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
None new.
