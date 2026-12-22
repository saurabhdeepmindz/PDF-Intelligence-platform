# PRD - Sprint S139 (Release R61)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Semantic (vector) search (SRCH-02) as mode meaning of API-SRC-01.

## 2. Goals (acceptance criteria)
AC-SRC-06 to AC-SRC-10.

## 3. User story
As an application developer, I want the platform to find passages by meaning, so that I find what a document says even when the words differ.

## 4. Architecture
LLD EPIC-SRC-01 section 6.2. search/embedding (model port and stand-in, closeness), the service keeps the numbers of each document version and model; rebuild forgets them.

## 5. Out of scope
Hybrid ranking; a vector store; a real model.

## 6. Dependencies
US-SRC01-001.

## 7. Tests carried forward
2139 Jest passed; 1942 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: floor 0.2; numbers kept in memory.
