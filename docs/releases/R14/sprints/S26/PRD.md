# PRD - Sprint S26 (Release R14)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Token and cost tracking, server rules (FR-172): the platform records the tokens and cost of every AI call, totals them by call, document, tenant and feature, uses a price table with a start date for each price, and passes cost figures to usage metering. Second sprint of Release R14.

## 2. Goals (acceptance criteria)
AC-AIG-12 (price table with start dates), AC-AIG-13 (cost passed to usage metering), with the figures of FR-172.1 and FR-172.2 and the security criteria AC-SEC-PADM-12-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide token & cost tracking (AIG-06), so that the platform will record the tokens used and the cost of every AI call.

## 4. Architecture
LLD section 13.6 of AIG. New tables `price_tables` and `ai_calls` (migration `20261214240000_ai_cost`). New in `libs/tenancy`: `ai-cost-rules.ts`, `TokenCostTrackingService` (getAiCost, recordCall, addPrice), `repositories/token-cost-tracking/*`, in-memory fake. In the app: controller, DTO, `GET /api/v1/ai/cost` with the existing right `ai:read`.

## 5. Out of scope
The gateway that records calls, the usage module, a route to maintain prices, console screens, other currencies.

## 6. Dependencies
AI providers (S21), routing tasks (S23), audit (R1).

## 7. Tests carried forward
607 Jest passed; 251 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Prices are whole micro-rupees per one million tokens; costs are rounded half up to a micro-rupee.\n- A range of at most 366 days, at most 200 groups and 100 calls per page are suggestions.\n- Only the platform administrator reads the figures (the contract names the platform administrator).
