# PRD - Sprint S69 (Release R36)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Merge and split: server rules (FR-025). Opens module 12 OPS and Release R36.

## 2. Goals (acceptance criteria)
AC-OPS-01 to AC-OPS-04 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want the platform to merge and split PDFs, so that I get new documents and keep the originals.

## 4. Architecture
LLD EPIC-OPS-01 section 6.1. Rules in libs/documents/src/operations; service MergeSplitService; a new repository for document operations; page count stored at upload.

## 5. Out of scope
The worker that does the work, bookmark and section splits, a status route for operations.

## 6. Dependencies
Documents and intake (ING, S55 to S61), validation (VAL, S62 to S68).

## 7. Tests carried forward
1372 Jest passed; 917 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Merge up to 50 sources and split into up to 100 parts (blue).
