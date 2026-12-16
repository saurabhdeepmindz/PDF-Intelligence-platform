# PRD - Sprint S52 (Release R27)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Versions and rate-limit information, server rules (FR-149, FR-151). Second sprint of Release R27.

## 2. Goals (acceptance criteria)
AC-DEV-25, AC-DEV-26, AC-DEV-31 to AC-DEV-33 with AC-SEC criteria.

## 3. User story
As a developer or administrator, I want to see the API versions and my request limits, so that I know when a version ends and how fast I may call.

## 4. Architecture
LLD sections 6.9, 6.11 and 13.2 of DEV. Two small services in libs/developer without tables; limits read from the quotas service; two controllers, two DTOs, two routes, right developer:read.

## 5. Out of scope
Screens, applying the limit to calls, storing repeat answers.

## 6. Dependencies
Quotas and limits (USG, S4x), tenant check.

## 7. Tests carried forward
1130 Jest passed; 582 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Notice 12 months, repeat window 24 h (blue).
