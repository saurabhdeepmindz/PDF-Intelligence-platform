# PRD - Sprint S20 (Release R11)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of epic IDN-01 (US-IDN01-015): runs the security cases against every operation of the epic, so a new route cannot go untested. Last server-side story of the epic.

## 2. Goals (acceptance criteria)
AC-SEC-IDN-01 (access: sign-in and right needed, own tenant only), AC-SEC-IDN-02 (input: unknown fields, bad identifiers, wrong types refused with the field named), AC-SEC-IDN-03 (size limit 413; 429 waits for the limiter), AC-SEC-IDN-04 (audit read-back waits for the audit story).

## 3. User story
As a QA engineer, I want one pack that checks access, input limits and audit on every operation of the epic, so that the epic can be called secure before the screens are built.

## 4. Architecture
`tests/security/idn/test_idn_security.py` and its `conftest.py` (same running API and client as the contract tests). 14 operations are called as each caller type. No product code is changed.

## 5. Out of scope
Rate limiting (429), audit read-back through the API, the screens, a real identity provider.

## 6. Dependencies
Every server-side story of the epic (S12 to S19).

## 7. Tests carried forward
513 Jest passed; 167 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Test mode gives two caller types (platform administrator A3, tenant administrator A4); the other roles are proven in the service specs of the stories.
