# PRD - Sprint S147 (Release R64)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
AI change summary (CMP-03) as a rule inside API-DOC-32.

## 2. Goals (acceptance criteria)
AC-CMP-10 to AC-CMP-13.

## 3. User story
As an application developer, I want a short summary of the material changes, so that a reader sees what matters without reading every difference.

## 4. Architecture
LLD EPIC-CMP-01 section 6.3. compare/summary-model (port and stand-in), compare/change-summary (brief, support check, marking), the service asks after the sections are matched.

## 5. Out of scope
Approving a summary, a real model, carried feedback, the visual comparison.

## 6. Dependencies
US-CMP01-001 and US-CMP01-002.

## 7. Tests carried forward
2224 Jest passed; 2115 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: at most 12 statements; rights documents:read.
