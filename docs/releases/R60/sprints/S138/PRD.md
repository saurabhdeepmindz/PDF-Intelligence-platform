# PRD - Sprint S138 (Release R60)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Full-text search (SRCH-01) on API-SRC-01.

## 2. Goals (acceptance criteria)
AC-SRC-01 to AC-SRC-05.

## 3. User story
As an application developer, I want the platform to search the text of documents for the words I give, so that I find the passages and their place.

## 4. Architecture
LLD EPIC-SRC-01 section 6.1. search/search-request (parse), search/fulltext (words, BM25, extract), services/full-text-search.service, controller and dto; routes in http/search-routes.

## 5. Out of scope
Meaning and hybrid search; collections; chat; permission by document; a stored index.

## 6. Dependencies
Catalogue of documents (DOC) and structure output (STR/INS).

## 7. Tests carried forward
2125 Jest passed; 1935 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: right documents:read; fixed limits; text read on first use.
