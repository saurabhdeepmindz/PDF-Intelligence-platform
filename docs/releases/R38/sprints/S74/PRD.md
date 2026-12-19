# PRD - Sprint S74 (Release R38)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Bookmarks and outline: server rules (FR-030). Closes Release R38.

## 2. Goals (acceptance criteria)
AC-OPS-21 to AC-OPS-24 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to read, create and edit the bookmarks of a PDF, or have them generated, so that readers can move around a long document.

## 4. Architecture
LLD EPIC-OPS-01 section 6.6. Rules in outline-rules.ts; OutlineService on OperationSupport; route PUT /documents/{id}/outline.

## 5. Out of scope
The worker that writes bookmarks; generation from the detected structure; reading bookmarks.

## 6. Dependencies
S69 to S73.

## 7. Tests carried forward
1426 Jest passed; 967 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Limits of 500 bookmarks and 6 levels: KCHSL to confirm (blue).
