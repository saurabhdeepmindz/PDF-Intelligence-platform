# PRD - Sprint S142 (Release R62)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Ask across a collection (SRCH-05) on API-SRC-02.

## 2. Goals (acceptance criteria)
AC-SRC-20 to AC-SRC-24.

## 3. User story
As an application developer, I want to ask a question across a collection, so that users get an answer with its sources.

## 4. Architecture
LLD EPIC-SRC-01 section 6.5. services/collection-chat uses FullTextSearchService.retrieve and the answering model port; controller and dto; route in http/search-routes.

## 5. Out of scope
Stored conversations; permission-aware results (US-SRC01-006).

## 6. Dependencies
US-SRC01-001 to -004; question model of INS.

## 7. Tests carried forward
2169 Jest passed; 1954 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: right documents:read; 8 passages; history up to 10 turns sent by the application.
