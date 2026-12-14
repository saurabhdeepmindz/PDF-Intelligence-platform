# PRD - Sprint S21 (Release R12)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Multi-provider support, server rules (FR-167): the platform reaches AI providers through one common interface; a platform administrator manages the providers (list, register, change, remove, test). First story of epic AIG-01 and first sprint of Release R12. Built on stand-ins: the real provider call belongs to the AI gateway service.

## 2. Goals (acceptance criteria)
AC-AIG-01 (the common interface; plug-in connectors), AC-AIG-02 (errors reported in one common form: ok, unreachable, refused), AC-AIG-03 (credentials stored securely, never shown in full), and the security criteria AC-SEC-PADM-10-01 to 05.

## 3. User story
As a platform administrator, I want the platform to provide multi-provider support (AIG-01), so that the platform reaches all AI providers through one common interface.

## 4. Architecture
LLD section 13.1 of AIG. New table `ai_providers` (migration `20261214210000_ai_providers`). New in `libs/tenancy`: `ai-provider-rules.ts` (fields, kinds, connectors, address rules), `MultiProviderSupportService`, `repositories/multi-provider-support/*`, in-memory fake. In the app: controller, DTO, five routes under `/api/v1/ai/providers`, rights `ai:read` and `ai:manage` (platform administrator), errors PROVIDER_NOT_FOUND (404), PROVIDER_NAME_TAKEN and PROVIDER_LIMIT_REACHED (422), and a test-mode probe stand-in.

## 5. Out of scope
The real call to a provider (AI gateway service), models and prices, routing, tenant-held providers, rate limiting (429), console screens.

## 6. Dependencies
The key service port (S09), the access guard and rights (R1, S13), idempotency and audit (R1).

## 7. Tests carried forward
513 Jest passed; 228 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The limit of 50 providers, the three connectors, the 10 second test limit and the name rules are suggestions.\n- Providers are platform-wide in this build.
