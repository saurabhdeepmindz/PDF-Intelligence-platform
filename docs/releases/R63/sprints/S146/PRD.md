# PRD - Sprint S146 (Release R63)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Structure-aware comparison (CMP-02) as a rule inside API-DOC-32.

## 2. Goals (acceptance criteria)
AC-CMP-06 to AC-CMP-09.

## 3. User story
As an application developer, I want sections matched by content, so that a moved or renumbered section is not shown as deleted and added.

## 4. Architecture
LLD EPIC-CMP-01 section 6.2. compare/structure (sections from the headings), compare/match-sections (matching, moved, score), the service builds the layout and headings of each version.

## 5. Out of scope
The AI summary, carried feedback, the visual comparison.

## 6. Dependencies
US-CMP01-001; layout analysis and heading detection (STR).

## 7. Tests carried forward
2211 Jest passed; 2112 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: half of the words in common; doubtful below 0.8.
