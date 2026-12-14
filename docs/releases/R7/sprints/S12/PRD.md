# PRD - Sprint S12 (Release R7)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Application authentication, server side (FR-159): a calling application proves who it is with a key identifier and secret and receives a short-lived token. First story of epic IDN-01; the epic after tenant management in the agreed build order.

## 2. Goals (acceptance criteria)
AC-IDN-01 (refuse a request without valid proof of identity, saying which check failed without revealing secrets), AC-IDN-02 (a key belongs to one tenant, has an optional expiry and optional allowed operations; shown in full once and revocable: the showing and revoking are US-IDN01-009), AC-SEC-LGN-01-01, AC-SEC-LGN-01-02.

## 3. User story
As a platform administrator, I want the platform to authenticate every calling application using an access key or a client credential exchange (SEC-01).

## 4. Architecture
LLD section 6.7. New table `application_keys` (key id, tenant, name, salted scrypt hash of the secret, allowed operations, expiry, revoked, last used). New in `libs/identity`: `application-authentication-rules.ts` (field rules, secret hash and constant-time check), `ApplicationKeysRepository` (read by key id, note use, make), `ApplicationAuthenticationService`; in the app: controller (public), DTO, route, `TestModeApplicationKeys`, an in-memory token issuer stand-in.

Contract: API-ACC-17 `POST /api/v1/access/token`, body `{grant_type: "client_credentials", client_id, client_secret, scope?}`, answer 200 `{access_token, token_type: "Bearer", expires_in: 900, scope}`; `Cache-Control: no-store`.

Design choices (the contract names no body fields; all in section 9):
- Public route. The secret travels only in the body and is never logged, audited or returned.
- A wrong secret and an unknown key give the same 401 `INVALID_CREDENTIALS` (and the same work is done, so timing does not tell them apart). Only after the secret is proved are the reasons named: 401 `KEY_REVOKED`, 401 `KEY_EXPIRED`, 403 `TENANT_UNAVAILABLE` (suspended, deleting or removed tenant), 403 `SCOPE_NOT_ALLOWED` (a right outside the key's allowed operations).
- No `scope` asked means all the key allows; a key with no allowed operations is not narrowed.
- Token life 900 seconds. Every attempt, success or refusal, is audited (action `application.token_issued`); no token is handed out if the audit cannot be written.
- The `Idempotency-Key` header of the contract is not applied: a repeat issues a new token; replaying a stored token would be worse.
- Expiry is compared to an injected clock (tested at the second).

## 5. Out of scope
Making, listing and revoking keys (US-IDN01-009), signing a real token and checking it in the guard (sign-in and session stories), signed requests, rate limit and lock after repeated failures, the console screens.

## 6. Dependencies
Security Baseline (R1: audit writer, validator), tenant management (R2: tenant status).

## 7. Tests carried forward
338 Jest passed, 6 pending; 127 pytest passed, 8 skipped.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Token life of 900 seconds, scrypt for the secret hash, the error codes and the field list are suggestions.
- A stopped tenant's applications get no token.
- The table `application_keys` is named in the HLD data dictionary; its columns here follow the story rules and need confirming.
