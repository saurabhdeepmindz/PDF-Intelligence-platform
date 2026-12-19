# PRD - Sprint S77 (Release R40)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Thumbnails and page rendering: server rules (FR-033). Opens Release R40.

## 2. Goals (acceptance criteria)
AC-OPS-33 to AC-OPS-36 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want page pictures and thumbnails in the format and resolution I choose, so that a screen can show a document without opening the PDF.

## 4. Architecture
LLD EPIC-OPS-01 section 6.9. Rules in render-rules.ts; RenderService on OperationSupport; the repository gains findRender for reuse.

## 5. Out of scope
The worker that draws and keeps the pictures; downloading the picture bytes.

## 6. Dependencies
S69 to S76.

## 7. Tests carried forward
1448 Jest passed; 995 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- dpi 36 to 300 and a 256-pixel thumbnail: KCHSL to confirm (blue).
