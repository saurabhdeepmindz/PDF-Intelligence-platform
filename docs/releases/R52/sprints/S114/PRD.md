# PRD - Sprint S114 (Release R52)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Confidence and ambiguity flags (STR-08).

## 2. Goals (acceptance criteria)
AC-STR-29 to AC-STR-32.

## 3. User story
As an application developer, I want confidence scores and flags, so that unclear structure is sent to a person.

## 4. Architecture
LLD EPIC-STR-01 section 6.8. Policy structuring/review-flags.ts (no I/O); the output service adds the review; the DTO shows it.

## 5. Out of scope
Review queue; reviewer actions; per-profile scores.

## 6. Dependencies
US-STR01-006, US-STR01-007.

## 7. Tests carried forward
1851 Jest passed; 1525 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: many = more than 25 percent and at least 3 flags; default score 60 percent.
