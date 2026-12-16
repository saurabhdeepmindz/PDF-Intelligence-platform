# PRD - Sprint S47 (Release R25)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Audit trail search and export, server rules (FR-186): immutable trail, searchable by person, item, action and time, one tenant never sees another, export for review. First sprint of Release R25.

## 2. Goals (acceptance criteria)
AC-SEC-PADM-18-01 to 05 and AC-SEC-TADM-18-01 to 05 (access, isolation, plain-text search, audit, repeat-safe).

## 3. User story
As an administrator, I want to search and export the audit trail, so that who did what and when can be shown.

## 4. Architecture
LLD section 13.1 of AUD. Migration `20261215100000_audit_events` (table `audit_events`, update and delete refused by trigger). In `libs/audit-analytics`: `audit-trail-rules.ts`, `AuditTrailService` (`searchAuditEvents`, `createAuditExport`, `buildExport`), `repositories/audit-trail/*` (the store the audit writer uses, plus search), in-memory fake. In the app: controller, DTO, two routes, rights audit:read and audit:export; the running API now writes its audit lines to the database.

## 5. Out of scope
Console screens, the export worker, retention clean-up, chain re-check, analytics.

## 6. Dependencies
Audit writer (R1), export queue.

## 7. Tests carried forward
1051 Jest passed; 519 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Line fields and csv columns are suggestions (blue).\n- The platform administrator may read every tenant.
