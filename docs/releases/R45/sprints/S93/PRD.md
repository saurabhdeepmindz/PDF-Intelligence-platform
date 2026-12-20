# PRD - Sprint S93 (Release R45)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Hyperlink and cross-reference extraction (EXT-06).

## 2. Goals (acceptance criteria)
AC-EXT-22 to AC-EXT-25.

## 3. User story
As an application developer, I want the platform to list the links and references of a PDF, so that they are kept and can be checked.

## 4. Architecture
LLD EPIC-EXT-01 section 6.6. A destination resolver shared with the outline reader, a link reader, a footnote joiner, links in extras and in the layout answer.

## 5. Out of scope
Opening an address; detecting typed addresses.

## 6. Dependencies
US-EXT01-005 outline reader and extras.

## 7. Tests carried forward
1616 Jest passed; 1334 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested for KCHSL: a link to a javascript or file scheme is listed and flagged by its scheme, not removed.
