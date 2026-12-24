# PRD - Sprint S160 (Release R68)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Publish and unpublish (VIEW-01), server side: API-REV-09, API-REV-10.

## 2. Goals (acceptance criteria)
AC-PUB-01 to AC-PUB-05, AC-SEC-PUB-01, AC-SEC-PUB-02, AC-SEC-PUB-04.

## 3. User story
As a content reviewer / publisher, I want to publish an approved version of a document and take it off again, so that end users see only documents that have completed their approvals.

## 4. Architecture
LLD EPIC-PUB-01 section 6.1. libs/publishing: publication-request (body), services/publish-unpublish (rules; reads the review through a port), repositories/publish-unpublish (table document_publications, one row for each document), testing/in-memory-publications; platform-api: publish-unpublish controller and dto, http/publishing-routes; compose wires the port to the review store.

## 5. Out of scope
Audience (US-PUB01-002), schedule (US-PUB01-008), the viewers.

## 6. Dependencies
EPIC-REV-01 (status approved), EPIC-DOC-01 (documents).

## 7. Tests carried forward
2434 Jest passed; 2373 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: right publish:publish, note up to 500 characters, repeats change nothing.
