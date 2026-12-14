# PRD - Sprint S37 (Release R20)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Conditional routing, server rules (FR-141): route a document by its type, confidence or tenant rules; low confidence goes to review; a rule is a simple condition and an action and can be tried before use; the route and the reason are recorded. First sprint of Release R20.

## 2. Goals (acceptance criteria)
AC-PIP-21 (low confidence to review), AC-PIP-22 (simple rule, testable before use), AC-PIP-23 (route and reason recorded), with the security criteria AC-SEC-PIP-01 to 04.

## 3. User story
As a tenant administrator, I want the platform to provide conditional routing (WF-07), so that documents go along different paths by type, confidence or my own rules.

## 4. Architecture
LLD section 13.7 of PIP. Migration `20261214320000_routing_rules` (table `pipeline_routing_rules`: rules as a list of at most 20, version, with checks). New in `libs/tenancy`: `routing-rules.ts` (rule shape and checks, `evaluate`, low-confidence line), `ConditionalRoutingService` (`getRules`, `setRules`, `routeFor` for workers), `repositories/conditional-routing/*`, in-memory fake `in-memory-route-rules.ts`. In the app: controller, DTO, `GET` and `PUT /api/v1/pipelines/{pipeline_id}/routing-rules`, existing rights pipelines:read and pipelines:configure.

## 5. Out of scope
Workers, the document record of the route, processing logs, console screens.

## 6. Dependencies
Pipelines (S31, S32), audit and idempotency (R1).

## 7. Tests carried forward
850 Jest passed; 369 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Up to 20 rules per pipeline; the first rule that fits decides.\n- Low confidence is below 0.6.\n- Only tenant administrators change rules.
