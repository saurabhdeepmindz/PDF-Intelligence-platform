# Pseudo-code of EPIC-EXT-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-EXT-01-content-and-layout-extraction-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/text-extraction.controller.ts | TextExtractionController | US-EXT01-001 | ST-EXT01-001-BE-01 |
| backend/libs/tenancy/src/services/text-extraction.service.ts | TextExtractionService | US-EXT01-001 | ST-EXT01-001-BE-02 |
| backend/libs/tenancy/src/repositories/text-extraction/contract.ts | TextExtractionRepository | US-EXT01-001 | ST-EXT01-001-BE-03 |
| backend/libs/tenancy/src/repositories/text-extraction/database.ts | TextExtractionRepository | US-EXT01-001 | ST-EXT01-001-BE-03 |
| backend/libs/tenancy/src/repositories/text-extraction/index.ts | barrel | US-EXT01-001 | ST-EXT01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/text-extraction.dto.ts | TextExtractionDto | US-EXT01-001 | ST-EXT01-001-BE-04 |
| ai/libs/extraction/text_extraction_step.py | TextExtractionStep | US-EXT01-001 | ST-EXT01-001-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/layout-analysis.controller.ts | LayoutAnalysisController | US-EXT01-002 | ST-EXT01-002-BE-01 |
| backend/libs/tenancy/src/services/layout-analysis.service.ts | LayoutAnalysisService | US-EXT01-002 | ST-EXT01-002-BE-02 |
| backend/libs/tenancy/src/repositories/layout-analysis/contract.ts | LayoutAnalysisRepository | US-EXT01-002 | ST-EXT01-002-BE-03 |
| backend/libs/tenancy/src/repositories/layout-analysis/database.ts | LayoutAnalysisRepository | US-EXT01-002 | ST-EXT01-002-BE-03 |
| backend/libs/tenancy/src/repositories/layout-analysis/index.ts | barrel | US-EXT01-002 | ST-EXT01-002-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/layout-analysis.dto.ts | LayoutAnalysisDto | US-EXT01-002 | ST-EXT01-002-BE-04 |
| ai/libs/extraction/layout_analysis_step.py | LayoutAnalysisStep | US-EXT01-002 | ST-EXT01-002-BE-05 |
| backend/libs/tenancy/src/services/font-style-signals.rules.ts | FontStyleSignalsRules | US-EXT01-003 | ST-EXT01-003-BE-01 |
| backend/libs/tenancy/src/policies/font-style-signals.policy.ts | FontStyleSignalsPolicy | US-EXT01-003 | ST-EXT01-003-BE-02 |
| ai/libs/document_runtime/font_style_signals_step.py | FontStyleSignalsStep | US-EXT01-003 | ST-EXT01-003-BE-03 |
| backend/libs/tenancy/src/services/header-footer-noise-removal.rules.ts | HeaderFooterNoiseRemovalRules | US-EXT01-004 | ST-EXT01-004-BE-01 |
| backend/libs/tenancy/src/policies/header-footer-noise-removal.policy.ts | HeaderFooterNoiseRemovalPolicy | US-EXT01-004 | ST-EXT01-004-BE-02 |
| ai/libs/extraction/header_footer_noise_removal_step.py | HeaderFooterNoiseRemovalStep | US-EXT01-004 | ST-EXT01-004-BE-03 |
| backend/libs/tenancy/src/services/native-outline-bookmark-extraction.rules.ts | NativeOutlineBookmarkExtractionRules | US-EXT01-005 | ST-EXT01-005-BE-01 |
| backend/libs/tenancy/src/policies/native-outline-bookmark-extraction.policy.ts | NativeOutlineBookmarkExtractionPolicy | US-EXT01-005 | ST-EXT01-005-BE-02 |
| ai/libs/extraction/native_outline_bookmark_extraction_step.py | NativeOutlineBookmarkExtractionStep | US-EXT01-005 | ST-EXT01-005-BE-03 |
| backend/libs/tenancy/src/services/hyperlink-cross-reference-extraction.rules.ts | HyperlinkCrossReferenceExtractionRules | US-EXT01-006 | ST-EXT01-006-BE-01 |
| backend/libs/tenancy/src/policies/hyperlink-cross-reference-extraction.policy.ts | HyperlinkCrossReferenceExtractionPolicy | US-EXT01-006 | ST-EXT01-006-BE-02 |
| ai/libs/document_runtime/hyperlink_cross_reference_extraction_step.py | HyperlinkCrossReferenceExtractionStep | US-EXT01-006 | ST-EXT01-006-BE-03 |
| backend/libs/tenancy/src/services/metadata-extraction.rules.ts | MetadataExtractionRules | US-EXT01-007 | ST-EXT01-007-BE-01 |
| backend/libs/tenancy/src/policies/metadata-extraction.policy.ts | MetadataExtractionPolicy | US-EXT01-007 | ST-EXT01-007-BE-02 |
| ai/libs/extraction/metadata_extraction_step.py | MetadataExtractionStep | US-EXT01-007 | ST-EXT01-007-BE-03 |
| backend/libs/tenancy/src/services/multi-language-right-to-left-text.rules.ts | MultiLanguageRightToLeftTextRules | US-EXT01-008 | ST-EXT01-008-BE-01 |
| backend/libs/tenancy/src/policies/multi-language-right-to-left-text.policy.ts | MultiLanguageRightToLeftTextPolicy | US-EXT01-008 | ST-EXT01-008-BE-02 |
| ai/libs/extraction/multi_language_right_to_left_text_step.py | MultiLanguageRightToLeftTextStep | US-EXT01-008 | ST-EXT01-008-BE-03 |
| backend/libs/tenancy/src/services/mathematical-special-content.rules.ts | MathematicalSpecialContentRules | US-EXT01-009 | ST-EXT01-009-BE-01 |
| backend/libs/tenancy/src/policies/mathematical-special-content.policy.ts | MathematicalSpecialContentPolicy | US-EXT01-009 | ST-EXT01-009-BE-02 |
| ai/libs/document_runtime/mathematical_special_content_step.py | MathematicalSpecialContentStep | US-EXT01-009 | ST-EXT01-009-BE-03 |
| tests/security/ext/test_security.py | EXTSecurityPack | US-EXT01-010 | ST-EXT01-010-IN-01 |
