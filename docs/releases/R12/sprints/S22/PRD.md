# PRD - Sprint S22 (Release R12)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
On-premise and private models, platform rules (FR-168): the platform runs with self-hosted models instead of outside providers; a self-hosted model is registered like any other provider; a tenant set to private models only never causes an outside network call; an administrator is told which features are less capable. No route of its own. Second sprint of Release R12.

## 2. Goals (acceptance criteria)
AC-AIG-04 (no outside call for a private-only tenant), AC-AIG-05 (tell which features are less capable), with the security criteria AC-SEC-PADM-10-01 and 03.

## 3. User story
As a platform administrator, I want the platform to provide on-premise / private models (AIG-02), so that the platform will run with self-hosted open-weight models in place of outside providers.

## 4. Architecture
LLD section 13.2 of AIG. New tenant setting `ai_private_models_only` (stored with the limits of the tenant settings, no migration; shown as `settings.ai.private_models_only`). New in `libs/tenancy`: `policies/on-premise-private-models.policy.ts` (pure decisions) and `services/on-premise-private-models.rules.ts` (reads the setting each time, audits refusals, fails closed). Self-hosted models are registered through S21 (`kind` local, connector openai_compatible). Shared validator: a field sent as null is now refused.

## 5. Out of scope
The calls that use the gate (routing and the AI gateway service), the model catalogue with real capabilities, console screens.

## 6. Dependencies
AI providers (S21), tenant settings (S06), audit (R1).

## 7. Tests carried forward
534 Jest passed; 236 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- The default is no (outside providers allowed); the four capability notes and the 32000 token limit are suggestions.
