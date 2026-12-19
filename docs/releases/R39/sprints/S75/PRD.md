# PRD - Sprint S75 (Release R39)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Flatten and sanitise: server rules (FR-031). Opens Release R39.

## 2. Goals (acceptance criteria)
AC-OPS-25 to AC-OPS-28 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to flatten forms and annotations and remove metadata, scripts and hidden content, so that a document can be shared safely.

## 4. Architecture
LLD EPIC-OPS-01 section 6.7. Rules in flatten-rules.ts; FlattenService on OperationSupport.

## 5. Out of scope
The worker that cleans the file and the report of what was removed.

## 6. Dependencies
S69 to S74.

## 7. Tests carried forward
1436 Jest passed; 977 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Five clean-up actions as named in the contract: KCHSL to confirm the list (blue).
