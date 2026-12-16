# PRD - Sprint S48 (Release R25)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Processing analytics, server rules (FR-186): volumes, rates, average time, text recognition share and AI cost by period, tenant and step. Second sprint of Release R25.

## 2. Goals (acceptance criteria)
AC-AUD-01 (viewable by period, tenant and step), AC-AUD-02 (same counts as usage metering), with AC-SEC-PADM-19-01 to 04.

## 3. User story
As a platform administrator, I want processing analytics, so that I can see how much work is done, how well and how fast.

## 4. Architecture
LLD section 13.2 of AUD. No new table: reads `jobs` and `job_steps` and the usage counts of metering. In `libs/audit-analytics`: `processing-analytics-rules.ts`, `ProcessingAnalyticsService`, `repositories/processing-analytics/*`, in-memory fake. In the app: controller, DTO, `GET /api/v1/audit/analytics/processing`, right analytics:read (platform administrator).

## 5. Out of scope
Console screens, document type grouping, money cost, quality and engagement analytics.

## 6. Dependencies
Jobs (PIP), metering (S43), audit (S47).

## 7. Tests carried forward
1075 Jest passed; 525 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Rates are worked out over ended work (blue).\n- Only the platform administrator reads analytics.
