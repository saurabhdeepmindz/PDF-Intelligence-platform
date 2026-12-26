# PRD - Sprint S183 (Release R71)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Anchored feedback (FB-01): API-FBK-01.

## 2. Goals (acceptance criteria)
AC-FBK-01 to AC-FBK-04 (AC-FBK-05 is client-side).

## 3. User story
As a reader, I want to leave feedback on a place in a document, so that the owner knows exactly what I mean.

## 4. Architecture
LLD EPIC-FBK-01 section 6.2. libs/feedback: feedback-model, services/anchored-feedback, repositories/feedback-items (table feedback_items, migration 20261226130000); libs/documents: feedbackDocumentSource; controller anchored-feedback.controller.ts.

## 5. Out of scope
The feedback box (client-side); reading feedback (US-FBK01-008).

## 6. Dependencies
US-FBK01-003 (types), the structure of a document (US-STR01), publishing.

## 7. Tests carried forward
2784 Jest passed; 2842 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: 4000 characters of feedback, 2000 of selected text.
