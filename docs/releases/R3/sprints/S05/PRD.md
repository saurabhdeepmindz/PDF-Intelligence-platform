# PRD - Sprint S05 (Release R3)

**Written 14 Dec 2026 by /prd. Draft; dates are filled at sprint planning.**

## 1. Overview
The platform rules of data isolation (FR-153.1 to FR-153.4): each tenant's documents, outputs, search indexes, logs and cache keys are kept apart; every request is tied to one tenant; search, comparison and AI draw only on the requesting tenant's content; every refused cross-tenant attempt is recorded in the audit trail.

## 2. Goals (acceptance criteria)
AC-TEN-03, AC-TEN-04, AC-TEN-05, AC-TEN-06. The story has no route of its own: the rules run inside the operations of other stories, so Task 3 uses them inside tenant read (US-TEN01-004).

## 3. User story
As a platform administrator, I want the platform to provide data isolation (TEN-02), so that the platform will keep the documents, outputs, search indexes and logs of each tenant separate from those of every other tenant.

## 4. Architecture
LLD `docs/modules/TEN/lld/EPIC-TEN-01/` section for US-TEN01-005: `DataIsolationPolicy` (pure decisions, no I/O) and `DataIsolationRules` (one method per requirement, writes the audit entry). They reuse `TenantScopeFilter` (index alias, cache key) and the audit writer of the Security Baseline; nothing is rebuilt.

## 5. Out of scope
Documents, search and AI routes themselves (other modules): the rules are ready for them; enforcement in those operations comes with their stories. Per-tenant keys (US-TEN01-009), isolation tiers (US-TEN01-008).

## 6. Dependencies
Security Baseline classes (Release R1), tenant onboarding (Release R2). Contract tests need the API of Release R2 (test mode).

## 7. Tests carried forward
| Sprint | Story | Test cases | Where they run |
|---|---|---|---|
| S01 to S04 | US-PLT00-001 to 006, US-TEN01-004 | 183 Jest passed, 6 pending; 11 contract tests, 1 skipped | `cd backend && npx jest` (with `TEST_DATABASE_URL`); `python -m pytest` |
