# PRD - Sprint S23 (Release R13)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Model routing and fall-back, server rules (FR-169): the platform chooses the AI model for each request by task, tenant or cost tier, switches to a backup when the chosen one fails or is too slow, records which model answered, and lets a tenant forbid fall-back to certain providers. First sprint of Release R13.

## 2. Goals (acceptance criteria)
AC-AIG-06 (record which model answered), AC-AIG-07 (a tenant forbids providers), with AC-AIG-04 now enforced in the router, and the security criteria AC-SEC-AIG-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide model routing and fall-back (AIG-03), so that the platform chooses the AI model for each request by task, tenant or cost tier.

## 4. Architecture
LLD section 13.3 of AIG. New table `ai_routing` (migration `20261214220000_ai_routing`): one row for the platform (rules, time limit) and one row per tenant (forbidden providers), with database checks. New in `libs/tenancy`: `ai-routing-rules.ts`, `ModelRoutingFallbackService`, `repositories/model-routing-fallback/*`, in-memory fake, and `ModelRouter` (library). In the app: controller, DTO, `GET` and `PUT /api/v1/ai/routing`, rights `routing:read` and `routing:write` for both administrators.

## 5. Out of scope
The AI gateway service that calls the router, the model catalogue, usage records, rate limiting (429), console screens.

## 6. Dependencies
AI providers (S21), private models gate (S22), tenant settings (S06), audit and idempotency (R1).

## 7. Tests carried forward
546 Jest passed; 240 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Tasks (structure, summarise, extract, classify, answer), cost tiers (economy, standard, premium), at most 20 rules, 4 providers in a chain, 50 forbidden providers and a time limit of 5 to 120 seconds (30 default) are suggestions.\n- The platform administrator owns the rules; a tenant administrator owns only its forbidden list.
