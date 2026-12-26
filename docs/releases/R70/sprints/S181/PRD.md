# PRD - Sprint S181 (Release R70)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of redaction, signatures and compliance: all 17 routes of the epic.

## 2. Goals (acceptance criteria)
AC-SEC-RDX-01 to AC-SEC-RDX-04 on every route of the epic.

## 3. User story
As a QA engineer, I want one test pack that proves access control, input limits and audit for every operation of redaction, signatures and compliance, so that the epic is not released with a hole.

## 4. Architecture
tests/security/rdx/test_rdx_security.py, using the running API of the contract tests (conftest.py). One rule added in libs/documents/src/redaction/redaction-requests.ts (the same find named twice in one list of decisions).

## 5. Out of scope
Rate limiting (429); roles other than the tenant administrator (the test stack signs in as one).

## 6. Dependencies
US-RDX01-001 to US-RDX01-006.

## 7. Tests carried forward
2765 Jest passed; 2684 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
None new.
