# PRD - Sprint S151 (Release R65)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Hierarchical structure editor (REV-01), server side: API-REV-02.

## 2. Goals (acceptance criteria)
AC-REV-01 to AC-REV-04.

## 3. User story
As a content reviewer, I want the section tree of a document with its number, title, text and source, so that I can correct it.

## 4. Architecture
LLD EPIC-REV-01 section 6.1. review/draft builds the nodes from the canonical structure; the service opens and keeps the review; the store keeps it in document_reviews.

## 5. Out of scope
Editing, approval, queue, history, the screens.

## 6. Dependencies
Structured output of the content (API-CNT-06).

## 7. Tests carried forward
2254 Jest passed; 2214 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: review_id is the document_id.
