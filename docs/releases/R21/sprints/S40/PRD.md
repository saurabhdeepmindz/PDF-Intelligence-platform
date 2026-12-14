# PRD - Sprint S40 (Release R21)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Health and status view, server rules (FR-180.1 to 180.4): a health view for the platform administrator and a tenant-scoped view for a tenant administrator, with alerts. First sprint of module ADM (second of Release R21).

## 2. Goals (acceptance criteria)
AC-ADM-12 (health view with queue, failures, status), with the security criteria AC-SEC-PADM-17-01 to 05.

## 3. User story
As a platform administrator, I want a health and status view, so that I see problems with queues and failures before tenants do.

## 4. Architecture
LLD section 13.1 of ADM. Migration `20261214340000_health_snapshots` (table `health_snapshots`). New in `libs/admin-console-api` (alias `@pdf/admin-console-api` added): `health-rules.ts`, `HealthStatusViewService` (`getPlatformHealth`, `recordSnapshot`), `repositories/health-status-view/*`, in-memory fake. In the app: controller, DTO, `GET /api/v1/audit/health`, right health:read.

## 5. Out of scope
Console screens, the scheduler that calls recordSnapshot, the alert channel, queue and worker probes.

## 6. Dependencies
Jobs (S33), audit (R1).

## 7. Tests carried forward
891 Jest passed; 441 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Alert lines and the 7 days of history are suggestions (blue).
- Platform operator A7 is treated like the platform administrator for reading.
