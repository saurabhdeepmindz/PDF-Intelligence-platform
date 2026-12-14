# PRD - Sprint S33 (Release R18)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Asynchronous job processing, reading side (FR-137): every run is a job with steps; callers can see state, progress and the steps' tries and limits; a failed job knows where to continue. First sprint of Release R18.

## 2. Goals (acceptance criteria)
AC-PIP-07 (progress visible), AC-PIP-08 (time limit per step), AC-PIP-09 (restart from the failed step: the point is shown), with the security criteria AC-SEC-PADM-14-01 to 03 and AC-SEC-TADM-14-01 to 03.

## 3. User story
As a platform administrator, I want asynchronous job processing with a queue, so that long-running work does not block callers.

## 4. Architecture
LLD section 13.3 of PIP. Migration `20261214300000_job_step_attempts` (tries and error code per step). New in `libs/tenancy`: `job-rules.ts` (states, progress, restart point, time limits, list questions), `AsynchronousJobProcessingService` (list, get), `repositories/asynchronous-job-processing/*`, in-memory fake. In the app: controller, DTO, `GET /api/v1/jobs`, `GET /api/v1/jobs/{job_id}`, right `jobs:read`, error JOB_NOT_FOUND (404).

## 5. Out of scope
Queue, workers, retry, rerun, cancel, priority, logs, the Python steps, console screens.

## 6. Dependencies
Pipelines and runs (S31, S32), audit (R1).

## 7. Tests carried forward
776 Jest passed; 354 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Progress is the share of done or skipped steps, rounded down.\n- Default step limits are suggestions; the tenant may set its own later.\n- A platform administrator may read all tenants' jobs.
