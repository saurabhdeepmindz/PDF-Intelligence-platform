# PRD - Sprint S170 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Conversion of Office, HTML and image files to PDF (GEN-03), server side: API-DOC-27, with a stand-in converter written for the platform.

## 2. Goals (acceptance criteria)
AC-GEN-10 to AC-GEN-13, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04.

## 3. User story
As an application developer, I want to send a DOCX, XLSX, PPTX, HTML or image file and get a PDF, so that every file can go through the same checking and processing.

## 4. Architecture
LLD EPIC-GEN-01 section 6.3. libs/documents: generation/convert (office-zip, office-text, html-text, pdf-writer, convert-to-pdf), services/convert-to-pdf; platform-api: controller, dto, route POST /api/v1/documents/convert (multipart). The PDF is handed to the existing single file upload service, so size, page and malware checks, the job and the duplicate rule are the upload ones.

## 5. Out of scope
Fonts, layout, colours, images inside Office files and macros of the source (the stand-in keeps the text and the tables as text); other formats (legacy DOC, XLS, PPT, RTF, ODT); the Python step of the LLD.

## 6. Dependencies
US-ING01-001 (single file upload).

## 7. Tests carried forward
2563 Jest passed; 2585 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: stand-in converter written for the platform (no Office engine in the demo), to be replaced by a full-fidelity engine on decision; answers 202 like an upload; roles A1, A2, A4 as the upload; the format is told by content; the original name and the date are kept in the metadata keys converted_from and converted_at.
