# PRD - Sprint S09 (Release R5)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Bring-your-own keys and models, server side (FR-157.1 to FR-157.4): a tenant can supply its own data-encryption key and its own AI provider keys; the keys are stored safely, shown only masked, never logged; a key can be withdrawn and the answer says what becomes unavailable.

## 2. Goals (acceptance criteria)
AC-TEN-15 (keys stored securely, shown masked, never logged), AC-TEN-16 (withdrawal allowed and states the impact), AC-SEC-TEN-01 to 04.

## 3. User story
As a platform administrator, I want a tenant to bring its own keys and models (TEN-06), so that the tenant keeps control of its data and its AI providers.

## 4. Architecture
LLD section 6.9. New table `tenant_keys` (references only: `key_ref`, purpose, origin, provider, rotation time, who and when). New: `key-rules.ts`, `TenantKeysRepository` (contract, PostgreSQL class), `KeyServicePort` (where key material goes), `BringYourOwnKeysModelsService`, controller, DTO, one route, `InMemoryKeyService` stand-in for test mode.

Contract: API-TEN-13 `PUT /tenants/{tenant_id}/encryption-keys`, body `{ "purpose": "data"|"provider", "action": "set"|"withdraw", "provider"?: text, "key"?: text }`, answer 200 with `{purpose, provider, origin, status: set|rotated|withdrawn, key_ref_masked, rotated_at, impact}`.

Design choices (the contract names no body fields; all in section 9):
- Platform administrator only, right `tenant:keys`. The key travels only in the body, never in the address.
- Test check is form only: a data key is base64 of exactly 32 bytes; a provider key has at least 20 characters. No call goes to the provider.
- Key material goes to the key service; the database keeps only a reference; answers and audit entries carry `****` plus the last four characters of the reference.
- Setting the same purpose again is a rotation: the new key is stored first, the reference row replaced in the transaction with its audit entry, and the old key removed from the key service after commit. If saving or auditing fails, the new key is removed again.
- Withdrawal removes the row and the key; the tenant falls back to the platform-held keys; the answer says what becomes unavailable. Withdrawing a key that is not held gives 404.
- Platform-held keys remain the default (HLD: customer keys later).

## 5. Out of scope
The real key service (KMS), a live check of a provider key, re-encryption of existing data after a key change, self-service by the tenant administrator, the console screen (US-TEN01-003).

## 6. Dependencies
Tenant onboarding (R2), data isolation (R3 S05), audit (R1).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S08 | US-PLT00-001 to 006, US-TEN01-004 to 008 | 298 Jest passed, 6 pending; 39 pytest passed, 4 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Key formats, the 20-character provider minimum and the wording of the withdrawal impact are ours.
- The `provider` column on `tenant_keys` is an addition to the LLD table; please confirm.
- A platform administrator acts for the tenant until the tenant-administrator self-service is decided.
- Whether keys can be brought at all in the first release is for KCHSL to confirm (HLD says later).
