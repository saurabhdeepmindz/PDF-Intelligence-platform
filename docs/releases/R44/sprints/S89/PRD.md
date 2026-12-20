# PRD - Sprint S89 (Release R44)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Font and style signals: platform rules (EXT-03).

## 2. Goals (acceptance criteria)
AC-EXT-10 to AC-EXT-13.

## 3. User story
As an application developer, I want the platform to provide font and style signals, so that the size, weight and style of each piece of text are captured.

## 4. Architecture
LLD EPIC-EXT-01 section 6.3. The reader captures the signals; a policy finds the body size and the cues; a rules class adds them to a page; the text route returns them.

## 5. Out of scope
Heading detection itself (US-EXT01-002).

## 6. Dependencies
US-EXT01-001.

## 7. Tests carried forward
1586 Jest passed; 1324 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Cues are given for every block; the layout story decides what is a heading.
