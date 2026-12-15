# PRD - Sprint S45 (Release R24)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Usage statements and billing export, server rules (FR-184): monthly statements per tenant, corrections kept apart, export for a billing system. First sprint of Release R24.

## 2. Goals (acceptance criteria)
AC-USG-06 (statement per closed month), AC-USG-07 (export), with the security criteria AC-SEC-USG-01 to 04.

## 3. User story
As a platform administrator, I want usage reports and export, so that use can be billed from fixed monthly statements.

## 4. Architecture
LLD section 13.5 of USG. Migration `20261214390000_usage_statements` (tables `usage_statements` and `usage_adjustments`, update refused by trigger). In `libs/plans-usage`: `statement-rules.ts`, `UsageReportsExportService` (`listStatements`, `createUsageExport`, `buildExport`, `issueStatements`, `addAdjustment`), `repositories/usage-reports-export/*`, in-memory fake, and `breakdown` and `tenantsWithRecords` on the metering repository. In the app: controller, DTO, two routes, rights statements:read and statements:export, errors NO_STATEMENTS and STATEMENT_NOT_FOUND.

## 5. Out of scope
Console screens, the scheduler, the export worker, a route for adjustments, price and invoice making.

## 6. Dependencies
Metering (S43), audit (R1), export queue.

## 7. Tests carried forward
1020 Jest passed; 467 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Statement lines, sources and csv columns are suggestions (blue).\n- Only closed months get a statement.
