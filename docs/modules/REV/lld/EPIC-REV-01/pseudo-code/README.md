# Pseudo-code of EPIC-REV-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-REV-01-review-and-editing-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/review/hierarchical-structure-editor.controller.ts | HierarchicalStructureEditorController | US-REV01-001 | ST-REV01-001-BE-01 |
| backend/libs/review/src/services/hierarchical-structure-editor.service.ts | HierarchicalStructureEditorService | US-REV01-001 | ST-REV01-001-BE-02 |
| backend/libs/review/src/repositories/hierarchical-structure-editor/contract.ts | HierarchicalStructureEditorRepository | US-REV01-001 | ST-REV01-001-BE-03 |
| backend/libs/review/src/repositories/hierarchical-structure-editor/database.ts | HierarchicalStructureEditorRepository | US-REV01-001 | ST-REV01-001-BE-03 |
| backend/libs/review/src/repositories/hierarchical-structure-editor/index.ts | barrel | US-REV01-001 | ST-REV01-001-BE-03 |
| backend/apps/platform-api/src/dtos/review/hierarchical-structure-editor.dto.ts | HierarchicalStructureEditorDto | US-REV01-001 | ST-REV01-001-BE-04 |
| backend/apps/platform-api/src/controllers/review/edit-headings-content.controller.ts | EditHeadingsContentController | US-REV01-002 | ST-REV01-002-BE-01 |
| backend/libs/review/src/services/edit-headings-content.service.ts | EditHeadingsContentService | US-REV01-002 | ST-REV01-002-BE-02 |
| backend/libs/review/src/repositories/edit-headings-content/contract.ts | EditHeadingsContentRepository | US-REV01-002 | ST-REV01-002-BE-03 |
| backend/libs/review/src/repositories/edit-headings-content/database.ts | EditHeadingsContentRepository | US-REV01-002 | ST-REV01-002-BE-03 |
| backend/libs/review/src/repositories/edit-headings-content/index.ts | barrel | US-REV01-002 | ST-REV01-002-BE-03 |
| backend/apps/platform-api/src/dtos/review/edit-headings-content.dto.ts | EditHeadingsContentDto | US-REV01-002 | ST-REV01-002-BE-04 |
| backend/apps/platform-api/src/controllers/review/add-remove-reorder-merge-split-nodes.controller.ts | AddRemoveReorderMergeSplitNodesController | US-REV01-003 | ST-REV01-003-BE-01 |
| backend/libs/review/src/services/add-remove-reorder-merge-split-nodes.service.ts | AddRemoveReorderMergeSplitNodesService | US-REV01-003 | ST-REV01-003-BE-02 |
| backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/contract.ts | AddRemoveReorderMergeSplitNodesRepository | US-REV01-003 | ST-REV01-003-BE-03 |
| backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/database.ts | AddRemoveReorderMergeSplitNodesRepository | US-REV01-003 | ST-REV01-003-BE-03 |
| backend/libs/review/src/repositories/add-remove-reorder-merge-split-nodes/index.ts | barrel | US-REV01-003 | ST-REV01-003-BE-03 |
| backend/apps/platform-api/src/dtos/review/add-remove-reorder-merge-split-nodes.dto.ts | AddRemoveReorderMergeSplitNodesDto | US-REV01-003 | ST-REV01-003-BE-04 |
| backend/apps/platform-api/src/controllers/review/review-queue.controller.ts | ReviewQueueController | US-REV01-004 | ST-REV01-004-BE-01 |
| backend/libs/review/src/services/review-queue.service.ts | ReviewQueueService | US-REV01-004 | ST-REV01-004-BE-02 |
| backend/libs/review/src/repositories/review-queue/contract.ts | ReviewQueueRepository | US-REV01-004 | ST-REV01-004-BE-03 |
| backend/libs/review/src/repositories/review-queue/database.ts | ReviewQueueRepository | US-REV01-004 | ST-REV01-004-BE-03 |
| backend/libs/review/src/repositories/review-queue/index.ts | barrel | US-REV01-004 | ST-REV01-004-BE-03 |
| backend/apps/platform-api/src/dtos/review/review-queue.dto.ts | ReviewQueueDto | US-REV01-004 | ST-REV01-004-BE-04 |
| backend/apps/platform-api/src/controllers/review/approval-workflow.controller.ts | ApprovalWorkflowController | US-REV01-005 | ST-REV01-005-BE-01 |
| backend/libs/review/src/services/approval-workflow.service.ts | ApprovalWorkflowService | US-REV01-005 | ST-REV01-005-BE-02 |
| backend/libs/review/src/repositories/approval-workflow/contract.ts | ApprovalWorkflowRepository | US-REV01-005 | ST-REV01-005-BE-03 |
| backend/libs/review/src/repositories/approval-workflow/database.ts | ApprovalWorkflowRepository | US-REV01-005 | ST-REV01-005-BE-03 |
| backend/libs/review/src/repositories/approval-workflow/index.ts | barrel | US-REV01-005 | ST-REV01-005-BE-03 |
| backend/apps/platform-api/src/dtos/review/approval-workflow.dto.ts | ApprovalWorkflowDto | US-REV01-005 | ST-REV01-005-BE-04 |
| backend/apps/platform-api/src/controllers/review/change-history.controller.ts | ChangeHistoryController | US-REV01-006 | ST-REV01-006-BE-01 |
| backend/libs/review/src/services/change-history.service.ts | ChangeHistoryService | US-REV01-006 | ST-REV01-006-BE-02 |
| backend/libs/review/src/repositories/change-history/contract.ts | ChangeHistoryRepository | US-REV01-006 | ST-REV01-006-BE-03 |
| backend/libs/review/src/repositories/change-history/database.ts | ChangeHistoryRepository | US-REV01-006 | ST-REV01-006-BE-03 |
| backend/libs/review/src/repositories/change-history/index.ts | barrel | US-REV01-006 | ST-REV01-006-BE-03 |
| backend/apps/platform-api/src/dtos/review/change-history.dto.ts | ChangeHistoryDto | US-REV01-006 | ST-REV01-006-BE-04 |
| backend/libs/review/src/services/side-by-side-source-verification.rules.ts | SideBySideSourceVerificationRules | US-REV01-007 | ST-REV01-007-BE-01 |
| backend/libs/review/src/policies/side-by-side-source-verification.policy.ts | SideBySideSourceVerificationPolicy | US-REV01-007 | ST-REV01-007-BE-02 |
| backend/apps/platform-api/src/controllers/review/extraction-correction-tables-fields.controller.ts | ExtractionCorrectionTablesFieldsController | US-REV01-008 | ST-REV01-008-BE-01 |
| backend/libs/review/src/services/extraction-correction-tables-fields.service.ts | ExtractionCorrectionTablesFieldsService | US-REV01-008 | ST-REV01-008-BE-02 |
| backend/libs/review/src/repositories/extraction-correction-tables-fields/contract.ts | ExtractionCorrectionTablesFieldsRepository | US-REV01-008 | ST-REV01-008-BE-03 |
| backend/libs/review/src/repositories/extraction-correction-tables-fields/database.ts | ExtractionCorrectionTablesFieldsRepository | US-REV01-008 | ST-REV01-008-BE-03 |
| backend/libs/review/src/repositories/extraction-correction-tables-fields/index.ts | barrel | US-REV01-008 | ST-REV01-008-BE-03 |
| backend/apps/platform-api/src/dtos/review/extraction-correction-tables-fields.dto.ts | ExtractionCorrectionTablesFieldsDto | US-REV01-008 | ST-REV01-008-BE-04 |
| tests/security/rev/test_security.py | ReviewSecurityPack | US-REV01-009 | ST-REV01-009-IN-01 |
