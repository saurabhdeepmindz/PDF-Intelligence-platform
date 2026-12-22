# PRD - Sprint S126 (Release R56)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Security pack of the epic.

## 2. Goals (acceptance criteria)
AC-SEC-RCH-01 to AC-SEC-RCH-04.

## 3. User story
As a QA engineer, I want one test pack that proves access control, input limits and audit for every operation of the epic, so that the epic is not released with a hole.

## 4. Architecture
Test pack tests/security/rch (conftest and one test file), run against the same running API as the contract tests; one new helper services/content-refusal.ts used by the three services.

## 5. Out of scope
Rate-limit 429 checks (not wired); screens.

## 6. Dependencies
US-RCH01-001 to 007.

## 7. Tests carried forward
2033 Jest passed; 1636 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Only synthetic tenants and documents made by the pack are used.
