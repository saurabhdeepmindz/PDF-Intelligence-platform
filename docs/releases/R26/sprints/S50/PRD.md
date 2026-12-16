# PRD - Sprint S50 (Release R26)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Corrections of usage statements, server rules (FR-184.3): a correction is a separate adjustment, never a change of the statement. Second sprint of Release R26.

## 2. Goals (acceptance criteria)
AC-USG-10 (adjustment kept next to the statement with who and when) with AC-SEC-USG-01 to 04.

## 3. User story
As a platform administrator, I want to correct an issued usage statement by an adjustment, so that a wrong count can be put right without changing the statement.

## 4. Architecture
LLD section 6.10 and 13.7 of USG. No new table (`usage_adjustments` of S45). The use case `addAdjustment` of `UsageReportsExportService` is now repeat-safe and refuses unknown fields; controller method, DTO reuse, route, right statements:adjust.

## 5. Out of scope
Console screen for corrections, removing an adjustment, changing a statement.

## 6. Dependencies
Usage statements (S45).

## 7. Tests carried forward
1094 Jest passed; 566 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Only the platform administrator corrects statements (blue).
