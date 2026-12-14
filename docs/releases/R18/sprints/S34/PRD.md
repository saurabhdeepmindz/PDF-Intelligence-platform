# PRD - Sprint S34 (Release R18)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Error handling and retry (FR-138): automatic retry with growing waits, a failed job is visible with its reason, a failed event, retries as a setting per step and tenant, manual run again. Second sprint of Release R18.

## 2. Goals (acceptance criteria)
AC-PIP-10 (failed with its reason), AC-PIP-11 (failed event), AC-PIP-12 (retries per step and tenant), with the security criteria AC-SEC-PIP-01 to 04.

## 3. User story
As a platform administrator, I want the platform to provide error handling and retry (WF-04), so that the platform will retry a failed step automatically, waiting longer after each attempt.

## 4. Architecture
LLD section 13.4 of PIP. New in `libs/tenancy`: retry rules in `job-rules.ts` (retries, waits, decision, reasons), `ErrorHandlingRetryService` (`recordStepFailure` for workers, `rerunJob`), `repositories/error-handling-retry/*`, in-memory fake. In the app: controller, DTO, `POST /api/v1/jobs/{job_id}/rerun` (202), right `jobs:rerun`, error JOB_NOT_RERUNNABLE (409).

## 5. Out of scope
Workers, the queue, the event channel, the tenant retry setting, processing logs, console screens.

## 6. Dependencies
Jobs (S33), audit and idempotency (R1).

## 7. Tests carried forward
796 Jest passed; 360 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Suggested retries per step and waits as above.\n- The reason for a failure comes from a short list of codes.\n- A platform administrator may run a failed job again.
