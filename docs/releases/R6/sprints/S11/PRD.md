# PRD - Sprint S11 (Release R6)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the QA engineer.**

## 1. Overview
One test pack that proves access control, input limits and audit for every operation of tenant management, isolation and regions (US-TEN01-011, type INT). It builds no product code.

## 2. Goals (acceptance criteria)
AC-SEC-TEN-01 (no operation open without the right), AC-SEC-TEN-02 (field outside the contract gives 422, nothing stored), AC-SEC-TEN-03 (body above the limit gives 413; 429 with headers), AC-SEC-TEN-04 (every change and refusal recorded).

## 3. User story
As a QA engineer, I want one test pack that proves access control, input limits, rate limits and audit for every operation of the epic, so that the epic is not released with a hole.

## 4. Architecture
`tests/security/ten/test_security.py` (+ `conftest.py` that reuses the running-API fixture of `tests/contract`). It covers the 18 operations of the epic (API-TEN-01 to 06 including reactivate and cancel-deletion, 09 to 18): no sign-in and wrong tokens (401), the other role (403), another tenant (403 `OUT_OF_SCOPE` or 404 for workspaces), unknown fields (422), bad identifiers (404 or 422), malformed JSON and wrong types (422), an oversized body (413), the standard error shape, and one end-to-end journey of workflows W22 and W23. Only synthetic tenants made through the API are used.

## 5. Out of scope
429 and rate-limit headers (the rate limiter is not wired to the routes); reading the audit trail and security log back through the API (no read operation); the shared seed and reset scripts of S15 (the pack makes and keeps its own synthetic tenants).

## 6. Dependencies
All earlier stories of the epic (R1 to R5).

## 7. Tests carried forward
338 Jest passed, 6 pending; 51 pytest passed, 6 skipped.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner
- A tenant administrator may read the list and the record of its own tenant only (as built in S04); another tenant's record answers 403 `OUT_OF_SCOPE` with a security-log entry.
