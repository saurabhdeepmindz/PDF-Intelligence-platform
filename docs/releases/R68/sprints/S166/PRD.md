# PRD - Sprint S166 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Structured document viewer (VIEW-03), server side: API-REV-14 (new contract).

## 2. Goals (acceptance criteria)
AC-PUB-10 to AC-PUB-14, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a reader of a consuming application, I want to open a published document with its sections, so that I can read the approved content.

## 4. Architecture
LLD EPIC-PUB-01 section 6.3. libs/publishing: viewer-query (reader roles and groups), services/read-published-document (publication, expiry, audience, approved content, controls, theme); platform-api: controller, dto and the route GET /api/v1/published/{document_id}.

## 5. Out of scope
The viewer page, tree, search box and zoom (client-side stream); the original file (US-PUB01-004).

## 6. Dependencies
US-PUB01-001, US-PUB01-002, US-PUB01-005, US-PUB01-006, US-PUB01-008.

## 7. Tests carried forward
2512 Jest passed; 2475 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: the reader roles and groups come in the request (reader_roles, reader_groups); the right documents:read; a document no longer matching the published approved version is not found.
