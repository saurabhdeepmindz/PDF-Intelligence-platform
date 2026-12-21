# PRD - Sprint S118 (Release R54)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of the epic.

## 2. Goals (acceptance criteria)
AC-SEC-STR-01 to AC-SEC-STR-04.

## 3. User story
As a QA engineer, I want one test pack that proves access control, input limits and audit for every operation of the epic, so that the epic is not released with a hole.

## 4. Architecture
Test pack tests/security/str (conftest and one test file), run against the same running API as the contract tests; one rule changed in structuring/regeneration-rules.ts.

## 5. Out of scope
Rate-limit 429 checks (not wired); screens.

## 6. Dependencies
US-STR01-002 to 011.

## 7. Tests carried forward
1923 Jest passed; 1539 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Only synthetic tenants and documents made by the pack are used.
