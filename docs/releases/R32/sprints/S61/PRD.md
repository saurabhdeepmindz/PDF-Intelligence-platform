# PRD - Sprint S61 (Release R32)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
ING security pack (FR ING-01 to ING-10 security criteria). Opens Release R32.

## 2. Goals (acceptance criteria)
AC-SEC-ING-01 to 04 proved on every built operation of the epic.

## 3. User story
As a security reviewer, I want every operation of the epic tested with abuse cases, so that I can show access, validation, limits and audit work.

## 4. Architecture
Pytest pack in tests/security/ing against the running API in test mode, using the helpers of the contract tests; one fix in the documents library field rules.

## 5. Out of scope
429 (rate limiting not wired), environment controls, connectors.

## 6. Dependencies
All ING stories built in S55 to S60.

## 7. Tests carried forward
1325 Jest passed; 721 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- None new.
