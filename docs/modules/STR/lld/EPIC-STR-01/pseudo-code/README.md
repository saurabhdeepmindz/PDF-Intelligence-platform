# Pseudo-code of EPIC-STR-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-STR-01-ai-document-structuring-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/libs/tenancy/src/services/heading-hierarchy-detection.rules.ts | HeadingHierarchyDetectionRules | US-STR01-001 | ST-STR01-001-BE-01 |
| backend/libs/tenancy/src/policies/heading-hierarchy-detection.policy.ts | HeadingHierarchyDetectionPolicy | US-STR01-001 | ST-STR01-001-BE-02 |
| ai/libs/structuring/heading_hierarchy_detection_step.py | HeadingHierarchyDetectionStep | US-STR01-001 | ST-STR01-001-BE-03 |
| backend/libs/tenancy/src/services/content-to-section-association.rules.ts | ContentToSectionAssociationRules | US-STR01-002 | ST-STR01-002-BE-01 |
| backend/libs/tenancy/src/policies/content-to-section-association.policy.ts | ContentToSectionAssociationPolicy | US-STR01-002 | ST-STR01-002-BE-02 |
| ai/libs/structuring/content_to_section_association_step.py | ContentToSectionAssociationStep | US-STR01-002 | ST-STR01-002-BE-03 |
| backend/libs/tenancy/src/services/numbering-sequence-preservation.rules.ts | NumberingSequencePreservationRules | US-STR01-003 | ST-STR01-003-BE-01 |
| backend/libs/tenancy/src/policies/numbering-sequence-preservation.policy.ts | NumberingSequencePreservationPolicy | US-STR01-003 | ST-STR01-003-BE-02 |
| ai/libs/model_gateway/numbering_sequence_preservation_step.py | NumberingSequencePreservationStep | US-STR01-003 | ST-STR01-003-BE-03 |
| backend/libs/tenancy/src/services/hybrid-rule-ai-approach.rules.ts | HybridRuleAIApproachRules | US-STR01-004 | ST-STR01-004-BE-01 |
| backend/libs/tenancy/src/policies/hybrid-rule-ai-approach.policy.ts | HybridRuleAIApproachPolicy | US-STR01-004 | ST-STR01-004-BE-02 |
| ai/libs/structuring/hybrid_rule_ai_approach_step.py | HybridRuleAIApproachStep | US-STR01-004 | ST-STR01-004-BE-03 |
| backend/libs/tenancy/src/services/large-document-handling.rules.ts | LargeDocumentHandlingRules | US-STR01-005 | ST-STR01-005-BE-01 |
| backend/libs/tenancy/src/policies/large-document-handling.policy.ts | LargeDocumentHandlingPolicy | US-STR01-005 | ST-STR01-005-BE-02 |
| ai/libs/structuring/large_document_handling_step.py | LargeDocumentHandlingStep | US-STR01-005 | ST-STR01-005-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/canonical-structured-output.controller.ts | CanonicalStructuredOutputController | US-STR01-006 | ST-STR01-006-BE-01 |
| backend/libs/tenancy/src/services/canonical-structured-output.service.ts | CanonicalStructuredOutputService | US-STR01-006 | ST-STR01-006-BE-02 |
| backend/libs/tenancy/src/repositories/canonical-structured-output/contract.ts | CanonicalStructuredOutputRepository | US-STR01-006 | ST-STR01-006-BE-03 |
| backend/libs/tenancy/src/repositories/canonical-structured-output/database.ts | CanonicalStructuredOutputRepository | US-STR01-006 | ST-STR01-006-BE-03 |
| backend/libs/tenancy/src/repositories/canonical-structured-output/index.ts | barrel | US-STR01-006 | ST-STR01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/canonical-structured-output.dto.ts | CanonicalStructuredOutputDto | US-STR01-006 | ST-STR01-006-BE-04 |
| ai/libs/model_gateway/canonical_structured_output_step.py | CanonicalStructuredOutputStep | US-STR01-006 | ST-STR01-006-BE-05 |
| backend/libs/tenancy/src/services/output-validation.rules.ts | OutputValidationRules | US-STR01-007 | ST-STR01-007-BE-01 |
| backend/libs/tenancy/src/policies/output-validation.policy.ts | OutputValidationPolicy | US-STR01-007 | ST-STR01-007-BE-02 |
| ai/libs/structuring/output_validation_step.py | OutputValidationStep | US-STR01-007 | ST-STR01-007-BE-03 |
| backend/libs/tenancy/src/services/confidence-ambiguity-flags.rules.ts | ConfidenceAmbiguityFlagsRules | US-STR01-008 | ST-STR01-008-BE-01 |
| backend/libs/tenancy/src/policies/confidence-ambiguity-flags.policy.ts | ConfidenceAmbiguityFlagsPolicy | US-STR01-008 | ST-STR01-008-BE-02 |
| ai/libs/structuring/confidence_ambiguity_flags_step.py | ConfidenceAmbiguityFlagsStep | US-STR01-008 | ST-STR01-008-BE-03 |
| backend/apps/platform-api/src/controllers/tenancy/re-generation.controller.ts | ReGenerationController | US-STR01-009 | ST-STR01-009-BE-01 |
| backend/libs/tenancy/src/services/re-generation.service.ts | ReGenerationService | US-STR01-009 | ST-STR01-009-BE-02 |
| backend/libs/tenancy/src/repositories/re-generation/contract.ts | ReGenerationRepository | US-STR01-009 | ST-STR01-009-BE-03 |
| backend/libs/tenancy/src/repositories/re-generation/database.ts | ReGenerationRepository | US-STR01-009 | ST-STR01-009-BE-03 |
| backend/libs/tenancy/src/repositories/re-generation/index.ts | barrel | US-STR01-009 | ST-STR01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/re-generation.dto.ts | ReGenerationDto | US-STR01-009 | ST-STR01-009-BE-04 |
| ai/libs/model_gateway/re_generation_step.py | ReGenerationStep | US-STR01-009 | ST-STR01-009-BE-05 |
| backend/libs/tenancy/src/services/document-templates-type-profiles.rules.ts | DocumentTemplatesTypeProfilesRules | US-STR01-010 | ST-STR01-010-BE-01 |
| backend/libs/tenancy/src/policies/document-templates-type-profiles.policy.ts | DocumentTemplatesTypeProfilesPolicy | US-STR01-010 | ST-STR01-010-BE-02 |
| ai/libs/structuring/document_templates_type_profiles_step.py | DocumentTemplatesTypeProfilesStep | US-STR01-010 | ST-STR01-010-BE-03 |
| backend/libs/tenancy/src/services/learning-from-corrections.rules.ts | LearningFromCorrectionsRules | US-STR01-011 | ST-STR01-011-BE-01 |
| backend/libs/tenancy/src/policies/learning-from-corrections.policy.ts | LearningFromCorrectionsPolicy | US-STR01-011 | ST-STR01-011-BE-02 |
| ai/libs/structuring/learning_from_corrections_step.py | LearningFromCorrectionsStep | US-STR01-011 | ST-STR01-011-BE-03 |
| tests/security/str/test_security.py | STRSecurityPack | US-STR01-012 | ST-STR01-012-IN-01 |
