# PRD - Sprint S169 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Export of structured output (GEN-01), server side: API-DOC-26 (now answers 201 with the export) and API-DOC-38 (new: the file of an export).

## 2. Goals (acceptance criteria)
AC-GEN-01 to AC-GEN-05, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04.

## 3. User story
As a consuming application, I want to export a document in the format I need, so that its structured content can be used elsewhere.

## 4. Architecture
LLD EPIC-GEN-01 section 6.1. libs/documents: generation (export-request, export-writers, docx-writer, zip-store, export-content), services/export-structured-output, repositories/export-structured-output (table document_exports); platform-api: controller, dto, routes; the router sends the file (http/file-answer).

## 5. Out of scope
The other conversions (US-GEN01-002 to 005); the Python step class of the LLD (no work is done outside the platform for this story).

## 6. Dependencies
US-REV01-001 (the reviewed sections), US-STR01 (the found sections).

## 7. Tests carried forward
2536 Jest passed; 2582 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: the export is made in the request and answers 201 (not 202 with a job); the right documents:download; a document that is in quarantine, failed or not yet checked is refused; DOCX is written with the standard library only.
