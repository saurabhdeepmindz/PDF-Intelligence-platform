# PRD - Sprint S164 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Download and export controls (VIEW-06), server side: API-REV-16, API-REV-17 (new contracts).

## 2. Goals (acceptance criteria)
AC-PUB-23 to AC-PUB-26 (the refusal and the record of each download come with the file route), AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a content reviewer / publisher, I want to block download, print or copy of a document, so that readers can only do what I allow.

## 4. Architecture
LLD EPIC-PUB-01 section 6.6. libs/publishing: controls-request, services/download-export-controls (read, set, `of` read again at each request), repositories/download-export-controls (controls columns of document_publications); platform-api: controller, dto and the two routes.

## 5. Out of scope
Serving the file and the record of each download (US-PUB01-004), the viewer buttons (client-side stream).

## 6. Dependencies
US-PUB01-001.

## 7. Tests carried forward
2490 Jest passed; 2469 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: everything allowed until blocked.
