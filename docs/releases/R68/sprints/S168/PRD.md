# PRD - Sprint S168 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of the viewer routes: API-REV-14 to API-REV-17 and the viewer theme.

## 2. Goals (acceptance criteria)
AC-SEC-PUB-01 to AC-SEC-PUB-04 on the viewer routes.

## 3. User story
As the product owner, I want the viewer routes proven safe against every caller type and hostile input, so that a published document is read only by those it was published for.

## 4. Architecture
tests/security/pub/test_pub_viewer_security.py, using the running API of the contract tests (conftest.py).

## 5. Out of scope
Rate limiting (429), the client-side viewer.

## 6. Dependencies
US-PUB01-003, US-PUB01-004, US-PUB01-005, US-PUB01-006.

## 7. Tests carried forward
2536 Jest passed; 2484 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
None new.
