# PRD - Sprint S173 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
PDF to Office formats (GEN-02), server side: formats docx, xlsx and pptx of the export operation (API-DOC-26), with the tables and the list of parts not converted.

## 2. Goals (acceptance criteria)
AC-GEN-06 to AC-GEN-09, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04.

## 3. User story
As an application developer, I want an editable Word, Excel or PowerPoint file of a PDF, so that its content can be worked on in an office program.

## 4. Architecture
LLD EPIC-GEN-01 section 6.2. libs/documents: generation/export-content (tables and pictures through ports), office-tables, docx-writer (tables), xlsx-writer (with the workbook writer of the tables), pptx-writer; services/export-structured-output; platform-api: file answer types.

## 5. Out of scope
Fonts, colours, layout and pictures of the PDF; a background job route; the Python step of the LLD.

## 6. Dependencies
US-GEN01-001 (export), US-RCH01-001 (tables), US-RCH01-002 (pictures).

## 7. Tests carried forward
2634 Jest passed; 2595 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: made in the request; text and tables only; pictures and charts listed, not placed.
