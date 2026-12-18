# PRD - Sprint S60 (Release R31)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Bulk / batch upload, server rules (FR ING-02). Closes Release R31.

## 2. Goals (acceptance criteria)
AC-ING-06 to AC-ING-10 with AC-SEC-ING-01 to 04.

## 3. User story
As an application developer, I want to send many documents in one request, so that I do not make one call for each.

## 4. Architecture
LLD EPIC-ING-01 section 6.2. Table batches and column documents.batch_id; shared intake step per file; strict ZIP reader; BulkBatchUploadService with repository, controller and DTO; router reads a larger multipart body for the batch route.

## 5. Out of scope
Streaming of very large batches, batch cancel or retry, screens.

## 6. Dependencies
Shared intake and duplicates (S59), status route (S56), tenant settings (S58).

## 7. Tests carried forward
1305 Jest passed; 712 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Batch limits and the ZIP rules as listed in the open items (blue).
