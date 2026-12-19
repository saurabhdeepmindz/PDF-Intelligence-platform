# PRD - Sprint S68 (Release R35)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
VAL security pack (FR VAL-01 to VAL-07 security criteria). Closes Release R35.

## 2. Goals (acceptance criteria)
AC-SEC-VAL-01 to 04 proved on every operation of the epic.

## 3. User story
As a security reviewer, I want every operation of the epic tested with abuse cases, so that I can show access, validation, limits and audit work.

## 4. Architecture
Pytest pack in tests/security/val against the running API in test mode, using the helpers of the contract tests.

## 5. Out of scope
429 (rate limiting not wired), environment controls, the real scanner and parser.

## 6. Dependencies
All VAL stories built in S62 to S67.

## 7. Tests carried forward
1372 Jest passed; 860 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- None new.
