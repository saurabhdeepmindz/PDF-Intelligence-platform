# LLD - EPIC-GEN-01 Generation, conversion and export

**Version 0.1 · 11 Dec 2026 · Draft for review.** PDF Intelligence Platform. Client: KCHSL (first tenant). Author: Deepmindz presales. Text in blue is suggested and needs confirmation.

## 1. Purpose, scope and status

This design turns the user stories of **EPIC-GEN-01** into classes, methods and files, so that sub-tasks can be written without a new design discussion. It does not repeat the stories or the contracts; it names them.

| Item | Value |
|---|---|
| Epic | EPIC-GEN-01 Generation, conversion and export |
| Module | M016 Generation, Conversion & Export |
| Stories | 6 (0 Frontend, 5 Backend, 1 Integration) |
| Contracts owned | 3 |
| Screens | none (no screen is drawn for this epic) |
| Sources | Epic v0.1, stories v0.1, API contract draft v1.0.0-draft.1, Project Structure v1.1, Secure coding baseline v0.2, HLD v1.5, Coding standard v0.2 |
| Pseudo-code | Written (Pass 2, 11 Dec 2026): 28 files in `pseudo-code/` (see `pseudo-code/README.md`); status pseudo; bodies are TODO steps |

## 2. Approach in plain words

- **Reuse first.** The shared security parts (access guard, validator, audit writer and the rest) are built once in the Security Baseline epic and only reused here.
- **Thin controllers.** A controller has the route, the guard, the request shape and one call to a service. Rules live in services and policies; only the repository touches PostgreSQL.
- **One owner per contract.** The Backend story that owns a contract builds it; Frontend stories use it by ID.
- **Small classes.** A service that would pass 250 lines, or 30 lines in one method, is split here, before it is written.
- **Assume, never block.** Work owned by another epic is reached through a named interface with a stand-in (section 8).
- Class and file names below are suggestions; the sub-task step may rename them in agreement with this document.

## 3. Reuse and change register

| Item | Platform or domain | Action | Note |
|---|---|---|---|
| Front-end feature `frontend/src/features/documents` | Domain | Exists from the scaffold: extend | add components, hooks, services, schemas |
| Python library `ai/libs/generation` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/generation` | Domain | Exists from the scaffold: extend | works through platform_client only |
| Python library `ai/libs/storage` | Domain | Exists from the scaffold: extend | works through platform_client only |
| `AccessGuard` - Refuse the call unless the role holds the right; deny by default | Platform | Reuse (built in EPIC-PLT-00) | `backend/apps/platform-api/src/guards/access.guard.ts` |
| `AuditWriter` - Write one audit entry: who, what, when, tenant, result | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/audit-analytics/src/services/audit-writer.service.ts` |
| `RateLimiter` - Refuse calls over the limit with the standard headers | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/rate-limiter.ts` |
| `RequestValidator` - Check type, length, format and range of every field | Platform | Reuse (built in EPIC-PLT-00) | `backend/libs/security/src/request-validator.ts` |
| Controllers folder `backend/apps/platform-api/src/controllers/.../` | Domain | Does not exist | add the controllers of section 6 |

## 4. Architecture

Back end: a thin controller calls a service in `backend/libs/...`; the service uses the repository and the shared security classes. Front end: a page uses a hook, the hook uses a service that calls the contract. Python classes work through `platform_client`.

```mermaid
flowchart LR
  FE[Front-end pages and hooks] -->|HTTPS contract| CT[Controllers]
  CT --> SV[Services]
  SV --> RP[Repositories]
  RP --> DB[(PostgreSQL)]
  CT -.-> SEC[Shared security classes]
  SV -.-> SEC
  PY[Python step classes] -->|platform_client| CT
```

Status diagram: this epic has no lifecycle of its own that needs one; statuses of documents and jobs are drawn in the epics that own them.

## 5. Data

The schema is in the HLD data dictionary and the foundation data model; it is not repeated here. What each story reads and writes:

| Story | Reads | Writes | Note |
|---|---|---|---|
| US-GEN01-001 | `documents`, `document_reviews` | `document_exports` | Every row carries the tenant identifier; the file is kept in the document storage |
| US-GEN01-002 | `templates` | `templates` | Every row carries the tenant identifier; changes in one transaction |
| US-GEN01-003 | `documents` | `documents` | Every row carries the tenant identifier; the converted PDF is a new document kept by the upload |
| US-GEN01-004 | `templates` | `templates` | Every row carries the tenant identifier; changes in one transaction |
| US-GEN01-005 | `templates` | `templates` | Every row carries the tenant identifier; changes in one transaction |
| US-GEN01-006 | test data only | test data only | Seed and reset scripts of the project |

## 6. Slices

One slice per story. Sub-task IDs are reserved here; the sub-task step adds detail and never changes an ID.

### 6.1 US-GEN01-001 - Export structured output: server rules (Backend)

Contracts: owns API-DOC-26, API-DOC-38 (added at S169); uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/generation/export-structured-output.controller.ts | `ExportStructuredOutputController`: createDocumentExport(), getDocumentExportFile() | US-GEN01-001 | API-DOC-26, API-DOC-38 | ST-GEN01-001-BE-01 |
| backend/libs/documents/src/services/export-structured-output.service.ts | `ExportStructuredOutputService`: createExport(), getExportFile() | US-GEN01-001 | API-DOC-26, API-DOC-38 | ST-GEN01-001-BE-02 |
| backend/libs/documents/src/repositories/export-structured-output/contract.ts, database.ts, index.ts | `ExportsRepository`: save(), find() (the only code that touches PostgreSQL, rule B5) | US-GEN01-001 | - | ST-GEN01-001-BE-03 |
| backend/apps/platform-api/src/dtos/generation/export-structured-output.dto.ts | `ExportStructuredOutputDto`: toExport() | US-GEN01-001 | API-DOC-26 | ST-GEN01-001-BE-04 |
| backend/libs/documents/src/generation/export-request.ts | `exportRequest()`: reads the body {format} | US-GEN01-001 | API-DOC-26 | ST-GEN01-001-BE-02 |
| backend/libs/documents/src/generation/export-writers.ts | `writeExport()`: JSON, Markdown, HTML, plain text, DOCX | US-GEN01-001 | API-DOC-26 | ST-GEN01-001-BE-02 |
| backend/libs/documents/src/generation/docx-writer.ts, zip-store.ts | `docxOf()`, `zipStore()`, `crc32()`: the DOCX container with the standard library only | US-GEN01-001 | API-DOC-26 | ST-GEN01-001-BE-02 |
| backend/libs/documents/src/generation/export-content.ts | `ExportContentSource`: the reviewed sections, else the found sections | US-GEN01-001 | API-DOC-26 | ST-GEN01-001-BE-02 |
| {blue}ai/libs/generation/export_structured_output_step.py{/blue} | {blue}`ExportStructuredOutputStep`: run() (works through platform_client; never touches the database; not built, the export is made in the request){/blue} | US-GEN01-001 | - | ST-GEN01-001-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ExportStructuredOutputService.createDocumentExport | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, ExportStructuredOutputRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as ExportStructuredOutputController
  participant G as AccessGuard
  participant S as ExportStructuredOutputService
  participant R as ExportStructuredOutputRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/{document_id}/exports
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: createDocumentExport
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.2 US-GEN01-002 - PDF to Office formats: platform rules (Backend)

Contracts: owns none; uses API-DOC-26. Screens: none. Built at S173: the rules run inside the export operation (the caller asks for docx, xlsx or pptx); the files are written by own code on the standard library (text and tables only; a full-fidelity engine can replace it).

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/export-structured-output.service.ts | `ExportStructuredOutputService`: createExport() asks for the tables and gives back the list of parts not converted | US-GEN01-002 | - | ST-GEN01-002-BE-01 |
| backend/libs/documents/src/generation/export-content.ts | `ExportContentSource`: `of(caller, doc, format)` adds the tables and the parts not converted for the Office formats | US-GEN01-002 | - | ST-GEN01-002-BE-01 |
| backend/libs/documents/src/generation/office-tables.ts | `unconvertedOf()`, `tablesBefore()`, `OFFICE_FORMATS`: what cannot be held, and where a table goes among the sections | US-GEN01-002 | - | ST-GEN01-002-BE-02 |
| backend/libs/documents/src/generation/docx-writer.ts, xlsx-writer.ts, pptx-writer.ts | `docxOf()` (with Word tables), `xlsxOf()` (sheet Content and one sheet for each table), `pptxOf()` (slides, tables on their own slides) | US-GEN01-002 | - | ST-GEN01-002-BE-02 |
| backend/libs/documents/src/generation/export-request.ts, export-writers.ts, export-model.ts | the formats xlsx and pptx; `ExportContent.tables`, `unconverted` | US-GEN01-002 | - | ST-GEN01-002-BE-01 |
| {blue}ai/libs/generation/pdf_to_office_formats_step.py{/blue} | {blue}`PDFToOfficeFormatsStep`: run() (not built: the file is made in the request){/blue} | US-GEN01-002 | - | ST-GEN01-002-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| PDFToOfficeFormatsRules.checkFR125_1 | Apply requirement FR-125.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFToOfficeFormatsRules.checkFR125_2 | Apply requirement FR-125.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFToOfficeFormatsRules.checkFR125_3 | Apply requirement FR-125.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| PDFToOfficeFormatsRules.checkFR125_4 | Apply requirement FR-125.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as PDFToOfficeFormatsRules
  participant P as PDFToOfficeFormatsPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.3 US-GEN01-003 - Office/HTML/images to PDF: server rules (Backend)

Contracts: owns API-DOC-27; uses none. Screens: none. Built at S170 with a stand-in converter (own code, standard library only); a full-fidelity engine can replace it later.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/generation/convert-to-pdf.controller.ts | `ConvertToPdfController`: convertToPdf() | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-01 |
| backend/libs/documents/src/services/convert-to-pdf.service.ts | `ConvertToPdfService`: convert() (role, conversion, hands the PDF to the upload, audit) | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-02 |
| backend/libs/documents/src/generation/convert/convert-to-pdf.ts | `detect()`, `convertToPdf()`: the format by content, then the converter | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-02 |
| backend/libs/documents/src/generation/convert/office-zip.ts, office-text.ts, html-text.ts, text-model.ts | `readParts()`, `docxText()`, `xlsxText()`, `pptxText()`, `htmlText()`: the text of the source, with limits on a ZIP | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-02 |
| backend/libs/documents/src/generation/convert/pdf-writer.ts | `textPdf()`, `picturePdf()`, `jpegPicture()`, `pngPicture()`: the PDF with its cross-reference table | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-02 |
| backend/libs/documents/src/repositories/single-file-upload/contract.ts, database.ts, index.ts | `SingleFileUploadRepository` (already built): keeps the converted PDF as a document; this story adds no table of its own | US-GEN01-003 | - | ST-GEN01-003-BE-03 |
| backend/apps/platform-api/src/dtos/generation/convert-to-pdf.dto.ts | `ConvertToPdfDto`: fromParts(), toAccepted() | US-GEN01-003 | API-DOC-27 | ST-GEN01-003-BE-04 |
| {blue}ai/libs/storage/office_html_images_to_pdf_step.py{/blue} | {blue}`OfficeHTMLImagesToPDFStep`: run() (not built: the conversion is made in the request){/blue} | US-GEN01-003 | - | ST-GEN01-003-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| OfficeHTMLImagesToPDFService.convertToPdf | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, OfficeHTMLImagesToPDFRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as OfficeHTMLImagesToPDFController
  participant G as AccessGuard
  participant S as OfficeHTMLImagesToPDFService
  participant R as OfficeHTMLImagesToPDFRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/convert
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: convertToPdf
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.4 US-GEN01-004 - Template-based PDF generation: server rules (Backend)

Contracts: owns API-DOC-28, API-DOC-39, API-DOC-40; uses none. Screens: none. Built at S171: a template is text with named blanks (no layout design); the PDF is written with the platform's own PDF writer.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/apps/platform-api/src/controllers/generation/template-based-pdf-generation.controller.ts | `TemplateBasedPdfGenerationController`: createTemplate(), listTemplates(), generateDocument() | US-GEN01-004 | API-DOC-28, API-DOC-39, API-DOC-40 | ST-GEN01-004-BE-01 |
| backend/libs/documents/src/services/template-based-pdf-generation.service.ts | `TemplateBasedPdfGenerationService`: generate() (role, template of the tenant, data for every blank, one PDF each, taken in like an upload, removed again if one fails, audit) | US-GEN01-004 | API-DOC-28 | ST-GEN01-004-BE-02 |
| backend/libs/documents/src/services/document-templates.service.ts | `DocumentTemplatesService`: create(), list() | US-GEN01-004 | API-DOC-39, API-DOC-40 | ST-GEN01-004-BE-02 |
| backend/libs/documents/src/generation/template/template-model.ts, template-pdf.ts | `templateRequest()`, `generateRequest()`, `fillRows()`, `placeholders()`, `fill()`, `templatePdf()`: the rules of a template and of a request, the heading of each kind | US-GEN01-004 | API-DOC-28, API-DOC-39 | ST-GEN01-004-BE-02 |
| backend/libs/documents/src/repositories/document-templates/contract.ts, database.ts, index.ts | `TemplatesRepository`: find(), findByName(), list(), save() (the only code that touches the table `templates`, rule B5) | US-GEN01-004 | - | ST-GEN01-004-BE-03 |
| backend/apps/platform-api/src/dtos/generation/template-based-pdf-generation.dto.ts | `TemplateBasedPdfGenerationDto`: toTemplate(), toGenerated() | US-GEN01-004 | API-DOC-28, API-DOC-39, API-DOC-40 | ST-GEN01-004-BE-04 |
| {blue}ai/libs/generation/template_based_pdf_generation_step.py{/blue} | {blue}`TemplateBasedPDFGenerationStep`: run() (not built: the PDFs are made in the request){/blue} | US-GEN01-004 | - | ST-GEN01-004-BE-05 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| TemplateBasedPdfGenerationService.generate | Guard checks role and tenant; validator checks every field; apply the rules of the story; write in one transaction; write the audit entry | AccessGuard.canActivate, RequestValidator.validate, TemplateBasedPDFGenerationRepository.save, AuditWriter.write |

```mermaid
sequenceDiagram
  participant C as Caller
  participant K as TemplateBasedPDFGenerationController
  participant G as AccessGuard
  participant S as TemplateBasedPDFGenerationService
  participant R as TemplateBasedPDFGenerationRepository
  participant A as AuditWriter
  C->>K: POST /api/v1/documents/generate
  K->>G: canActivate
  G-->>K: allowed or refused
  K->>S: generateDocument
  S->>R: read or save
  S->>A: write (changes only)
  S-->>K: result
  K-->>C: envelope or standard error
```

### 6.5 US-GEN01-005 - Re-assemble edited document: platform rules (Backend)

Contracts: owns none; uses API-DOC-26. Screens: none. Built at S172: the rules run inside the export operation (the caller asks for a clean document with assemble true); a new setting of the tenant, allow_draft_assembly, says whether drafts are allowed.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| backend/libs/documents/src/services/export-structured-output.service.ts | `ExportStructuredOutputService`: createExport() applies the rules of the story when assemble is true (the decision, the draft mark, the number, the audit) | US-GEN01-005 | - | ST-GEN01-005-BE-01 |
| backend/libs/documents/src/generation/assembly-policy.ts | `assemblyDecision()`, `ASSEMBLY_FORMATS`: the decision of each rule, no I/O | US-GEN01-005 | - | ST-GEN01-005-BE-02 |
| backend/libs/documents/src/generation/export-request.ts, export-writers.ts | `exportRequest()` reads assemble; `writeExport()` writes the clean PDF | US-GEN01-005 | - | ST-GEN01-005-BE-01 |
| backend/libs/documents/src/repositories/export-structured-output/contract.ts, database.ts | `ExportsRepository.save(row, assemble)`: the next assembly number of the document, columns assembly_no and draft | US-GEN01-005 | - | ST-GEN01-005-BE-01 |
| backend/libs/tenancy/src/tenant-settings-rules.ts | the tenant setting `allow_draft_assembly` (off by default) | US-GEN01-005 | - | ST-GEN01-005-BE-01 |
| {blue}ai/libs/generation/re_assemble_edited_document_step.py{/blue} | {blue}`ReAssembleEditedDocumentStep`: run() (not built: the file is made in the request){/blue} | US-GEN01-005 | - | ST-GEN01-005-BE-03 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| ReAssembleEditedDocumentRules.checkFR128_1 | Apply requirement FR-128.1 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ReAssembleEditedDocumentRules.checkFR128_2 | Apply requirement FR-128.2 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ReAssembleEditedDocumentRules.checkFR128_3 | Apply requirement FR-128.3 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |
| ReAssembleEditedDocumentRules.checkFR128_4 | Apply requirement FR-128.4 inside the operations that call it | AccessGuard.canActivate, AuditWriter.write |

```mermaid
sequenceDiagram
  participant O as Operation of this module
  participant R as ReAssembleEditedDocumentRules
  participant P as ReAssembleEditedDocumentPolicy
  participant A as AuditWriter
  O->>R: check the rule
  R->>P: decide
  P-->>R: allowed or refused
  R->>A: write when it changes data
  R-->>O: result
```

### 6.6 US-GEN01-006 - Check access, input limits and audit of generation, conversion and export end to end (Integration)

Contracts: owns none; uses none. Screens: none.

| File | Class and methods | Story | Contract | Sub-task |
|---|---|---|---|---|
| tests/security/gen/test_security.py | `GENSecurityPack`: runs the security cases against every operation of the epic | US-GEN01-006 | all of the epic | ST-GEN01-006-IN-01 |

| Method | Steps (control steps named) | Depends on |
|---|---|---|
| GENSecurityPack.run | Seed the test data; call each operation as each caller type; check the answer; check the audit entry; reset | tests/data seed and reset scripts |

```mermaid
sequenceDiagram
  participant Q as QA engineer
  participant T as SecurityPack
  participant API as platform-api
  participant D as Test data
  Q->>T: run
  T->>D: seed
  T->>API: calls per caller type
  API-->>T: answers
  T->>D: reset
  T-->>Q: results
```

## 7. Contract ownership

| Contract | Operation | Method and path | Owner story | Used by |
|---|---|---|---|---|
| API-DOC-27 | convertToPdf | POST /api/v1/documents/convert | US-GEN01-003 | consuming applications and SDK |
| API-DOC-28 | generateDocument | POST /api/v1/documents/generate | US-GEN01-004 | consuming applications and SDK |
| API-DOC-39 | createDocumentTemplate | POST /api/v1/document-templates | US-GEN01-004 | consuming applications and SDK |
| API-DOC-40 | listDocumentTemplates | GET /api/v1/document-templates | US-GEN01-004 | consuming applications and SDK |
| API-DOC-26 | createDocumentExport | POST /api/v1/documents/{document_id}/exports | US-GEN01-001 | consuming applications and SDK |
| API-DOC-38 | getDocumentExportFile | GET /api/v1/documents/{document_id}/exports/{export_id}/file | US-GEN01-001 | consuming applications and SDK |

## 7a. Security controls (OWASP control table)

The codes are an internal tag of the secure coding baseline; they are not a claim of compliance or certification. One row per security criterion of the stories; every code A01 to A10 appears.

| Code | Control (plain words) | Story or contract | Class.method | Sub-task | Epic criterion | Reuse or new |
|---|---|---|---|---|---|---|
| A01 | Given a caller without the permission for an operation of this epic, when it calls the operation, then the server refuses with the standard error and ... | US-GEN01-001 · API-DOC-26 | AccessGuard.canActivate | ST-GEN01-001-BE-01 | AC-SEC-GEN-01 | Reuse AccessGuard (LLD of EPIC-PLT-00) |
| A02 | No control of this epic for protection of sensitive data and secrets | - | N/A | - | - | no criterion of this epic carries protection of sensitive data and secrets; the shared controls of the Security Baseline epic apply where it arises |
| A03 | Given any request body or query of this epic, when it contains a field outside the contract (type, length, format, unknown name), then the serve... | US-GEN01-001 · API-DOC-26 | RequestValidator.validate | ST-GEN01-001-BE-02 | AC-SEC-GEN-02 | Reuse RequestValidator (LLD of EPIC-PLT-00) |
| A04 | Given a caller that sends more requests than its limit or a body larger than the stated size, when the limit is reached, then the request is refused w... | US-GEN01-001 · API-DOC-26 | RateLimiter.check | ST-GEN01-001-BE-02 | AC-SEC-GEN-03 | Reuse RateLimiter (LLD of EPIC-PLT-00) |
| A05 | No control of this epic for settings and defaults | - | N/A | - | - | no setting or header of its own; the shared header set and error handling of the Security Baseline epic apply to every response |
| A06 | No control of this epic for libraries and versions | - | N/A | - | - | no new library in this epic; the platform dependency scan covers every library |
| A07 | No control of this epic for sign-in and session | - | N/A | - | - | no sign-in or session rule of its own in this epic; the identity epic and the shared session check apply |
| A08 | No control of this epic for integrity of files and calls | - | N/A | - | - | no criterion of this epic carries a file or integrity control; the shared file inspector applies where a file is handled |
| A09 | Given an operation of this epic that changes data, when it succeeds or is refused, then the audit trail records who, what, when, tenant and result. | US-GEN01-001 · API-DOC-26 | AuditWriter.write | ST-GEN01-001-BE-02 | AC-SEC-GEN-04 | Reuse AuditWriter (LLD of EPIC-PLT-00) |
| A10 | No control of this epic for calls to outside addresses | - | N/A | - | - | no criterion of this epic makes a call to an outside address; the shared outbound client applies if one is added |

## 8. Integration and Dependencies

**What this epic needs from others**

| Dependency | Status | Epic | How it is reached | Stand-in until it exists | Resolved when |
|---|---|---|---|---|---|
| Security Baseline epic | INTERNAL-CONFIRMED | EPIC-PLT-00 | Guards, tenant filter, file validation, audit writer | Built before this epic in the build order | Baseline merged in sprint 1 |
| Documents (stored files and versions) | INTERNAL-CONFIRMED | EPIC-DOC-01 | Document and version references | Built before this epic in the build order | Documents epic merged |
| Pipeline runner (runs this step) | INTERNAL-CONFIRMED | EPIC-PIP-01 | Step contract in the pipeline library | Built before this epic in the build order | Pipelines epic merged |

**What other epics need from this one**

No other epic names this one as a dependency yet.

**Risks**

- A dependency listed as TBD-Future arrives late: the stand-in keeps the work moving, and the contract test proves the swap.
- A contract changes after the stories are accepted: the owner story changes it first and tells every user story (rule of the join).

## 9. Build order

By dependency, not by story number. Sprint allocation comes at sprint planning.

| Step | Story | Why here |
|---|---|---|
| 1 | US-GEN01-001 - Export structured output: server rules | Owns the contracts the screens use |
| 2 | US-GEN01-002 - PDF to Office formats: platform rules | Platform rules, no route of its own |
| 3 | US-GEN01-003 - Office/HTML/images to PDF: server rules | Owns the contracts the screens use |
| 4 | US-GEN01-004 - Template-based PDF generation: server rules | Owns the contracts the screens use |
| 5 | US-GEN01-005 - Re-assemble edited document: platform rules | Platform rules, no route of its own |
| 6 | US-GEN01-006 - Check access, input limits and audit of generation, conversion and export end to end | Proves the whole epic; needs the stories above |

## 10. Test plan summary

| Type | Tool | Count (from the stories' test plans) | Result folder |
|---|---|---|---|
| Unit (J) | Jest (back end), Vitest (front end) | 22 | docs/releases/R<n>/sprints/S<nn>/test-results/unit-backend-jest or unit-frontend-vitest |
| API (P) | pytest | 22 | .../test-results/api-pytest |
| End-to-end (E) | Playwright | 0 | .../test-results/e2e-playwright |
| Contract (C) | pytest and Playwright | 3 | .../test-results/api-pytest and e2e-playwright |
| Security (S) | pytest API or Playwright | 16 (one per security criterion; also the control table above) | .../test-results/security |
| UX (UX-*) | Playwright screenshots | 0 (one per screen state) | .../test-results/e2e-playwright |
| Journeys (WF-, IT-) | Playwright and pytest | workflows of the epic: W17 | .../test-results/e2e-playwright |

The OWASP, negative-case and performance suites (letters O, N, F) are listed here by name when their skills exist. Pseudo-code (Pass 2) was written on 11 Dec 2026 from the file tables of section 6.

## 11. Open points

| Where | Point (suggested answer in blue) | Owner |
|---|---|---|
| W17 | Assumed - confirm: how long an export link stays valid is set per tenant. | Customer (KCHSL) |
| All screens | Security criteria marked blue are suggestions from the secure coding baseline. The baseline is built ahead of the decision whether formal security testing is a change request (baseline gap G-9: contract not signed). | Product owner |
| API | The contract operations of this epic are drafts (fields not detailed). The sample bodies of the test data are guesses until they are detailed. | Deepmindz engineering |
| Class names | {blue}All class and file names are suggestions; the sub-task step may rename them in agreement with this document.{/blue} | Developers |
| Sub-task IDs | {blue}IDs reserved here are final; a new class takes the next number in its story.{/blue} | Delivery lead |

## 12. Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 11 Dec 2026 | First draft generated from the epic, the stories and the contract draft; for review |
### 6.1.1 Release R69, Sprint S169; 14 Dec 2026

Story US-GEN01-001 built the export of structured output (one new contract, one updated).

| Where | Added or decided | Why |
|---|---|---|
| generation/export-request | Reads the body: the format | AC-GEN-02, AC-SEC-GEN-02 |
| generation/export-writers, docx-writer, zip-store | JSON, Markdown, HTML, text and DOCX with number, version and page | AC-GEN-01, AC-GEN-03, AC-GEN-04 |
| generation/export-content | The reviewed sections (removed left out), else the found sections | AC-GEN-03 |
| services/export-structured-output | Makes, keeps and gives back exports; refuses documents not usable | AC-GEN-05, AC-SEC-GEN-01 |
| repositories/export-structured-output | Table document_exports | AC-GEN-03 |

### 6.3.1 Release R69, Sprint S170; 14 Dec 2026

Story US-GEN01-003 built the conversion to PDF (one contract updated).

| Where | Added or decided | Why |
|---|---|---|
| generation/convert/office-zip, office-text, html-text | The text of DOCX, XLSX, PPTX and HTML, with limits on the ZIP | AC-GEN-10 |
| generation/convert/pdf-writer | Text pages and one picture page, with a proper cross-reference table | AC-GEN-10 |
| generation/convert/convert-to-pdf | The format by content; refusal naming the format and the supported ones | AC-GEN-10, AC-GEN-12 |
| services/convert-to-pdf | Hands the PDF to the upload; keeps the original name and the date | AC-GEN-11, AC-GEN-13, AC-SEC-GEN-01 |

### 6.4.1 Release R69, Sprint S171; 14 Dec 2026

Story US-GEN01-004 built the generation from templates (one contract updated, two added).

| Where | Added or decided | Why |
|---|---|---|
| generation/template/template-model, template-pdf | Blanks, requests, data for every blank, heading by kind | AC-GEN-14, AC-GEN-15, AC-GEN-18 |
| repositories/document-templates | Table templates, one name once per tenant | AC-GEN-16 |
| services/document-templates | Makes and lists the templates of the own tenant | AC-GEN-15, AC-GEN-16, AC-SEC-GEN-01 |
| services/template-based-pdf-generation | One or many PDFs, taken in like an upload, removed again when one fails | AC-GEN-14, AC-GEN-17, AC-GEN-18 |

### 6.5.1 Release R69, Sprint S172; 14 Dec 2026

Story US-GEN01-005 built the re-assembly of a clean document (no new contract; API-DOC-26 amended).

| Where | Added or decided | Why |
|---|---|---|
| generation/assembly-policy | The decision: approved, or a draft when the tenant allows it | AC-GEN-19, AC-GEN-22 |
| generation/export-request, export-writers | assemble; the clean PDF | AC-GEN-19 |
| services/export-structured-output | Numbers the result, says the version, marks a draft, records document.assembled | AC-GEN-20, AC-GEN-21, AC-SEC-GEN-04 |
| tenant setting allow_draft_assembly | Off by default; drafts only when on | AC-GEN-22 |

### 6.2.1 Release R69, Sprint S173; 14 Dec 2026

Story US-GEN01-002 built the Office formats of the export (no new contract; API-DOC-26 amended).

| Where | Added or decided | Why |
|---|---|---|
| generation/office-tables | Where a table goes; the parts that cannot be held, with page and reason | AC-GEN-07, AC-GEN-08 |
| generation/docx-writer, xlsx-writer, pptx-writer | Word tables, Excel sheets, PowerPoint slides | AC-GEN-06, AC-GEN-07 |
| generation/export-content | Tables and pictures of the document for the Office formats | AC-GEN-07, AC-GEN-08 |
| services/export-structured-output | Gives the list unconverted and the status | AC-GEN-08, AC-GEN-09 |

### 6.6 Release R69, Sprint S174; 14 Dec 2026

Story US-GEN01-006 added the security pack of the epic.

| Where | Added or decided | Why |
|---|---|---|
| tests/security/gen | Security pack of the six routes of the epic | AC-SEC-GEN-01, AC-SEC-GEN-02, AC-SEC-GEN-03, AC-SEC-GEN-04 |
| generation/template/template-model.ts (fillRows) | A value for a blank that holds control characters is refused (a line break and a tab stay allowed) | AC-SEC-GEN-02 |
