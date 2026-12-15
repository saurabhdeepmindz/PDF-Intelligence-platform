# PRD - Sprint S43 (Release R23)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Usage metering, server rules (FR-181): count documents, pages, text recognition pages, AI tokens, storage and calls for each tenant; every count traceable to a source; a re-run job not counted twice. First sprint of Release R23.

## 2. Goals (acceptance criteria)
The rules of FR-181.1 to 181.3 and the security criteria AC-SEC-PADM-16-01 to 04 and AC-SEC-TADM-16-01, 02.

## 3. User story
As a platform administrator, I want usage metering, so that the platform counts what each tenant uses and shows it against the quota.

## 4. Architecture
LLD section 13.3 of USG. Migration `20261214370000_usage_records` (table `usage_records`, one row per source and measure). In `libs/plans-usage`: `metering-rules.ts`, `UsageMeteringService` (`record`, `getUsageSummary`), `repositories/usage-metering/*`, in-memory fake; the quota service shows the use through a port. In the app: controller, DTO, `GET /api/v1/usage/summary`, right usage:read.

## 5. Out of scope
Console screens, the callers that count (workers, intake, AI gateway, storage), usage statements and export, an operation to list the records.

## 6. Dependencies
Plans and quotas (S41, S42), tenants (R1), audit (R1).

## 7. Tests carried forward
972 Jest passed; 456 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Measure names, source kinds and the peak rule for storage are suggestions (blue).\n- Records are kept with the tenant.
