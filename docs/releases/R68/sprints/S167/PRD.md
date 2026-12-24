# PRD - Sprint S167 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Original PDF viewer (VIEW-04) and download control, server side: API-REV-15 (new contract).

## 2. Goals (acceptance criteria)
AC-PUB-15 to AC-PUB-18, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a reader, I want to download the original PDF of a published document when the publisher allows it, so that I can keep or print the source.

## 4. Architecture
LLD EPIC-PUB-01 section 6.4. libs/publishing: services/published-gate (shared with the read), services/download-published-file; platform-api: controller, the route GET /api/v1/published/{document_id}/file, and a file answer in the router (http/file-answer).

## 5. Out of scope
The PDF viewer with zoom and page jump (client-side stream).

## 6. Dependencies
US-PUB01-001, US-PUB01-002, US-PUB01-006, US-PUB01-003 (the gate).

## 7. Tests carried forward
2526 Jest passed; 2480 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: a blocked download answers 403; each download is recorded as who, which document, version, revision, bytes and when; the file is always sent as an attachment.
