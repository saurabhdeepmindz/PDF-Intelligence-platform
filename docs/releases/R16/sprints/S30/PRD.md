# PRD - Sprint S30 (Release R16)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of epic AIG-01 (US-AIG01-013): runs the security cases against every operation of the epic, so a new route cannot go untested. Last server-side story of the epic. Second sprint of Release R16.

## 2. Goals (acceptance criteria)
AC-SEC-AIG-01 (access: sign-in and right needed, own tenant only), AC-SEC-AIG-02 (input: unknown fields, bad identifiers, wrong types refused with the field named), AC-SEC-AIG-03 (size limit 413; 429 waits for the limiter), AC-SEC-AIG-04 (audit read-back waits for the audit story).

## 3. User story
As a QA engineer, I want one pack that checks access, input limits and audit on every operation of the epic, so that the epic can be called secure before the screens are built.

## 4. Architecture
`tests/security/aig/test_aig_security.py` and its `conftest.py` (same running API and client as the contract tests). 16 operations are called as each caller type. No product code is changed.

## 5. Out of scope
Rate limiting (429), audit read-back through the API, the screens, real calls to providers.

## 6. Dependencies
Every server-side story of the epic (S21 to S29).

## 7. Tests carried forward
714 Jest passed; 272 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Test mode gives two caller types (platform administrator A3, tenant administrator A4); the other roles are proven in the service specs of the stories.\n- The pack makes one provider and removes it at the end; platform prompts cannot be removed, so it makes few, with unique document types.
