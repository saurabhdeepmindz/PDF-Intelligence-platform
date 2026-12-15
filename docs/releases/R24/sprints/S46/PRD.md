# PRD - Sprint S46 (Release R24)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of epic USG-01 (US-USG01-009): runs the security cases against every built operation of the epic, so a new route cannot go untested. Second sprint of Release R24.

## 2. Goals (acceptance criteria)
AC-SEC-USG-01 (access), AC-SEC-USG-02 (input), AC-SEC-USG-03 (limits), AC-SEC-USG-04 (audit and no leaks).

## 3. User story
As the product owner, I want the security cases run against every operation of usage, plans, quotas, statements and licences, so that a gap is found before a customer finds it.

## 4. Architecture
Tests only: `tests/security/usg/` (conftest and `test_usg_security.py`), using the running test-mode API of the contract tests.

## 5. Out of scope
Product code changes, 429 (limiter not wired), audit read-back (no operation), screens.

## 6. Dependencies
S41 to S45.

## 7. Tests carried forward
1051 Jest passed; 471 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Synthetic tenants, plans and licences only.
