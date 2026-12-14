# PRD - Sprint S16 (Release R9)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
User identity federation, server side (FR-160): the platform lets a tenant set up single sign-on, says who the caller is, and accepts an identity token passed through from the host application only when it is correctly signed, not expired and issued for the right tenant. Fifth story of epic IDN-01; owns API-ACC-15, 16 and 18.

## 2. Goals (acceptance criteria)
AC-SEC-PADM-08-01 to 08-07 and AC-SEC-TADM-08-01 to 08-07 (access, tenant scope, hostile text, audit, repeat, outside-address safety); the story rules on token acceptance and the recording of each sign-in.

## 3. User story
As a platform administrator, I want the platform to accept users signed in to the host application by passing their identity token through (SEC-02).

## 4. Architecture
LLD section 6.8. New table `security_settings` (one row per tenant; migration `20261214180000_security_settings`; the database refuses a sign-in switched on without issuer, audience and key address). New in `libs/identity`: `security-settings-rules.ts`, `identity-token-rules.ts`, `SecuritySettingsRepository`, `SecuritySettingsService`, `CurrentUserService`, `IdentityTokenService`; in the app: controller, DTO, three routes.

Contract: API-ACC-18 `GET /api/v1/access/me` (right `session:read`), API-ACC-15 `GET /api/v1/access/security-settings` (`access:read`), API-ACC-16 `PUT` (`access:manage`, optional `Idempotency-Key`). Settings fields: `sso_method` (none or oidc), `issuer`, `audience`, `jwks_uri`, `access_token_minutes` (5 to 60), `session_max_hours` (1 to 24); only fields sent change.

Design choices (section 9): outside addresses must be https, name a public host (no machine address, no inside name, no password, port or fragment); a token is accepted only with RS256, a key found at the tenant's key address, a matching signature, issuer, audience, subject and times (one minute of clock slack, injected clock); every attempt is audited as `sign_in` with the method and reason code and never the token; a platform administrator has no own tenant (403 on settings; `me` answers with role A3 and no tenant roles); a session with no user record is shown as Tenant Admin, as in the rights check of access control.

## 5. Out of scope
A real fetcher of the key set (time limit, allow list), SAML, the route that takes a token and opens a session (session story), signing tokens, 429, console screens.

## 6. Dependencies
Role-based access control (S13), host role map (S15) for the roles a token's host roles give, tenant management (R2).

## 7. Tests carried forward
418 Jest passed; 153 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- OIDC with RS256 is the first method; the real choice waits for KCHSL (CQ-01). Limits (5 to 60 minutes, 1 to 24 hours) and defaults (15, 8) are suggestions.
- `session:read` is a new right held by every signed-in person; the table `security_settings` is named in the HLD data dictionary, the columns are ours.
