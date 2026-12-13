# Pseudo-code of EPIC-PUB-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-PUB-01-publishing-and-viewer-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| backend/apps/platform-api/src/controllers/publishing/publish-unpublish.controller.ts | PublishUnpublishController | US-PUB01-001 | ST-PUB01-001-BE-01 |
| backend/libs/publishing/src/services/publish-unpublish.service.ts | PublishUnpublishService | US-PUB01-001 | ST-PUB01-001-BE-02 |
| backend/libs/publishing/src/repositories/publish-unpublish/contract.ts | PublishUnpublishRepository | US-PUB01-001 | ST-PUB01-001-BE-03 |
| backend/libs/publishing/src/repositories/publish-unpublish/database.ts | PublishUnpublishRepository | US-PUB01-001 | ST-PUB01-001-BE-03 |
| backend/libs/publishing/src/repositories/publish-unpublish/index.ts | barrel | US-PUB01-001 | ST-PUB01-001-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/publish-unpublish.dto.ts | PublishUnpublishDto | US-PUB01-001 | ST-PUB01-001-BE-04 |
| backend/apps/platform-api/src/controllers/publishing/audience-access-rules.controller.ts | AudienceAccessRulesController | US-PUB01-002 | ST-PUB01-002-BE-01 |
| backend/libs/publishing/src/services/audience-access-rules.service.ts | AudienceAccessRulesService | US-PUB01-002 | ST-PUB01-002-BE-02 |
| backend/libs/publishing/src/repositories/audience-access-rules/contract.ts | AudienceAccessRulesRepository | US-PUB01-002 | ST-PUB01-002-BE-03 |
| backend/libs/publishing/src/repositories/audience-access-rules/database.ts | AudienceAccessRulesRepository | US-PUB01-002 | ST-PUB01-002-BE-03 |
| backend/libs/publishing/src/repositories/audience-access-rules/index.ts | barrel | US-PUB01-002 | ST-PUB01-002-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/audience-access-rules.dto.ts | AudienceAccessRulesDto | US-PUB01-002 | ST-PUB01-002-BE-04 |
| backend/libs/publishing/src/services/structured-document-viewer-component.rules.ts | StructuredDocumentViewerComponentRules | US-PUB01-003 | ST-PUB01-003-BE-01 |
| backend/libs/publishing/src/policies/structured-document-viewer-component.policy.ts | StructuredDocumentViewerComponentPolicy | US-PUB01-003 | ST-PUB01-003-BE-02 |
| backend/libs/publishing/src/services/original-pdf-viewer-component.rules.ts | OriginalPDFViewerComponentRules | US-PUB01-004 | ST-PUB01-004-BE-01 |
| backend/libs/publishing/src/policies/original-pdf-viewer-component.policy.ts | OriginalPDFViewerComponentPolicy | US-PUB01-004 | ST-PUB01-004-BE-02 |
| backend/libs/publishing/src/services/theming-white-labelling.rules.ts | ThemingWhiteLabellingRules | US-PUB01-005 | ST-PUB01-005-BE-01 |
| backend/libs/publishing/src/policies/theming-white-labelling.policy.ts | ThemingWhiteLabellingPolicy | US-PUB01-005 | ST-PUB01-005-BE-02 |
| backend/libs/publishing/src/services/download-export-controls.rules.ts | DownloadExportControlsRules | US-PUB01-006 | ST-PUB01-006-BE-01 |
| backend/libs/publishing/src/policies/download-export-controls.policy.ts | DownloadExportControlsPolicy | US-PUB01-006 | ST-PUB01-006-BE-02 |
| backend/libs/publishing/src/services/accessibility.rules.ts | AccessibilityRules | US-PUB01-007 | ST-PUB01-007-BE-01 |
| backend/libs/publishing/src/policies/accessibility.policy.ts | AccessibilityPolicy | US-PUB01-007 | ST-PUB01-007-BE-02 |
| backend/apps/platform-api/src/controllers/publishing/scheduled-publishing-expiry.controller.ts | ScheduledPublishingExpiryController | US-PUB01-008 | ST-PUB01-008-BE-01 |
| backend/libs/publishing/src/services/scheduled-publishing-expiry.service.ts | ScheduledPublishingExpiryService | US-PUB01-008 | ST-PUB01-008-BE-02 |
| backend/libs/publishing/src/repositories/scheduled-publishing-expiry/contract.ts | ScheduledPublishingExpiryRepository | US-PUB01-008 | ST-PUB01-008-BE-03 |
| backend/libs/publishing/src/repositories/scheduled-publishing-expiry/database.ts | ScheduledPublishingExpiryRepository | US-PUB01-008 | ST-PUB01-008-BE-03 |
| backend/libs/publishing/src/repositories/scheduled-publishing-expiry/index.ts | barrel | US-PUB01-008 | ST-PUB01-008-BE-03 |
| backend/apps/platform-api/src/dtos/publishing/scheduled-publishing-expiry.dto.ts | ScheduledPublishingExpiryDto | US-PUB01-008 | ST-PUB01-008-BE-04 |
| tests/security/pub/test_security.py | PublishingSecurityPack | US-PUB01-009 | ST-PUB01-009-IN-01 |
