# PRD - Sprint S35 (Release R19)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Priority and scheduling (FR-139): priority lanes per tenant or plan, scheduled batch runs and off-peak hours, no starvation, cancel. First sprint of Release R19.

## 2. Goals (acceptance criteria)
AC-PIP-13 (lanes), AC-PIP-14 (timed and off-peak runs), AC-PIP-15 (no starvation), AC-PIP-16 (off-peak is a setting; the window is in the rules with a platform default), with the security criteria AC-SEC-PIP-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide priority and scheduling (WF-05), so that the platform will support priority lanes per tenant or plan.

## 4. Architecture
LLD section 13.5 of PIP. Migration `20261214310000_job_priority` (priority with a check, run_after). New in `libs/tenancy`: `scheduling-rules.ts` (lanes, ageing, dispatch order, off-peak window, `startFor`), `PrioritySchedulingService` (`nextJobs` for workers, `cancelJob`), `repositories/priority-scheduling/*`, in-memory fake; `PredefinedPipelinesService` takes a scheduling port and a clock and sets lane and start on new jobs; jobs show priority and run_after. In the app: controller, DTO, `POST /api/v1/jobs/{job_id}/cancel` (200), right `jobs:cancel`, error JOB_NOT_CANCELLABLE (409).

## 5. Out of scope
Workers, queue, plan table, tenant settings for lane and off-peak hours, console screens.

## 6. Dependencies
Pipelines and jobs (S31 to S34), audit and idempotency (R1).

## 7. Tests carried forward
814 Jest passed; 363 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Lanes by plan and ageing of 10 minutes are suggestions.\n- Off-peak hours are 20:00 to 06:00 UTC until set.\n- A timed run may be up to 30 days ahead.
