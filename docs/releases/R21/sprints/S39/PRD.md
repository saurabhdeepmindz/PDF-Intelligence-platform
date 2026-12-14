# PRD - Sprint S39 (Release R21)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of epic PIP-01 (US-PIP01-013): runs the security cases against every built operation of the epic, so a new route cannot go untested. First sprint of Release R21.

## 2. Goals (acceptance criteria)
AC-SEC-PIP-01 (access: sign-in and right needed, own tenant only), AC-SEC-PIP-02 (input: unknown fields, bad identifiers, wrong types refused with the field named), AC-SEC-PIP-03 (size limit 413; 429 waits for the limiter), AC-SEC-PIP-04 (audit read-back waits for the audit story).

## 3. User story
As a QA engineer, I want one pack that checks access, input limits and audit on every operation of the epic, so that the epic can be called secure before the screens are built.

## 4. Architecture
`tests/security/pip/test_pip_security.py` and its `conftest.py` (same running API and client as the contract tests). 12 operations are called as each caller type. No product code is changed.

## 5. Out of scope
Rate limiting (429), audit read-back through the API, processing profiles (API-PIP-06), the screens, workers.

## 6. Dependencies
Every server-side story of the epic (S31 to S38).

## 7. Tests carried forward
891 Jest passed; 381 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Test mode gives two caller types (platform administrator A3, tenant administrator A4); the other roles are proven in the service specs of the stories.\n- The pack makes a queued job of its own for each test, so cancel and rerun do not use each other up.
