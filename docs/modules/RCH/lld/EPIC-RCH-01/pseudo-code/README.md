# Pseudo-code of EPIC-RCH-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-RCH-01-tables-images-and-forms-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/table-detection-extraction.controller.ts | TableDetectionExtractionController | US-RCH01-001 | ST-RCH01-001-BE-01 |
| backend/libs/tenancy/src/services/table-detection-extraction.service.ts | TableDetectionExtractionService | US-RCH01-001 | ST-RCH01-001-BE-02 |
| backend/libs/tenancy/src/repositories/table-detection-extraction/contract.ts | TableDetectionExtractionRepository | US-RCH01-001 | ST-RCH01-001-BE-03 |
| backend/libs/tenancy/src/repositories/table-detection-extraction/database.ts | TableDetectionExtractionRepository | US-RCH01-001 | ST-RCH01-001-BE-03 |
| backend/libs/tenancy/src/repositories/table-detection-extraction/index.ts | barrel | US-RCH01-001 | ST-RCH01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/table-detection-extraction.dto.ts | TableDetectionExtractionDto | US-RCH01-001 | ST-RCH01-001-BE-04 |
| ai/libs/elements/table_detection_extraction_step.py | TableDetectionExtractionStep | US-RCH01-001 | ST-RCH01-001-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/image-figure-extraction.controller.ts | ImageFigureExtractionController | US-RCH01-002 | ST-RCH01-002-BE-01 |
| backend/libs/tenancy/src/services/image-figure-extraction.service.ts | ImageFigureExtractionService | US-RCH01-002 | ST-RCH01-002-BE-02 |
| backend/libs/tenancy/src/repositories/image-figure-extraction/contract.ts | ImageFigureExtractionRepository | US-RCH01-002 | ST-RCH01-002-BE-03 |
| backend/libs/tenancy/src/repositories/image-figure-extraction/database.ts | ImageFigureExtractionRepository | US-RCH01-002 | ST-RCH01-002-BE-03 |
| backend/libs/tenancy/src/repositories/image-figure-extraction/index.ts | barrel | US-RCH01-002 | ST-RCH01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/image-figure-extraction.dto.ts | ImageFigureExtractionDto | US-RCH01-002 | ST-RCH01-002-BE-04 |
| ai/libs/elements/image_figure_extraction_step.py | ImageFigureExtractionStep | US-RCH01-002 | ST-RCH01-002-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/form-field-extraction.controller.ts | FormFieldExtractionController | US-RCH01-003 | ST-RCH01-003-BE-01 |
| backend/libs/tenancy/src/services/form-field-extraction.service.ts | FormFieldExtractionService | US-RCH01-003 | ST-RCH01-003-BE-02 |
| backend/libs/tenancy/src/repositories/form-field-extraction/contract.ts | FormFieldExtractionRepository | US-RCH01-003 | ST-RCH01-003-BE-03 |
| backend/libs/tenancy/src/repositories/form-field-extraction/database.ts | FormFieldExtractionRepository | US-RCH01-003 | ST-RCH01-003-BE-03 |
| backend/libs/tenancy/src/repositories/form-field-extraction/index.ts | barrel | US-RCH01-003 | ST-RCH01-003-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/form-field-extraction.dto.ts | FormFieldExtractionDto | US-RCH01-003 | ST-RCH01-003-BE-04 |
| ai/libs/extraction/form_field_extraction_step.py | FormFieldExtractionStep | US-RCH01-003 | ST-RCH01-003-BE-05 |
| backend/libs/tenancy/src/services/key-value-pair-extraction.rules.ts | KeyValuePairExtractionRules | US-RCH01-004 | ST-RCH01-004-BE-01 |
| backend/libs/tenancy/src/policies/key-value-pair-extraction.policy.ts | KeyValuePairExtractionPolicy | US-RCH01-004 | ST-RCH01-004-BE-02 |
| ai/libs/elements/key_value_pair_extraction_step.py | KeyValuePairExtractionStep | US-RCH01-004 | ST-RCH01-004-BE-03 |
| backend/libs/tenancy/src/services/charts-diagrams-understanding.rules.ts | ChartsDiagramsUnderstandingRules | US-RCH01-005 | ST-RCH01-005-BE-01 |
| backend/libs/tenancy/src/policies/charts-diagrams-understanding.policy.ts | ChartsDiagramsUnderstandingPolicy | US-RCH01-005 | ST-RCH01-005-BE-02 |
| ai/libs/elements/charts_diagrams_understanding_step.py | ChartsDiagramsUnderstandingStep | US-RCH01-005 | ST-RCH01-005-BE-03 |
| backend/libs/tenancy/src/services/barcode-qr-code-reading.rules.ts | BarcodeQRCodeReadingRules | US-RCH01-006 | ST-RCH01-006-BE-01 |
| backend/libs/tenancy/src/policies/barcode-qr-code-reading.policy.ts | BarcodeQRCodeReadingPolicy | US-RCH01-006 | ST-RCH01-006-BE-02 |
| ai/libs/extraction/barcode_qr_code_reading_step.py | BarcodeQRCodeReadingStep | US-RCH01-006 | ST-RCH01-006-BE-03 |
| backend/libs/tenancy/src/services/annotation-comment-extraction.rules.ts | AnnotationCommentExtractionRules | US-RCH01-007 | ST-RCH01-007-BE-01 |
| backend/libs/tenancy/src/policies/annotation-comment-extraction.policy.ts | AnnotationCommentExtractionPolicy | US-RCH01-007 | ST-RCH01-007-BE-02 |
| ai/libs/elements/annotation_comment_extraction_step.py | AnnotationCommentExtractionStep | US-RCH01-007 | ST-RCH01-007-BE-03 |
| tests/security/rch/test_security.py | RCHSecurityPack | US-RCH01-008 | ST-RCH01-008-IN-01 |
