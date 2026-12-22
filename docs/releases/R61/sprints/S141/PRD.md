# PRD - Sprint S141 (Release R61)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Collections / knowledge spaces (SRCH-04) on API-SRC-03 to API-SRC-09.

## 2. Goals (acceptance criteria)
AC-SRC-15 to AC-SRC-19.

## 3. User story
As an application developer, I want to group documents into collections, so that a search or a question can be limited to them.

## 4. Architecture
LLD EPIC-SRC-01 section 6.4. repositories/search-collections (the only code that touches the tables), services/search-collections, controller and dto, routes in http/search-routes; the search takes collection_ids.

## 5. Out of scope
Sharing and rights by collection; a clean-up of deleted documents.

## 6. Dependencies
Catalogue of documents (DOC); US-SRC01-001.

## 7. Tests carried forward
2149 Jest passed; 1946 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: rights documents:read / documents:update; limits 100 and 1000.
