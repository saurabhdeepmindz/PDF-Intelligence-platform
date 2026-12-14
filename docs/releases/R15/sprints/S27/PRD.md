# PRD - Sprint S27 (Release R15)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Caching, platform rules (FR-173): the platform reuses an earlier result when the same instruction, model and input appear again, never across tenants, expiring after a period set per tenant, never after a prompt or model change, and marks reused results. First sprint of Release R15. No route of its own.

## 2. Goals (acceptance criteria)
AC-AIG-14 (never across tenants), AC-AIG-15 (expires after the tenant period; a prompt or model change prevents reuse), AC-AIG-16 (reused results are marked).

## 3. User story
As a platform administrator, I want the platform to provide caching (AIG-07), so that the platform will reuse an earlier result when the same instruction, model and input appear again.

## 4. Architecture
LLD section 13.7 of AIG. New table `ai_cache` (migration `20261214250000_ai_cache`, tenant-scoped, unique per tenant and key, cascade with the tenant). New in `libs/tenancy`: `ai-cache-rules.ts`, `CachingPolicy`, `CachingRules`, `repositories/caching/*`, in-memory fake. New tenant setting `ai_cache_hours` (stored with the other limits, no table change).

## 5. Out of scope
The gateway service and its Python step, the scheduled purge, console screens.

## 6. Dependencies
Tenant settings (S06), prompt versions (S24), structured output (S25: only a valid answer is kept), cost records (S26: the cached mark).

## 7. Tests carried forward
625 Jest passed; 256 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Reuse lasts 24 hours by default, 0 to 720 by tenant choice; a result up to 1 MB is kept; the key is a SHA-256 of tenant, task, prompt, prompt version, model and input.\n- The stored entry holds the result only, never the input text.
