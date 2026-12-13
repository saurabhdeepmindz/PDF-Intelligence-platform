# PRD - Sprint S03 (Release R2)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## 1. Overview
First product story on top of the Security Baseline: the server rules of tenant onboarding. A platform administrator can create, list, read, suspend and reactivate a tenant and ask for it to be deleted after a waiting period, through the API.

## 2. Goals (acceptance criteria)
AC-TEN-01 (unique tenant identifier on every record), AC-TEN-02 (deletion after a waiting period, recorded in the audit trail), AC-SEC-PADM-04-01 to 07.

## 3. User story
As a platform administrator, I want the platform to provide tenant onboarding (TEN-01), so that I can create, configure, suspend and delete a tenant through the console and the API.

## 4. Architecture
LLD `docs/modules/TEN/lld/EPIC-TEN-01-tenant-management/` section for US-TEN01-004; controller to service to repository (abstract; only `database.ts` imports Prisma). Contracts API-TEN-01, 02, 03, 05, 06, 07, 08 in `docs/openapi/platform-api.v1.json`. The tenants table is in the HLD data dictionary.

## 5. Out of scope
Screens (US-TEN01-001 to 003), configuration, sub-tenants, isolation tiers, bring-your-own keys, data residency (US-TEN01-006 to 010), the integration story 011. The actual removal job after the waiting period (event-worker) is a later story.

## 6. Dependencies
Security Baseline classes (built, Release R1). New and not in the LLD: a database layer (Prisma, migration, test database); Task 1 builds it. Contract tests need pytest and a running API: the owner decides whether to install pytest (the sprint uses `unittest` where it can).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01, S02 | US-PLT00-001 to 006 | 86 passed, 6 pending (see S02 summary), 9 Python | `cd backend && npx jest`; `python -m unittest scripts.test_dependency_scan` |
