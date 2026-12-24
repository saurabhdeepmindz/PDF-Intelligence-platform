# PRD - Sprint S161 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Audience and access rules (VIEW-02), server side: API-REV-11, API-REV-12.

## 2. Goals (acceptance criteria)
AC-PUB-06 to AC-PUB-09, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a content reviewer / publisher, I want to choose who may see a published document, so that only the right readers of the host application open it.

## 4. Architecture
LLD EPIC-PUB-01 section 6.2. libs/publishing: audience-request (body), audience-policy (mayRead), services/audience-access-rules (rules and the check at every opening), services/publishing-access (shared role, document and refusal rules), repositories/audience-access-rules (audience columns of document_publications); platform-api: controller, dto and the two routes.

## 5. Out of scope
The route that serves a document to a reader (viewer, client-side stream); schedule (US-PUB01-008).

## 6. Dependencies
US-PUB01-001 (the publication record), EPIC-REV-01.

## 7. Tests carried forward
2450 Jest passed; 2379 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: names compared exactly; all users until set.
