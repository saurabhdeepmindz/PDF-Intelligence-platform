# PRD - Sprint S29 (Release R16)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Guardrails, server rules (FR-175): the platform filters content sent to and returned from the AI by rules set for the tenant, protects against instructions hidden in document text, offers masking of personal data before text goes to a provider, and records each guardrail action and flags the document for human review. First sprint of Release R16.

## 2. Goals (acceptance criteria)
AC-AIG-20 (hidden instructions cannot change the AI), AC-AIG-21 (masking of personal data before text leaves the platform), AC-AIG-22 (each action recorded and the document flagged), with the security criteria AC-SEC-AIG-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide guardrails (AIG-09), so that the platform will filter content sent to and returned from the AI according to rules set for the tenant.

## 4. Architecture
LLD section 13.9 of AIG. New table `guardrail_settings` (migration `20261214270000_guardrails`): one row for the platform and one per tenant. New in `libs/tenancy`: `guardrail-rules.ts` (checks, change, how platform and tenant settings combine), `GuardrailsPolicy` (masking, hidden instructions, filters, the decision), `GuardrailsService` (get, set, `checkText`), `repositories/guardrails/*`, in-memory fake. In the app: controller, DTO, `GET` and `PUT /api/v1/ai/guardrails`, rights `guardrails:read` and `guardrails:write` for both administrators.

## 5. Out of scope
The gateway that calls `checkText`, the Python step, the review queue, console screens.

## 6. Dependencies
Audit and idempotency (R1), tenant status (R1), the platform and tenant administrator roles.

## 7. Tests carried forward
675 Jest passed; 268 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Four kinds of content and four kinds of personal detail, a fixed small word list, texts up to 500,000 characters are suggestions.\n- The platform setting is a floor; a tenant can only add; block beats flag.\n- Masking and the search for hidden instructions apply to text going to the AI; filters apply both ways.
