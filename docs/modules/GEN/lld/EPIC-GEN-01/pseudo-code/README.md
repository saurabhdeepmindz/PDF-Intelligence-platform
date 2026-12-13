# Pseudo-code of EPIC-GEN-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-GEN-01-generation-conversion-and-export-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/export-structured-output.controller.ts | ExportStructuredOutputController | US-GEN01-001 | ST-GEN01-001-BE-01 |
| backend/libs/tenancy/src/services/export-structured-output.service.ts | ExportStructuredOutputService | US-GEN01-001 | ST-GEN01-001-BE-02 |
| backend/libs/tenancy/src/repositories/export-structured-output/contract.ts | ExportStructuredOutputRepository | US-GEN01-001 | ST-GEN01-001-BE-03 |
| backend/libs/tenancy/src/repositories/export-structured-output/database.ts | ExportStructuredOutputRepository | US-GEN01-001 | ST-GEN01-001-BE-03 |
| backend/libs/tenancy/src/repositories/export-structured-output/index.ts | barrel | US-GEN01-001 | ST-GEN01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/export-structured-output.dto.ts | ExportStructuredOutputDto | US-GEN01-001 | ST-GEN01-001-BE-04 |
| ai/libs/generation/export_structured_output_step.py | ExportStructuredOutputStep | US-GEN01-001 | ST-GEN01-001-BE-05 |
| backend/libs/tenancy/src/services/pdf-to-office-formats.rules.ts | PDFToOfficeFormatsRules | US-GEN01-002 | ST-GEN01-002-BE-01 |
| backend/libs/tenancy/src/policies/pdf-to-office-formats.policy.ts | PDFToOfficeFormatsPolicy | US-GEN01-002 | ST-GEN01-002-BE-02 |
| ai/libs/generation/pdf_to_office_formats_step.py | PDFToOfficeFormatsStep | US-GEN01-002 | ST-GEN01-002-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/office-html-images-to-pdf.controller.ts | OfficeHTMLImagesToPDFController | US-GEN01-003 | ST-GEN01-003-BE-01 |
| backend/libs/tenancy/src/services/office-html-images-to-pdf.service.ts | OfficeHTMLImagesToPDFService | US-GEN01-003 | ST-GEN01-003-BE-02 |
| backend/libs/tenancy/src/repositories/office-html-images-to-pdf/contract.ts | OfficeHTMLImagesToPDFRepository | US-GEN01-003 | ST-GEN01-003-BE-03 |
| backend/libs/tenancy/src/repositories/office-html-images-to-pdf/database.ts | OfficeHTMLImagesToPDFRepository | US-GEN01-003 | ST-GEN01-003-BE-03 |
| backend/libs/tenancy/src/repositories/office-html-images-to-pdf/index.ts | barrel | US-GEN01-003 | ST-GEN01-003-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/office-html-images-to-pdf.dto.ts | OfficeHTMLImagesToPDFDto | US-GEN01-003 | ST-GEN01-003-BE-04 |
| ai/libs/storage/office_html_images_to_pdf_step.py | OfficeHTMLImagesToPDFStep | US-GEN01-003 | ST-GEN01-003-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/template-based-pdf-generation.controller.ts | TemplateBasedPDFGenerationController | US-GEN01-004 | ST-GEN01-004-BE-01 |
| backend/libs/tenancy/src/services/template-based-pdf-generation.service.ts | TemplateBasedPDFGenerationService | US-GEN01-004 | ST-GEN01-004-BE-02 |
| backend/libs/tenancy/src/repositories/template-based-pdf-generation/contract.ts | TemplateBasedPDFGenerationRepository | US-GEN01-004 | ST-GEN01-004-BE-03 |
| backend/libs/tenancy/src/repositories/template-based-pdf-generation/database.ts | TemplateBasedPDFGenerationRepository | US-GEN01-004 | ST-GEN01-004-BE-03 |
| backend/libs/tenancy/src/repositories/template-based-pdf-generation/index.ts | barrel | US-GEN01-004 | ST-GEN01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/template-based-pdf-generation.dto.ts | TemplateBasedPDFGenerationDto | US-GEN01-004 | ST-GEN01-004-BE-04 |
| ai/libs/generation/template_based_pdf_generation_step.py | TemplateBasedPDFGenerationStep | US-GEN01-004 | ST-GEN01-004-BE-05 |
| backend/libs/tenancy/src/services/re-assemble-edited-document.rules.ts | ReAssembleEditedDocumentRules | US-GEN01-005 | ST-GEN01-005-BE-01 |
| backend/libs/tenancy/src/policies/re-assemble-edited-document.policy.ts | ReAssembleEditedDocumentPolicy | US-GEN01-005 | ST-GEN01-005-BE-02 |
| ai/libs/generation/re_assemble_edited_document_step.py | ReAssembleEditedDocumentStep | US-GEN01-005 | ST-GEN01-005-BE-03 |
| tests/security/gen/test_security.py | GENSecurityPack | US-GEN01-006 | ST-GEN01-006-IN-01 |
