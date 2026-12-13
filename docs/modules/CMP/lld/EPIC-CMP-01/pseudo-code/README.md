# Pseudo-code of EPIC-CMP-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-CMP-01-document-comparison-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/tenancy/version-to-version-text-diff.controller.ts | VersionToVersionTextDiffController | US-CMP01-001 | ST-CMP01-001-BE-01 |
| backend/libs/tenancy/src/services/version-to-version-text-diff.service.ts | VersionToVersionTextDiffService | US-CMP01-001 | ST-CMP01-001-BE-02 |
| backend/libs/tenancy/src/repositories/version-to-version-text-diff/contract.ts | VersionToVersionTextDiffRepository | US-CMP01-001 | ST-CMP01-001-BE-03 |
| backend/libs/tenancy/src/repositories/version-to-version-text-diff/database.ts | VersionToVersionTextDiffRepository | US-CMP01-001 | ST-CMP01-001-BE-03 |
| backend/libs/tenancy/src/repositories/version-to-version-text-diff/index.ts | barrel | US-CMP01-001 | ST-CMP01-001-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/version-to-version-text-diff.dto.ts | VersionToVersionTextDiffDto | US-CMP01-001 | ST-CMP01-001-BE-04 |
| ai/libs/comparison/version_to_version_text_diff_step.py | VersionToVersionTextDiffStep | US-CMP01-001 | ST-CMP01-001-BE-05 |
| backend/libs/tenancy/src/services/structure-aware-comparison.rules.ts | StructureAwareComparisonRules | US-CMP01-002 | ST-CMP01-002-BE-01 |
| backend/libs/tenancy/src/policies/structure-aware-comparison.policy.ts | StructureAwareComparisonPolicy | US-CMP01-002 | ST-CMP01-002-BE-02 |
| ai/libs/comparison/structure_aware_comparison_step.py | StructureAwareComparisonStep | US-CMP01-002 | ST-CMP01-002-BE-03 |
| backend/libs/tenancy/src/services/ai-change-summary.rules.ts | AIChangeSummaryRules | US-CMP01-003 | ST-CMP01-003-BE-01 |
| backend/libs/tenancy/src/policies/ai-change-summary.policy.ts | AIChangeSummaryPolicy | US-CMP01-003 | ST-CMP01-003-BE-02 |
| ai/libs/model_gateway/ai_change_summary_step.py | AIChangeSummaryStep | US-CMP01-003 | ST-CMP01-003-BE-03 |
| backend/libs/tenancy/src/services/feedback-carry-forward.rules.ts | FeedbackCarryForwardRules | US-CMP01-004 | ST-CMP01-004-BE-01 |
| backend/libs/tenancy/src/policies/feedback-carry-forward.policy.ts | FeedbackCarryForwardPolicy | US-CMP01-004 | ST-CMP01-004-BE-02 |
| ai/libs/comparison/feedback_carry_forward_step.py | FeedbackCarryForwardStep | US-CMP01-004 | ST-CMP01-004-BE-03 |
| backend/libs/tenancy/src/services/visual-comparison.rules.ts | VisualComparisonRules | US-CMP01-005 | ST-CMP01-005-BE-01 |
| backend/libs/tenancy/src/policies/visual-comparison.policy.ts | VisualComparisonPolicy | US-CMP01-005 | ST-CMP01-005-BE-02 |
| ai/libs/comparison/visual_comparison_step.py | VisualComparisonStep | US-CMP01-005 | ST-CMP01-005-BE-03 |
| tests/security/cmp/test_security.py | CMPSecurityPack | US-CMP01-006 | ST-CMP01-006-IN-01 |
