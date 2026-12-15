# PRD - Sprint S42 (Release R22)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Quotas and limits, server rules (FR-182): soft limits warn, hard limits stop new use, the tenant is told which limit and how to raise it, accepted work finishes. Second sprint of Release R22.

## 2. Goals (acceptance criteria)
AC-USG-03 (the refusal names the limit and how to raise it), AC-USG-04 (accepted work finishes), with the security criteria AC-SEC-USG-01 to 04.

## 3. User story
As a platform administrator, I want quotas and limits per tenant, so that no tenant uses more than its plan allows and each is told before it is stopped.

## 4. Architecture
LLD section 13.2 of USG. Migration `20261214360000_tenant_quotas` (table `tenant_quotas`, removed with the tenant). In `libs/plans-usage`: `quota-rules.ts`, `QuotasLimitsService` (`getTenantQuota`, `setTenantQuota`, `checkUse`), `repositories/quotas-limits/*`, in-memory fake. In the app: controller, DTO, `GET` and `PUT /api/v1/usage/tenants/{tenant_id}/quota`, rights quota:read and quota:write, error `LIMIT_REACHED` with the way to raise it.

## 5. Out of scope
Console screens, counting the use (metering), calling the check from the intake, the warning channel, a tenant changing its own limits.

## 6. Dependencies
Plans (S41), tenants (R1), audit (R1).

## 7. Tests carried forward
942 Jest passed; 451 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Soft limit default 80 percent is a suggestion (blue).\n- Only the platform administrator writes limits.
