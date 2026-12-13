# Pseudo-code of EPIC-ADM-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-ADM-01-administration-consoles-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/monitoring/components/PlatformDashboardPage/PlatformDashboardPage.tsx | PlatformDashboardPage | US-ADM01-001 | ST-ADM01-001-FE-01 |
| frontend/src/features/monitoring/hooks/usePlatformDashboard.ts | usePlatformDashboard | US-ADM01-001 | ST-ADM01-001-FE-02 |
| frontend/src/features/monitoring/services/platformdashboard.service.ts | PlatformDashboardService | US-ADM01-001 | ST-ADM01-001-FE-03 |
| frontend/src/features/monitoring/schemas/platformdashboard.schema.ts | PlatformDashboardSchema | US-ADM01-001 | ST-ADM01-001-FE-04 |
| frontend/src/features/monitoring/components/HealthAndStatusPage/HealthAndStatusPage.tsx | HealthAndStatusPage | US-ADM01-002 | ST-ADM01-002-FE-01 |
| frontend/src/features/monitoring/hooks/useHealthAndStatus.ts | useHealthAndStatus | US-ADM01-002 | ST-ADM01-002-FE-02 |
| frontend/src/features/monitoring/services/healthandstatus.service.ts | HealthAndStatusService | US-ADM01-002 | ST-ADM01-002-FE-03 |
| frontend/src/features/monitoring/schemas/healthandstatus.schema.ts | HealthAndStatusSchema | US-ADM01-002 | ST-ADM01-002-FE-04 |
| frontend/src/features/monitoring/components/TenantHomePage/TenantHomePage.tsx | TenantHomePage | US-ADM01-003 | ST-ADM01-003-FE-01 |
| frontend/src/features/monitoring/hooks/useTenantHome.ts | useTenantHome | US-ADM01-003 | ST-ADM01-003-FE-02 |
| frontend/src/features/monitoring/services/tenanthome.service.ts | TenantHomeService | US-ADM01-003 | ST-ADM01-003-FE-03 |
| frontend/src/features/monitoring/schemas/tenanthome.schema.ts | TenantHomeSchema | US-ADM01-003 | ST-ADM01-003-FE-04 |
| frontend/src/features/monitoring/components/TenantSettingsAndBrandingPage/TenantSettingsAndBrandingPage.tsx | TenantSettingsAndBrandingPage | US-ADM01-004 | ST-ADM01-004-FE-01 |
| frontend/src/features/monitoring/hooks/useTenantSettingsAndBranding.ts | useTenantSettingsAndBranding | US-ADM01-004 | ST-ADM01-004-FE-02 |
| frontend/src/features/monitoring/services/tenantsettingsandbranding.service.ts | TenantSettingsAndBrandingService | US-ADM01-004 | ST-ADM01-004-FE-03 |
| frontend/src/features/monitoring/schemas/tenantsettingsandbranding.schema.ts | TenantSettingsAndBrandingSchema | US-ADM01-004 | ST-ADM01-004-FE-04 |
| backend/libs/admin-console-api/src/services/platform-administration.rules.ts | PlatformAdministrationRules | US-ADM01-005 | ST-ADM01-005-BE-01 |
| backend/libs/admin-console-api/src/policies/platform-administration.policy.ts | PlatformAdministrationPolicy | US-ADM01-005 | ST-ADM01-005-BE-02 |
| backend/libs/admin-console-api/src/services/tenant-administration.rules.ts | TenantAdministrationRules | US-ADM01-006 | ST-ADM01-006-BE-01 |
| backend/libs/admin-console-api/src/policies/tenant-administration.policy.ts | TenantAdministrationPolicy | US-ADM01-006 | ST-ADM01-006-BE-02 |
| backend/libs/admin-console-api/src/services/document-operations-dashboard.rules.ts | DocumentOperationsDashboardRules | US-ADM01-007 | ST-ADM01-007-BE-01 |
| backend/libs/admin-console-api/src/policies/document-operations-dashboard.policy.ts | DocumentOperationsDashboardPolicy | US-ADM01-007 | ST-ADM01-007-BE-02 |
| backend/libs/admin-console-api/src/services/configuration-management.rules.ts | ConfigurationManagementRules | US-ADM01-008 | ST-ADM01-008-BE-01 |
| backend/libs/admin-console-api/src/policies/configuration-management.policy.ts | ConfigurationManagementPolicy | US-ADM01-008 | ST-ADM01-008-BE-02 |
| backend/apps/platform-api/src/controllers/admin-console-api/health-status-view.controller.ts | HealthStatusViewController | US-ADM01-009 | ST-ADM01-009-BE-01 |
| backend/libs/admin-console-api/src/services/health-status-view.service.ts | HealthStatusViewService | US-ADM01-009 | ST-ADM01-009-BE-02 |
| backend/libs/admin-console-api/src/repositories/health-status-view/contract.ts | HealthStatusViewRepository | US-ADM01-009 | ST-ADM01-009-BE-03 |
| backend/libs/admin-console-api/src/repositories/health-status-view/database.ts | HealthStatusViewRepository | US-ADM01-009 | ST-ADM01-009-BE-03 |
| backend/libs/admin-console-api/src/repositories/health-status-view/index.ts | barrel | US-ADM01-009 | ST-ADM01-009-BE-03 |
| backend/apps/platform-api/src/dtos/admin-console-api/health-status-view.dto.ts | HealthStatusViewDto | US-ADM01-009 | ST-ADM01-009-BE-04 |
| tests/security/adm/test_security.py | AdminConsoleApiSecurityPack | US-ADM01-010 | ST-ADM01-010-IN-01 |
