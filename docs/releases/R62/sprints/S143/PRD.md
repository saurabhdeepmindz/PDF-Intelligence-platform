# PRD - Sprint S143 (Release R62)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Permission-aware results (SRCH-06) as a rule inside API-SRC-01 and API-SRC-02.

## 2. Goals (acceptance criteria)
AC-SRC-25 to AC-SRC-28.

## 3. User story
As an application developer, I want results only from documents the person may see, so that nothing leaks.

## 4. Architecture
LLD EPIC-SRC-01 section 6.6. search/visibility (VisibilityPort, TenantVisibility); FullTextSearchService asks it for every candidate on every request; ask uses the same retrieve().

## 5. Out of scope
Rights by section, collection or sharing; the published state.

## 6. Dependencies
US-SRC01-001 to -005.

## 7. Tests carried forward
2179 Jest passed; 1961 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: usable statuses stand for visible.
