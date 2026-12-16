# PRD - Sprint S57 (Release R30)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Large file and resumable upload, server rules (FR ING-03). First sprint of Release R30.

## 2. Goals (acceptance criteria)
AC-ING-11 to AC-ING-15 with AC-SEC-ING-01 to 04.

## 3. User story
As an application developer, I want to send a large file in parts that can be sent again, so that an interrupted upload continues where it stopped.

## 4. Architecture
LLD EPIC-ING-01 section 6.3. Tables document_uploads and document_upload_parts; storage port gets putPart and join (streamed, hashed while joining); repository, service, controller, DTO; the HTTP adapter reads a raw part body (up to 8 MB) and two path parameters.

## 5. Out of scope
Per-tenant file size setting, scheduler, listing of uploads, screens, SDK helper.

## 6. Dependencies
Single upload (S55), storage port, pipeline service for the job.

## 7. Tests carried forward
1224 Jest passed; 681 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Limits as listed in the open items (blue).
