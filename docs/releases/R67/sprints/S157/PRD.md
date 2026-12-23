# PRD - Sprint S157 (Release R67)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Source verification (REV-07), the platform rule: source region per section, no wrong place.

## 2. Goals (acceptance criteria)
AC-REV-30 to AC-REV-33.

## 3. User story
As a reviewer, I want to see the source region of each section, so that I can check it against the original page.

## 4. Architecture
LLD EPIC-REV-01 section 6.7. review/source-region (verifiedSource, sourceStatus), used when the draft is built and when the answer is made.

## 5. Out of scope
The highlight and the screen.

## 6. Dependencies
US-REV01-001.

## 7. Tests carried forward
2381 Jest passed; 2238 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: a split part keeps the whole old region.
