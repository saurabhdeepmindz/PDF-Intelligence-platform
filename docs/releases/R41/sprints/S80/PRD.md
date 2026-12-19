# PRD - Sprint S80 (Release R41)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Document metadata catalogue: server rules (FR-018). Continues Release R41.

## 2. Goals (acceptance criteria)
AC-DOC-06 to AC-DOC-10 with AC-SEC-DOC-01, 02, 04.

## 3. User story
As a tenant administrator, I want to list, search and open my documents with their metadata and history, so that I can find and check any document.

## 4. Architecture
LLD EPIC-DOC-01 section 6.4. catalogue-rules.ts (sorts, cursor, validation), a catalogue repository (keyset pages), DocumentCatalogueService, two routes.

## 5. Out of scope
Per-document rights; date filters; the screen (US-DOC01-001).

## 6. Dependencies
US-DOC01-003; the upload stories.

## 7. Tests carried forward
1465 Jest passed; 1152 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Page size 25 by default and 100 at most; the extra query q: KCHSL to confirm (blue).
