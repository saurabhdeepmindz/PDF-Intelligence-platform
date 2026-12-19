# PRD - Sprint S78 (Release R40)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
OPS security pack (security criteria of FR-025 to FR-033). Closes Release R40.

## 2. Goals (acceptance criteria)
AC-SEC-OPS-01 to 04 proved on every operation of the epic.

## 3. User story
As a security reviewer, I want every operation of the epic tested with abuse cases, so that I can show access, validation, limits and audit work.

## 4. Architecture
Pytest pack in tests/security/ops against the running API in test mode, using the helpers of the contract tests.

## 5. Out of scope
429 (rate limiting not wired), environment controls, the real worker.

## 6. Dependencies
All OPS stories built in S69 to S77.

## 7. Tests carried forward
1455 Jest passed; 1004 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- None new.
