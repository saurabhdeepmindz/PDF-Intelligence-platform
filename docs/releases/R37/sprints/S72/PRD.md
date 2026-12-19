# PRD - Sprint S72 (Release R37)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Watermarking and stamping: server rules (FR-028). Closes Release R37.

## 2. Goals (acceptance criteria)
AC-OPS-13 to AC-OPS-16 with AC-SEC-OPS-01, 02, 04.

## 3. User story
As an application developer, I want to put watermarks, headers, footers, page numbers and Bates numbers on chosen pages, so that a shared copy is marked and every page can be cited.

## 4. Architecture
LLD EPIC-OPS-01 section 6.4. Rules in libs/documents/src/operations/watermark-rules.ts; WatermarkStampingService on the shared OperationSupport.

## 5. Out of scope
The worker that draws the stamps; fonts and image scaling.

## 6. Dependencies
S69 to S71 (document_operations, operation route).

## 7. Tests carried forward
1408 Jest passed; 947 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
- Limits (10 stamps, 512 KB image, PNG or JPEG) for KCHSL to confirm (blue).
