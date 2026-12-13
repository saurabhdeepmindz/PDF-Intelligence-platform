# Pseudo-code of EPIC-OCR-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-OCR-01-ocr-and-engines-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/engines/components/EnginesAndStoragePage/EnginesAndStoragePage.tsx | EnginesAndStoragePage | US-OCR01-001 | ST-OCR01-001-FE-01 |
| frontend/src/features/engines/hooks/useEnginesAndStorage.ts | useEnginesAndStorage | US-OCR01-001 | ST-OCR01-001-FE-02 |
| frontend/src/features/engines/services/enginesandstorage.service.ts | EnginesAndStorageService | US-OCR01-001 | ST-OCR01-001-FE-03 |
| frontend/src/features/engines/schemas/enginesandstorage.schema.ts | EnginesAndStorageSchema | US-OCR01-001 | ST-OCR01-001-FE-04 |
| backend/apps/platform-api/src/controllers/tenancy/ocr-for-scanned-pages.controller.ts | OCRForScannedPagesController | US-OCR01-002 | ST-OCR01-002-BE-01 |
| backend/libs/tenancy/src/services/ocr-for-scanned-pages.service.ts | OCRForScannedPagesService | US-OCR01-002 | ST-OCR01-002-BE-02 |
| backend/libs/tenancy/src/repositories/ocr-for-scanned-pages/contract.ts | OCRForScannedPagesRepository | US-OCR01-002 | ST-OCR01-002-BE-03 |
| backend/libs/tenancy/src/repositories/ocr-for-scanned-pages/database.ts | OCRForScannedPagesRepository | US-OCR01-002 | ST-OCR01-002-BE-03 |
| backend/libs/tenancy/src/repositories/ocr-for-scanned-pages/index.ts | barrel | US-OCR01-002 | ST-OCR01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/ocr-for-scanned-pages.dto.ts | OCRForScannedPagesDto | US-OCR01-002 | ST-OCR01-002-BE-04 |
| ai/libs/ocr/ocr_for_scanned_pages_step.py | OCRForScannedPagesStep | US-OCR01-002 | ST-OCR01-002-BE-05 |
| backend/libs/tenancy/src/services/automatic-ocr-routing.rules.ts | AutomaticOCRRoutingRules | US-OCR01-003 | ST-OCR01-003-BE-01 |
| backend/libs/tenancy/src/policies/automatic-ocr-routing.policy.ts | AutomaticOCRRoutingPolicy | US-OCR01-003 | ST-OCR01-003-BE-02 |
| ai/libs/document_runtime/automatic_ocr_routing_step.py | AutomaticOCRRoutingStep | US-OCR01-003 | ST-OCR01-003-BE-03 |
| backend/libs/tenancy/src/services/image-pre-processing.rules.ts | ImagePreProcessingRules | US-OCR01-004 | ST-OCR01-004-BE-01 |
| backend/libs/tenancy/src/policies/image-pre-processing.policy.ts | ImagePreProcessingPolicy | US-OCR01-004 | ST-OCR01-004-BE-02 |
| ai/libs/storage/image_pre_processing_step.py | ImagePreProcessingStep | US-OCR01-004 | ST-OCR01-004-BE-03 |
| backend/libs/tenancy/src/services/multi-language-ocr.rules.ts | MultiLanguageOCRRules | US-OCR01-005 | ST-OCR01-005-BE-01 |
| backend/libs/tenancy/src/policies/multi-language-ocr.policy.ts | MultiLanguageOCRPolicy | US-OCR01-005 | ST-OCR01-005-BE-02 |
| ai/libs/ocr/multi_language_ocr_step.py | MultiLanguageOCRStep | US-OCR01-005 | ST-OCR01-005-BE-03 |
| backend/libs/tenancy/src/services/searchable-pdf-output.rules.ts | SearchablePDFOutputRules | US-OCR01-006 | ST-OCR01-006-BE-01 |
| backend/libs/tenancy/src/policies/searchable-pdf-output.policy.ts | SearchablePDFOutputPolicy | US-OCR01-006 | ST-OCR01-006-BE-02 |
| ai/libs/ocr/searchable_pdf_output_step.py | SearchablePDFOutputStep | US-OCR01-006 | ST-OCR01-006-BE-03 |
| backend/libs/tenancy/src/services/handwriting-recognition.rules.ts | HandwritingRecognitionRules | US-OCR01-007 | ST-OCR01-007-BE-01 |
| backend/libs/tenancy/src/policies/handwriting-recognition.policy.ts | HandwritingRecognitionPolicy | US-OCR01-007 | ST-OCR01-007-BE-02 |
| ai/libs/document_runtime/handwriting_recognition_step.py | HandwritingRecognitionStep | US-OCR01-007 | ST-OCR01-007-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/pluggable-ocr-engines.controller.ts | PluggableOCREnginesController | US-OCR01-008 | ST-OCR01-008-BE-01 |
| backend/libs/tenancy/src/services/pluggable-ocr-engines.service.ts | PluggableOCREnginesService | US-OCR01-008 | ST-OCR01-008-BE-02 |
| backend/libs/tenancy/src/repositories/pluggable-ocr-engines/contract.ts | PluggableOCREnginesRepository | US-OCR01-008 | ST-OCR01-008-BE-03 |
| backend/libs/tenancy/src/repositories/pluggable-ocr-engines/database.ts | PluggableOCREnginesRepository | US-OCR01-008 | ST-OCR01-008-BE-03 |
| backend/libs/tenancy/src/repositories/pluggable-ocr-engines/index.ts | barrel | US-OCR01-008 | ST-OCR01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/pluggable-ocr-engines.dto.ts | PluggableOCREnginesDto | US-OCR01-008 | ST-OCR01-008-BE-04 |
| ai/libs/storage/pluggable_ocr_engines_step.py | PluggableOCREnginesStep | US-OCR01-008 | ST-OCR01-008-BE-05 |
| backend/libs/tenancy/src/services/low-confidence-flagging.rules.ts | LowConfidenceFlaggingRules | US-OCR01-009 | ST-OCR01-009-BE-01 |
| backend/libs/tenancy/src/policies/low-confidence-flagging.policy.ts | LowConfidenceFlaggingPolicy | US-OCR01-009 | ST-OCR01-009-BE-02 |
| ai/libs/ocr/low_confidence_flagging_step.py | LowConfidenceFlaggingStep | US-OCR01-009 | ST-OCR01-009-BE-03 |
| tests/security/ocr/test_security.py | OCRSecurityPack | US-OCR01-010 | ST-OCR01-010-IN-01 |
