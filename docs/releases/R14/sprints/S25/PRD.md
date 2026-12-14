# PRD - Sprint S25 (Release R14)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Structured output enforcement, platform rules (FR-171): the platform requires every AI answer to follow a structure defined for the task, asks the model to repair a wrong answer, limits repairs, and never passes an invalid answer on as valid. First sprint of Release R14. No route of its own.

## 2. Goals (acceptance criteria)
AC-AIG-09 (structure per task), AC-AIG-10 (limited repairs, then failed), AC-AIG-11 (an invalid answer is never passed on).

## 3. User story
As a platform administrator, I want the platform to provide structured output enforcement (AIG-05), so that the platform will require every AI answer to follow a structure defined for the task.

## 4. Architecture
LLD section 13.5 of AIG. New in `libs/tenancy`: `structured-output-rules.ts` (structure language, task structures, answer reader, checker), `StructuredOutputEnforcementPolicy` (judge, next step, repair note; no I/O) and `StructuredOutputEnforcementRules` (the loop, audit). No table, no route.

## 5. Out of scope
The gateway service and its Python step, editing structures through the API, console screens.

## 6. Dependencies
Routing tasks (S23), audit writer (R1).

## 7. Tests carried forward
591 Jest passed; 251 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Two repairs after the first answer, then failed; answers up to 200,000 characters and 8 levels deep are suggestions.\n- One fenced JSON block is accepted; other text around the object is not.
