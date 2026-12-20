# PRD - Sprint S95 (Release R46)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Multi-language and right-to-left text (EXT-08).

## 2. Goals (acceptance criteria)
AC-EXT-29 to AC-EXT-32.

## 3. User story
As an application developer, I want text in Indic, CJK and Arabic scripts extracted correctly with its language, so that mixed documents are handled block by block.

## 4. Architecture
LLD EPIC-EXT-01 section 6.8. A ToUnicode reader, a script and direction module, right-to-left ordering of runs in a line, script, language and direction on every block of both routes.

## 5. Out of scope
Language detection beyond the script; visual-order storage; shaping.

## 6. Dependencies
US-EXT01-001 reader.

## 7. Tests carried forward
1627 Jest passed; 1342 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: a language is named only when the script alone says it.
