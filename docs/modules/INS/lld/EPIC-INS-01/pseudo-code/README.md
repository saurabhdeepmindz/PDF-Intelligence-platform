# Pseudo-code of EPIC-INS-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-INS-01-ai-understanding-and-insights-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/document-classification.controller.ts | DocumentClassificationController | US-INS01-001 | ST-INS01-001-BE-01 |
| backend/libs/tenancy/src/services/document-classification.service.ts | DocumentClassificationService | US-INS01-001 | ST-INS01-001-BE-02 |
| backend/libs/tenancy/src/repositories/document-classification/contract.ts | DocumentClassificationRepository | US-INS01-001 | ST-INS01-001-BE-03 |
| backend/libs/tenancy/src/repositories/document-classification/database.ts | DocumentClassificationRepository | US-INS01-001 | ST-INS01-001-BE-03 |
| backend/libs/tenancy/src/repositories/document-classification/index.ts | barrel | US-INS01-001 | ST-INS01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/document-classification.dto.ts | DocumentClassificationDto | US-INS01-001 | ST-INS01-001-BE-04 |
| ai/libs/insights/document_classification_step.py | DocumentClassificationStep | US-INS01-001 | ST-INS01-001-BE-05 |
| backend/libs/tenancy/src/services/summarisation.rules.ts | SummarisationRules | US-INS01-002 | ST-INS01-002-BE-01 |
| backend/libs/tenancy/src/policies/summarisation.policy.ts | SummarisationPolicy | US-INS01-002 | ST-INS01-002-BE-02 |
| ai/libs/insights/summarisation_step.py | SummarisationStep | US-INS01-002 | ST-INS01-002-BE-03 |
| backend/libs/tenancy/src/services/entity-extraction.rules.ts | EntityExtractionRules | US-INS01-003 | ST-INS01-003-BE-01 |
| backend/libs/tenancy/src/policies/entity-extraction.policy.ts | EntityExtractionPolicy | US-INS01-003 | ST-INS01-003-BE-02 |
| ai/libs/model_gateway/entity_extraction_step.py | EntityExtractionStep | US-INS01-003 | ST-INS01-003-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/schema-driven-data-extraction.controller.ts | SchemaDrivenDataExtractionController | US-INS01-004 | ST-INS01-004-BE-01 |
| backend/libs/tenancy/src/services/schema-driven-data-extraction.service.ts | SchemaDrivenDataExtractionService | US-INS01-004 | ST-INS01-004-BE-02 |
| backend/libs/tenancy/src/repositories/schema-driven-data-extraction/contract.ts | SchemaDrivenDataExtractionRepository | US-INS01-004 | ST-INS01-004-BE-03 |
| backend/libs/tenancy/src/repositories/schema-driven-data-extraction/database.ts | SchemaDrivenDataExtractionRepository | US-INS01-004 | ST-INS01-004-BE-03 |
| backend/libs/tenancy/src/repositories/schema-driven-data-extraction/index.ts | barrel | US-INS01-004 | ST-INS01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/schema-driven-data-extraction.dto.ts | SchemaDrivenDataExtractionDto | US-INS01-004 | ST-INS01-004-BE-04 |
| ai/libs/search/schema_driven_data_extraction_step.py | SchemaDrivenDataExtractionStep | US-INS01-004 | ST-INS01-004-BE-05 |
| backend/apps/platform-api/src/controllers/tenancy/question-answering-over-a-document.controller.ts | QuestionAnsweringOverADocumentController | US-INS01-005 | ST-INS01-005-BE-01 |
| backend/libs/tenancy/src/services/question-answering-over-a-document.service.ts | QuestionAnsweringOverADocumentService | US-INS01-005 | ST-INS01-005-BE-02 |
| backend/libs/tenancy/src/repositories/question-answering-over-a-document/contract.ts | QuestionAnsweringOverADocumentRepository | US-INS01-005 | ST-INS01-005-BE-03 |
| backend/libs/tenancy/src/repositories/question-answering-over-a-document/database.ts | QuestionAnsweringOverADocumentRepository | US-INS01-005 | ST-INS01-005-BE-03 |
| backend/libs/tenancy/src/repositories/question-answering-over-a-document/index.ts | barrel | US-INS01-005 | ST-INS01-005-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/question-answering-over-a-document.dto.ts | QuestionAnsweringOverADocumentDto | US-INS01-005 | ST-INS01-005-BE-04 |
| ai/libs/insights/question_answering_over_a_document_step.py | QuestionAnsweringOverADocumentStep | US-INS01-005 | ST-INS01-005-BE-05 |
| backend/libs/tenancy/src/services/translation.rules.ts | TranslationRules | US-INS01-006 | ST-INS01-006-BE-01 |
| backend/libs/tenancy/src/policies/translation.policy.ts | TranslationPolicy | US-INS01-006 | ST-INS01-006-BE-02 |
| ai/libs/insights/translation_step.py | TranslationStep | US-INS01-006 | ST-INS01-006-BE-03 |
| backend/libs/tenancy/src/services/key-points-obligations-risks.rules.ts | KeyPointsObligationsRisksRules | US-INS01-007 | ST-INS01-007-BE-01 |
| backend/libs/tenancy/src/policies/key-points-obligations-risks.policy.ts | KeyPointsObligationsRisksPolicy | US-INS01-007 | ST-INS01-007-BE-02 |
| ai/libs/model_gateway/key_points_obligations_risks_step.py | KeyPointsObligationsRisksStep | US-INS01-007 | ST-INS01-007-BE-03 |
| backend/libs/tenancy/src/services/plain-language-rewrite.rules.ts | PlainLanguageRewriteRules | US-INS01-008 | ST-INS01-008-BE-01 |
| backend/libs/tenancy/src/policies/plain-language-rewrite.policy.ts | PlainLanguageRewritePolicy | US-INS01-008 | ST-INS01-008-BE-02 |
| ai/libs/search/plain_language_rewrite_step.py | PlainLanguageRewriteStep | US-INS01-008 | ST-INS01-008-BE-03 |
| backend/libs/tenancy/src/services/feedback-analytics.rules.ts | FeedbackAnalyticsRules | US-INS01-009 | ST-INS01-009-BE-01 |
| backend/libs/tenancy/src/policies/feedback-analytics.policy.ts | FeedbackAnalyticsPolicy | US-INS01-009 | ST-INS01-009-BE-02 |
| ai/libs/insights/feedback_analytics_step.py | FeedbackAnalyticsStep | US-INS01-009 | ST-INS01-009-BE-03 |
| backend/libs/tenancy/src/services/source-citations-grounding.rules.ts | SourceCitationsGroundingRules | US-INS01-010 | ST-INS01-010-BE-01 |
| backend/libs/tenancy/src/policies/source-citations-grounding.policy.ts | SourceCitationsGroundingPolicy | US-INS01-010 | ST-INS01-010-BE-02 |
| ai/libs/insights/source_citations_grounding_step.py | SourceCitationsGroundingStep | US-INS01-010 | ST-INS01-010-BE-03 |
| tests/security/ins/test_security.py | INSSecurityPack | US-INS01-011 | ST-INS01-011-IN-01 |
