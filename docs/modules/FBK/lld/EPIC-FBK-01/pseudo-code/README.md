# Pseudo-code of EPIC-FBK-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-FBK-01-feedback-and-collaboration-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/feedback/components/FeedbackConsolePage/FeedbackConsolePage.tsx | FeedbackConsolePage | US-FBK01-001 | ST-FBK01-001-FE-01 |
| frontend/src/features/feedback/hooks/useFeedbackConsole.ts | useFeedbackConsole | US-FBK01-001 | ST-FBK01-001-FE-02 |
| frontend/src/features/feedback/services/feedbackconsole.service.ts | FeedbackConsoleService | US-FBK01-001 | ST-FBK01-001-FE-03 |
| frontend/src/features/feedback/schemas/feedbackconsole.schema.ts | FeedbackConsoleSchema | US-FBK01-001 | ST-FBK01-001-FE-04 |
| backend/apps/platform-api/src/controllers/feedback/anchored-feedback.controller.ts | AnchoredFeedbackController | US-FBK01-002 | ST-FBK01-002-BE-01 |
| backend/libs/feedback/src/services/anchored-feedback.service.ts | AnchoredFeedbackService | US-FBK01-002 | ST-FBK01-002-BE-02 |
| backend/libs/feedback/src/repositories/anchored-feedback/contract.ts | AnchoredFeedbackRepository | US-FBK01-002 | ST-FBK01-002-BE-03 |
| backend/libs/feedback/src/repositories/anchored-feedback/database.ts | AnchoredFeedbackRepository | US-FBK01-002 | ST-FBK01-002-BE-03 |
| backend/libs/feedback/src/repositories/anchored-feedback/index.ts | barrel | US-FBK01-002 | ST-FBK01-002-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/anchored-feedback.dto.ts | AnchoredFeedbackDto | US-FBK01-002 | ST-FBK01-002-BE-04 |
| backend/libs/feedback/src/services/feedback-types.rules.ts | FeedbackTypesRules | US-FBK01-003 | ST-FBK01-003-BE-01 |
| backend/libs/feedback/src/policies/feedback-types.policy.ts | FeedbackTypesPolicy | US-FBK01-003 | ST-FBK01-003-BE-02 |
| backend/libs/feedback/src/services/context-linkage.rules.ts | ContextLinkageRules | US-FBK01-004 | ST-FBK01-004-BE-01 |
| backend/libs/feedback/src/policies/context-linkage.policy.ts | ContextLinkagePolicy | US-FBK01-004 | ST-FBK01-004-BE-02 |
| backend/apps/platform-api/src/controllers/feedback/threaded-replies.controller.ts | ThreadedRepliesController | US-FBK01-005 | ST-FBK01-005-BE-01 |
| backend/libs/feedback/src/services/threaded-replies.service.ts | ThreadedRepliesService | US-FBK01-005 | ST-FBK01-005-BE-02 |
| backend/libs/feedback/src/repositories/threaded-replies/contract.ts | ThreadedRepliesRepository | US-FBK01-005 | ST-FBK01-005-BE-03 |
| backend/libs/feedback/src/repositories/threaded-replies/database.ts | ThreadedRepliesRepository | US-FBK01-005 | ST-FBK01-005-BE-03 |
| backend/libs/feedback/src/repositories/threaded-replies/index.ts | barrel | US-FBK01-005 | ST-FBK01-005-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/threaded-replies.dto.ts | ThreadedRepliesDto | US-FBK01-005 | ST-FBK01-005-BE-04 |
| backend/apps/platform-api/src/controllers/feedback/status-workflow.controller.ts | StatusWorkflowController | US-FBK01-006 | ST-FBK01-006-BE-01 |
| backend/libs/feedback/src/services/status-workflow.service.ts | StatusWorkflowService | US-FBK01-006 | ST-FBK01-006-BE-02 |
| backend/libs/feedback/src/repositories/status-workflow/contract.ts | StatusWorkflowRepository | US-FBK01-006 | ST-FBK01-006-BE-03 |
| backend/libs/feedback/src/repositories/status-workflow/database.ts | StatusWorkflowRepository | US-FBK01-006 | ST-FBK01-006-BE-03 |
| backend/libs/feedback/src/repositories/status-workflow/index.ts | barrel | US-FBK01-006 | ST-FBK01-006-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/status-workflow.dto.ts | StatusWorkflowDto | US-FBK01-006 | ST-FBK01-006-BE-04 |
| backend/libs/feedback/src/services/visibility-rules.rules.ts | VisibilityRulesRules | US-FBK01-007 | ST-FBK01-007-BE-01 |
| backend/libs/feedback/src/policies/visibility-rules.policy.ts | VisibilityRulesPolicy | US-FBK01-007 | ST-FBK01-007-BE-02 |
| backend/apps/platform-api/src/controllers/feedback/admin-feedback-console.controller.ts | AdminFeedbackConsoleController | US-FBK01-008 | ST-FBK01-008-BE-01 |
| backend/libs/feedback/src/services/admin-feedback-console.service.ts | AdminFeedbackConsoleService | US-FBK01-008 | ST-FBK01-008-BE-02 |
| backend/libs/feedback/src/repositories/admin-feedback-console/contract.ts | AdminFeedbackConsoleRepository | US-FBK01-008 | ST-FBK01-008-BE-03 |
| backend/libs/feedback/src/repositories/admin-feedback-console/database.ts | AdminFeedbackConsoleRepository | US-FBK01-008 | ST-FBK01-008-BE-03 |
| backend/libs/feedback/src/repositories/admin-feedback-console/index.ts | barrel | US-FBK01-008 | ST-FBK01-008-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/admin-feedback-console.dto.ts | AdminFeedbackConsoleDto | US-FBK01-008 | ST-FBK01-008-BE-04 |
| backend/apps/platform-api/src/controllers/feedback/feedback-windows.controller.ts | FeedbackWindowsController | US-FBK01-009 | ST-FBK01-009-BE-01 |
| backend/libs/feedback/src/services/feedback-windows.service.ts | FeedbackWindowsService | US-FBK01-009 | ST-FBK01-009-BE-02 |
| backend/libs/feedback/src/repositories/feedback-windows/contract.ts | FeedbackWindowsRepository | US-FBK01-009 | ST-FBK01-009-BE-03 |
| backend/libs/feedback/src/repositories/feedback-windows/database.ts | FeedbackWindowsRepository | US-FBK01-009 | ST-FBK01-009-BE-03 |
| backend/libs/feedback/src/repositories/feedback-windows/index.ts | barrel | US-FBK01-009 | ST-FBK01-009-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/feedback-windows.dto.ts | FeedbackWindowsDto | US-FBK01-009 | ST-FBK01-009-BE-04 |
| backend/apps/platform-api/src/controllers/feedback/export-reports.controller.ts | ExportReportsController | US-FBK01-010 | ST-FBK01-010-BE-01 |
| backend/libs/feedback/src/services/export-reports.service.ts | ExportReportsService | US-FBK01-010 | ST-FBK01-010-BE-02 |
| backend/libs/feedback/src/repositories/export-reports/contract.ts | ExportReportsRepository | US-FBK01-010 | ST-FBK01-010-BE-03 |
| backend/libs/feedback/src/repositories/export-reports/database.ts | ExportReportsRepository | US-FBK01-010 | ST-FBK01-010-BE-03 |
| backend/libs/feedback/src/repositories/export-reports/index.ts | barrel | US-FBK01-010 | ST-FBK01-010-BE-03 |
| backend/apps/platform-api/src/dtos/feedback/export-reports.dto.ts | ExportReportsDto | US-FBK01-010 | ST-FBK01-010-BE-04 |
| backend/libs/feedback/src/services/assignments-slas.rules.ts | AssignmentsSLAsRules | US-FBK01-011 | ST-FBK01-011-BE-01 |
| backend/libs/feedback/src/policies/assignments-slas.policy.ts | AssignmentsSLAsPolicy | US-FBK01-011 | ST-FBK01-011-BE-02 |
| backend/libs/feedback/src/services/highlights-private-notes.rules.ts | HighlightsPrivateNotesRules | US-FBK01-012 | ST-FBK01-012-BE-01 |
| backend/libs/feedback/src/policies/highlights-private-notes.policy.ts | HighlightsPrivateNotesPolicy | US-FBK01-012 | ST-FBK01-012-BE-02 |
| tests/security/fbk/test_security.py | FeedbackSecurityPack | US-FBK01-013 | ST-FBK01-013-IN-01 |
