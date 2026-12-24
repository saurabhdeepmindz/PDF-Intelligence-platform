# PRD - Sprint S171 (Release R69)

**Written 14 Dec 2026 by /prd. Draft. Written for: the product owner and the developer who picks up the next story.**

## 1. Overview
Template-based PDF generation (GEN-04), server side: API-DOC-28 with the templates it needs (API-DOC-39, API-DOC-40).

## 2. Goals (acceptance criteria)
AC-GEN-14 to AC-GEN-18, AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-04.

## 3. User story
As an application developer, I want to generate PDFs from a template and my data, so that letters, certificates and reports are made the same way every time.

## 4. Architecture
LLD EPIC-GEN-01 section 6.4. libs/documents: generation/template (template-model, template-pdf), services (document-templates, template-based-pdf-generation), repositories/document-templates (table templates); platform-api: controller, dto, routes POST /api/v1/document-templates, GET /api/v1/document-templates, POST /api/v1/documents/generate. Each PDF is handed to the existing single file upload service.

## 5. Out of scope
Layout design, images, fonts and colours of a template; change or delete of a template; the Python step of the LLD.

## 6. Dependencies
US-ING01-001 (single file upload), US-GEN01-003 (PDF writer).

## 7. Tests carried forward
2592 Jest passed; 2588 pytest passed.

## 8. Tasks
See `TASKS.md`.

## 9. Assumptions for the owner (nothing here is KCHSL's decision yet)
Suggested: templates are text with {{name}} blanks; every blank needs data; one document per row, at most 100 rows; 202 like an upload; roles A1, A2, A4; names used once per tenant.
