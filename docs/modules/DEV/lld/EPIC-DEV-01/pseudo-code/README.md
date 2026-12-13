# Pseudo-code of EPIC-DEV-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-DEV-01-developer-experience-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/developer/components/DeveloperPortalPage/DeveloperPortalPage.tsx | DeveloperPortalPage | US-DEV01-001 | ST-DEV01-001-FE-01 |
| frontend/src/features/developer/hooks/useDeveloperPortal.ts | useDeveloperPortal | US-DEV01-001 | ST-DEV01-001-FE-02 |
| frontend/src/features/developer/services/developerportal.service.ts | DeveloperPortalService | US-DEV01-001 | ST-DEV01-001-FE-03 |
| frontend/src/features/developer/schemas/developerportal.schema.ts | DeveloperPortalSchema | US-DEV01-001 | ST-DEV01-001-FE-04 |
| frontend/src/features/developer/components/APIVersionsAndLimitsPage/APIVersionsAndLimitsPage.tsx | APIVersionsAndLimitsPage | US-DEV01-002 | ST-DEV01-002-FE-01 |
| frontend/src/features/developer/hooks/useAPIVersionsAndLimits.ts | useAPIVersionsAndLimits | US-DEV01-002 | ST-DEV01-002-FE-02 |
| frontend/src/features/developer/services/apiversionsandlimits.service.ts | APIVersionsAndLimitsService | US-DEV01-002 | ST-DEV01-002-FE-03 |
| frontend/src/features/developer/schemas/apiversionsandlimits.schema.ts | APIVersionsAndLimitsSchema | US-DEV01-002 | ST-DEV01-002-FE-04 |
| backend/libs/developer/src/services/language-sdks.rules.ts | LanguageSDKsRules | US-DEV01-003 | ST-DEV01-003-BE-01 |
| backend/libs/developer/src/policies/language-sdks.policy.ts | LanguageSDKsPolicy | US-DEV01-003 | ST-DEV01-003-BE-02 |
| backend/libs/developer/src/services/rest-api.rules.ts | RESTAPIRules | US-DEV01-004 | ST-DEV01-004-BE-01 |
| backend/libs/developer/src/policies/rest-api.policy.ts | RESTAPIPolicy | US-DEV01-004 | ST-DEV01-004-BE-02 |
| backend/libs/developer/src/services/embeddable-ui-components.rules.ts | EmbeddableUIComponentsRules | US-DEV01-005 | ST-DEV01-005-BE-01 |
| backend/libs/developer/src/policies/embeddable-ui-components.policy.ts | EmbeddableUIComponentsPolicy | US-DEV01-005 | ST-DEV01-005-BE-02 |
| backend/libs/developer/src/services/embedded-in-process-mode.rules.ts | EmbeddedInProcessModeRules | US-DEV01-006 | ST-DEV01-006-BE-01 |
| backend/libs/developer/src/policies/embedded-in-process-mode.policy.ts | EmbeddedInProcessModePolicy | US-DEV01-006 | ST-DEV01-006-BE-02 |
| backend/apps/platform-api/src/controllers/developer/api-keys-oauth-clients.controller.ts | APIKeysOAuthClientsController | US-DEV01-007 | ST-DEV01-007-BE-01 |
| backend/libs/developer/src/services/api-keys-oauth-clients.service.ts | APIKeysOAuthClientsService | US-DEV01-007 | ST-DEV01-007-BE-02 |
| backend/libs/developer/src/repositories/api-keys-oauth-clients/contract.ts | APIKeysOAuthClientsRepository | US-DEV01-007 | ST-DEV01-007-BE-03 |
| backend/libs/developer/src/repositories/api-keys-oauth-clients/database.ts | APIKeysOAuthClientsRepository | US-DEV01-007 | ST-DEV01-007-BE-03 |
| backend/libs/developer/src/repositories/api-keys-oauth-clients/index.ts | barrel | US-DEV01-007 | ST-DEV01-007-BE-03 |
| backend/apps/platform-api/src/dtos/developer/api-keys-oauth-clients.dto.ts | APIKeysOAuthClientsDto | US-DEV01-007 | ST-DEV01-007-BE-04 |
| backend/apps/platform-api/src/controllers/developer/developer-portal-docs.controller.ts | DeveloperPortalDocsController | US-DEV01-008 | ST-DEV01-008-BE-01 |
| backend/libs/developer/src/services/developer-portal-docs.service.ts | DeveloperPortalDocsService | US-DEV01-008 | ST-DEV01-008-BE-02 |
| backend/libs/developer/src/repositories/developer-portal-docs/contract.ts | DeveloperPortalDocsRepository | US-DEV01-008 | ST-DEV01-008-BE-03 |
| backend/libs/developer/src/repositories/developer-portal-docs/database.ts | DeveloperPortalDocsRepository | US-DEV01-008 | ST-DEV01-008-BE-03 |
| backend/libs/developer/src/repositories/developer-portal-docs/index.ts | barrel | US-DEV01-008 | ST-DEV01-008-BE-03 |
| backend/apps/platform-api/src/dtos/developer/developer-portal-docs.dto.ts | DeveloperPortalDocsDto | US-DEV01-008 | ST-DEV01-008-BE-04 |
| backend/apps/platform-api/src/controllers/developer/api-versioning-backward-compatibility.controller.ts | APIVersioningBackwardCompatibilityController | US-DEV01-009 | ST-DEV01-009-BE-01 |
| backend/libs/developer/src/services/api-versioning-backward-compatibility.service.ts | APIVersioningBackwardCompatibilityService | US-DEV01-009 | ST-DEV01-009-BE-02 |
| backend/libs/developer/src/repositories/api-versioning-backward-compatibility/contract.ts | APIVersioningBackwardCompatibilityRepository | US-DEV01-009 | ST-DEV01-009-BE-03 |
| backend/libs/developer/src/repositories/api-versioning-backward-compatibility/database.ts | APIVersioningBackwardCompatibilityRepository | US-DEV01-009 | ST-DEV01-009-BE-03 |
| backend/libs/developer/src/repositories/api-versioning-backward-compatibility/index.ts | barrel | US-DEV01-009 | ST-DEV01-009-BE-03 |
| backend/apps/platform-api/src/dtos/developer/api-versioning-backward-compatibility.dto.ts | APIVersioningBackwardCompatibilityDto | US-DEV01-009 | ST-DEV01-009-BE-04 |
| backend/libs/developer/src/services/cli-tool.rules.ts | CLIToolRules | US-DEV01-010 | ST-DEV01-010-BE-01 |
| backend/libs/developer/src/policies/cli-tool.policy.ts | CLIToolPolicy | US-DEV01-010 | ST-DEV01-010-BE-02 |
| backend/apps/platform-api/src/controllers/developer/idempotency-rate-limit-headers.controller.ts | IdempotencyRateLimitHeadersController | US-DEV01-011 | ST-DEV01-011-BE-01 |
| backend/libs/developer/src/services/idempotency-rate-limit-headers.service.ts | IdempotencyRateLimitHeadersService | US-DEV01-011 | ST-DEV01-011-BE-02 |
| backend/libs/developer/src/repositories/idempotency-rate-limit-headers/contract.ts | IdempotencyRateLimitHeadersRepository | US-DEV01-011 | ST-DEV01-011-BE-03 |
| backend/libs/developer/src/repositories/idempotency-rate-limit-headers/database.ts | IdempotencyRateLimitHeadersRepository | US-DEV01-011 | ST-DEV01-011-BE-03 |
| backend/libs/developer/src/repositories/idempotency-rate-limit-headers/index.ts | barrel | US-DEV01-011 | ST-DEV01-011-BE-03 |
| backend/apps/platform-api/src/dtos/developer/idempotency-rate-limit-headers.dto.ts | IdempotencyRateLimitHeadersDto | US-DEV01-011 | ST-DEV01-011-BE-04 |
| tests/security/dev/test_security.py | DeveloperSecurityPack | US-DEV01-012 | ST-DEV01-012-IN-01 |
