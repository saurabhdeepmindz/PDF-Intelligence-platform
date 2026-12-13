# Pseudo-code of EPIC-TEN-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-TEN-01-tenant-management-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/tenants/components/TenantsPage/TenantsPage.tsx | TenantsPage | US-TEN01-001 | ST-TEN01-001-FE-01 |
| frontend/src/features/tenants/hooks/useTenants.ts | useTenants | US-TEN01-001 | ST-TEN01-001-FE-02 |
| frontend/src/features/tenants/services/tenants.service.ts | TenantsService | US-TEN01-001 | ST-TEN01-001-FE-03 |
| frontend/src/features/tenants/schemas/tenants.schema.ts | TenantsSchema | US-TEN01-001 | ST-TEN01-001-FE-04 |
| frontend/src/features/tenants/components/TenantConfigurationPage/TenantConfigurationPage.tsx | TenantConfigurationPage | US-TEN01-002 | ST-TEN01-002-FE-01 |
| frontend/src/features/tenants/hooks/useTenantConfiguration.ts | useTenantConfiguration | US-TEN01-002 | ST-TEN01-002-FE-02 |
| frontend/src/features/tenants/services/tenantconfiguration.service.ts | TenantConfigurationService | US-TEN01-002 | ST-TEN01-002-FE-03 |
| frontend/src/features/tenants/schemas/tenantconfiguration.schema.ts | TenantConfigurationSchema | US-TEN01-002 | ST-TEN01-002-FE-04 |
| frontend/src/features/tenants/components/IsolationKeysAndRegionPage/IsolationKeysAndRegionPage.tsx | IsolationKeysAndRegionPage | US-TEN01-003 | ST-TEN01-003-FE-01 |
| frontend/src/features/tenants/hooks/useIsolationKeysAndRegion.ts | useIsolationKeysAndRegion | US-TEN01-003 | ST-TEN01-003-FE-02 |
| frontend/src/features/tenants/services/isolationkeysandregion.service.ts | IsolationKeysAndRegionService | US-TEN01-003 | ST-TEN01-003-FE-03 |
| frontend/src/features/tenants/schemas/isolationkeysandregion.schema.ts | IsolationKeysAndRegionSchema | US-TEN01-003 | ST-TEN01-003-FE-04 |
| backend/apps/platform-api/src/controllers/tenancy/tenant-onboarding.controller.ts | TenantOnboardingController | US-TEN01-004 | ST-TEN01-004-BE-01 |
| backend/libs/tenancy/src/services/tenant-onboarding.service.ts | TenantOnboardingService | US-TEN01-004 | ST-TEN01-004-BE-02 |
| backend/libs/tenancy/src/repositories/tenant-onboarding/contract.ts | TenantOnboardingRepository | US-TEN01-004 | ST-TEN01-004-BE-03 |
| backend/libs/tenancy/src/repositories/tenant-onboarding/database.ts | TenantOnboardingRepository | US-TEN01-004 | ST-TEN01-004-BE-03 |
| backend/libs/tenancy/src/repositories/tenant-onboarding/index.ts | barrel | US-TEN01-004 | ST-TEN01-004-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/tenant-onboarding.dto.ts | TenantOnboardingDto | US-TEN01-004 | ST-TEN01-004-BE-04 |
| backend/libs/tenancy/src/services/data-isolation.rules.ts | DataIsolationRules | US-TEN01-005 | ST-TEN01-005-BE-01 |
| backend/libs/tenancy/src/policies/data-isolation.policy.ts | DataIsolationPolicy | US-TEN01-005 | ST-TEN01-005-BE-02 |
| backend/apps/platform-api/src/controllers/tenancy/tenant-level-configuration.controller.ts | TenantLevelConfigurationController | US-TEN01-006 | ST-TEN01-006-BE-01 |
| backend/libs/tenancy/src/services/tenant-level-configuration.service.ts | TenantLevelConfigurationService | US-TEN01-006 | ST-TEN01-006-BE-02 |
| backend/libs/tenancy/src/repositories/tenant-level-configuration/contract.ts | TenantLevelConfigurationRepository | US-TEN01-006 | ST-TEN01-006-BE-03 |
| backend/libs/tenancy/src/repositories/tenant-level-configuration/database.ts | TenantLevelConfigurationRepository | US-TEN01-006 | ST-TEN01-006-BE-03 |
| backend/libs/tenancy/src/repositories/tenant-level-configuration/index.ts | barrel | US-TEN01-006 | ST-TEN01-006-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/tenant-level-configuration.dto.ts | TenantLevelConfigurationDto | US-TEN01-006 | ST-TEN01-006-BE-04 |
| backend/apps/platform-api/src/controllers/tenancy/sub-tenants-workspaces.controller.ts | SubTenantsWorkspacesController | US-TEN01-007 | ST-TEN01-007-BE-01 |
| backend/libs/tenancy/src/services/sub-tenants-workspaces.service.ts | SubTenantsWorkspacesService | US-TEN01-007 | ST-TEN01-007-BE-02 |
| backend/libs/tenancy/src/repositories/sub-tenants-workspaces/contract.ts | SubTenantsWorkspacesRepository | US-TEN01-007 | ST-TEN01-007-BE-03 |
| backend/libs/tenancy/src/repositories/sub-tenants-workspaces/database.ts | SubTenantsWorkspacesRepository | US-TEN01-007 | ST-TEN01-007-BE-03 |
| backend/libs/tenancy/src/repositories/sub-tenants-workspaces/index.ts | barrel | US-TEN01-007 | ST-TEN01-007-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/sub-tenants-workspaces.dto.ts | SubTenantsWorkspacesDto | US-TEN01-007 | ST-TEN01-007-BE-04 |
| backend/apps/platform-api/src/controllers/tenancy/isolation-tiers.controller.ts | IsolationTiersController | US-TEN01-008 | ST-TEN01-008-BE-01 |
| backend/libs/tenancy/src/services/isolation-tiers.service.ts | IsolationTiersService | US-TEN01-008 | ST-TEN01-008-BE-02 |
| backend/libs/tenancy/src/repositories/isolation-tiers/contract.ts | IsolationTiersRepository | US-TEN01-008 | ST-TEN01-008-BE-03 |
| backend/libs/tenancy/src/repositories/isolation-tiers/database.ts | IsolationTiersRepository | US-TEN01-008 | ST-TEN01-008-BE-03 |
| backend/libs/tenancy/src/repositories/isolation-tiers/index.ts | barrel | US-TEN01-008 | ST-TEN01-008-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/isolation-tiers.dto.ts | IsolationTiersDto | US-TEN01-008 | ST-TEN01-008-BE-04 |
| backend/apps/platform-api/src/controllers/tenancy/bring-your-own-keys-models.controller.ts | BringYourOwnKeysModelsController | US-TEN01-009 | ST-TEN01-009-BE-01 |
| backend/libs/tenancy/src/services/bring-your-own-keys-models.service.ts | BringYourOwnKeysModelsService | US-TEN01-009 | ST-TEN01-009-BE-02 |
| backend/libs/tenancy/src/repositories/bring-your-own-keys-models/contract.ts | BringYourOwnKeysModelsRepository | US-TEN01-009 | ST-TEN01-009-BE-03 |
| backend/libs/tenancy/src/repositories/bring-your-own-keys-models/database.ts | BringYourOwnKeysModelsRepository | US-TEN01-009 | ST-TEN01-009-BE-03 |
| backend/libs/tenancy/src/repositories/bring-your-own-keys-models/index.ts | barrel | US-TEN01-009 | ST-TEN01-009-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/bring-your-own-keys-models.dto.ts | BringYourOwnKeysModelsDto | US-TEN01-009 | ST-TEN01-009-BE-04 |
| backend/apps/platform-api/src/controllers/tenancy/data-residency.controller.ts | DataResidencyController | US-TEN01-010 | ST-TEN01-010-BE-01 |
| backend/libs/tenancy/src/services/data-residency.service.ts | DataResidencyService | US-TEN01-010 | ST-TEN01-010-BE-02 |
| backend/libs/tenancy/src/repositories/data-residency/contract.ts | DataResidencyRepository | US-TEN01-010 | ST-TEN01-010-BE-03 |
| backend/libs/tenancy/src/repositories/data-residency/database.ts | DataResidencyRepository | US-TEN01-010 | ST-TEN01-010-BE-03 |
| backend/libs/tenancy/src/repositories/data-residency/index.ts | barrel | US-TEN01-010 | ST-TEN01-010-BE-03 |
| backend/apps/platform-api/src/dtos/tenancy/data-residency.dto.ts | DataResidencyDto | US-TEN01-010 | ST-TEN01-010-BE-04 |
| tests/security/ten/test_security.py | TenancySecurityPack | US-TEN01-011 | ST-TEN01-011-IN-01 |
