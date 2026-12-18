# PRD - Sprint S59 (Release R31)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Duplicate detection (FR ING-08) and ingest by reference (FR ING-04). First sprint of Release R31.

## 2. Goals (acceptance criteria)
AC-ING-16 to AC-ING-19 and AC-ING-33 to AC-ING-37 with AC-SEC-ING-01, 02, 04.

## 3. User story
As an application developer, I want the platform to fetch a document from an address and to handle identical files by the tenant choice, so that I do not send files twice or by hand.

## 4. Architecture
LLD EPIC-ING-01 sections 6.4 and 6.8. Shared intake step used by single upload and by reference; DuplicateDetectionService on the repository (find by hash, latest version); address rules and fetcher port with a web fetcher that resolves host names to public addresses only; tenant settings allowed_source_hosts and the existing duplicate settings.

## 5. Out of scope
Cloud storage and shared folder sources (connectors), reuse of earlier results, batches (S60), screens.

## 6. Dependencies
Upload services (S55, S57), tenant ingestion settings (S58), status route (S56).

## 7. Tests carried forward
1270 Jest passed; 697 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Duplicate default allow, 20 second fetch time limit and the allowed host list approach as listed in the open items (blue).
