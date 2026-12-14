# PRD - Sprint S38 (Release R20)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Processing logs, server rules (FR-142): a step-by-step log for each document; each line has step, start and end, result and error; available to tenant administrators and platform support; kept for a period set per tenant; read only. Second sprint of Release R20.

## 2. Goals (acceptance criteria)
AC-PIP-24 (lines carry step, times, result, error), AC-PIP-25 (tenant administrators and support), AC-PIP-26 (kept for a period per tenant, read only), with the security criteria AC-SEC-PIP-01 to 04.

## 3. User story
As a tenant administrator, I want the platform to provide processing logs (WF-08), so that I can see step by step what happened to a document.

## 4. Architecture
LLD section 13.8 of PIP. Migration `20261214330000_job_logs` (table `job_logs` with checks on event, result and attempt, removed with the job). New in `libs/tenancy`: `log-rules.ts` (events, results, keeping time, list questions), `ProcessingLogsService` (`listLogs`, `record`, `purgeExpired`), `repositories/processing-logs/*`, in-memory fake; the retry and cancel services take an optional log port. In the app: controller, DTO, `GET /api/v1/jobs/{job_id}/logs`, right jobs:read.

## 5. Out of scope
Workers, the tenant setting for the keeping time, the scheduled purge, a support role, console screens.

## 6. Dependencies
Jobs (S33), retry (S34), cancel (S35), audit (R1).

## 7. Tests carried forward
876 Jest passed; 376 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Keeping time 90 days by default, 7 to 3650 allowed.\n- Platform support is the platform administrator role.\n- Up to 200 lines per page, 50 by default.
