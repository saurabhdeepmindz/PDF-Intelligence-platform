# Pseudo-code of EPIC-USG-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/usage/components/PlansAndQuotasPage/PlansAndQuotasPage.tsx | PlansAndQuotasPage | US-USG01-001 | ST-USG01-001-FE-01 |
| frontend/src/features/usage/hooks/usePlansAndQuotas.ts | usePlansAndQuotas | US-USG01-001 | ST-USG01-001-FE-02 |
| frontend/src/features/usage/services/plansandquotas.service.ts | PlansAndQuotasService | US-USG01-001 | ST-USG01-001-FE-03 |
| frontend/src/features/usage/schemas/plansandquotas.schema.ts | PlansAndQuotasSchema | US-USG01-001 | ST-USG01-001-FE-04 |
| frontend/src/features/usage/components/UsageAndBillingExportPage/UsageAndBillingExportPage.tsx | UsageAndBillingExportPage | US-USG01-002, US-USG01-003 | ST-USG01-002-FE-01, ST-USG01-003-FE-01 |
| frontend/src/features/usage/hooks/useUsageAndBillingExport.ts | useUsageAndBillingExport | US-USG01-002, US-USG01-003 | ST-USG01-002-FE-02, ST-USG01-003-FE-02 |
| frontend/src/features/usage/services/usageandbillingexport.service.ts | UsageAndBillingExportService | US-USG01-002, US-USG01-003 | ST-USG01-002-FE-03, ST-USG01-003-FE-03 |
| frontend/src/features/usage/schemas/usageandbillingexport.schema.ts | UsageAndBillingExportSchema | US-USG01-002, US-USG01-003 | ST-USG01-002-FE-04, ST-USG01-003-FE-04 |
| backend/apps/platform-api/src/controllers/plans-usage/usage-metering.controller.ts | UsageMeteringController | US-USG01-004 | ST-USG01-004-BE-01 |
| backend/libs/plans-usage/src/services/usage-metering.service.ts | UsageMeteringService | US-USG01-004 | ST-USG01-004-BE-02 |
| backend/libs/plans-usage/src/repositories/usage-metering/contract.ts | UsageMeteringRepository | US-USG01-004 | ST-USG01-004-BE-03 |
| backend/libs/plans-usage/src/repositories/usage-metering/database.ts | UsageMeteringRepository | US-USG01-004 | ST-USG01-004-BE-03 |
| backend/libs/plans-usage/src/repositories/usage-metering/index.ts | barrel | US-USG01-004 | ST-USG01-004-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/usage-metering.dto.ts | UsageMeteringDto | US-USG01-004 | ST-USG01-004-BE-04 |
| backend/apps/platform-api/src/controllers/plans-usage/quotas-limits.controller.ts | QuotasLimitsController | US-USG01-005 | ST-USG01-005-BE-01 |
| backend/libs/plans-usage/src/services/quotas-limits.service.ts | QuotasLimitsService | US-USG01-005 | ST-USG01-005-BE-02 |
| backend/libs/plans-usage/src/repositories/quotas-limits/contract.ts | QuotasLimitsRepository | US-USG01-005 | ST-USG01-005-BE-03 |
| backend/libs/plans-usage/src/repositories/quotas-limits/database.ts | QuotasLimitsRepository | US-USG01-005 | ST-USG01-005-BE-03 |
| backend/libs/plans-usage/src/repositories/quotas-limits/index.ts | barrel | US-USG01-005 | ST-USG01-005-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/quotas-limits.dto.ts | QuotasLimitsDto | US-USG01-005 | ST-USG01-005-BE-04 |
| backend/apps/platform-api/src/controllers/plans-usage/plans-entitlements.controller.ts | PlansEntitlementsController | US-USG01-006 | ST-USG01-006-BE-01 |
| backend/libs/plans-usage/src/services/plans-entitlements.service.ts | PlansEntitlementsService | US-USG01-006 | ST-USG01-006-BE-02 |
| backend/libs/plans-usage/src/repositories/plans-entitlements/contract.ts | PlansEntitlementsRepository | US-USG01-006 | ST-USG01-006-BE-03 |
| backend/libs/plans-usage/src/repositories/plans-entitlements/database.ts | PlansEntitlementsRepository | US-USG01-006 | ST-USG01-006-BE-03 |
| backend/libs/plans-usage/src/repositories/plans-entitlements/index.ts | barrel | US-USG01-006 | ST-USG01-006-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/plans-entitlements.dto.ts | PlansEntitlementsDto | US-USG01-006 | ST-USG01-006-BE-04 |
| backend/apps/platform-api/src/controllers/plans-usage/usage-reports-export.controller.ts | UsageReportsExportController | US-USG01-007 | ST-USG01-007-BE-01 |
| backend/libs/plans-usage/src/services/usage-reports-export.service.ts | UsageReportsExportService | US-USG01-007 | ST-USG01-007-BE-02 |
| backend/libs/plans-usage/src/repositories/usage-reports-export/contract.ts | UsageReportsExportRepository | US-USG01-007 | ST-USG01-007-BE-03 |
| backend/libs/plans-usage/src/repositories/usage-reports-export/database.ts | UsageReportsExportRepository | US-USG01-007 | ST-USG01-007-BE-03 |
| backend/libs/plans-usage/src/repositories/usage-reports-export/index.ts | barrel | US-USG01-007 | ST-USG01-007-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/usage-reports-export.dto.ts | UsageReportsExportDto | US-USG01-007 | ST-USG01-007-BE-04 |
| backend/apps/platform-api/src/controllers/plans-usage/licence-management-on-premise.controller.ts | LicenceManagementOnPremiseController | US-USG01-008 | ST-USG01-008-BE-01 |
| backend/libs/plans-usage/src/services/licence-management-on-premise.service.ts | LicenceManagementOnPremiseService | US-USG01-008 | ST-USG01-008-BE-02 |
| backend/libs/plans-usage/src/repositories/licence-management-on-premise/contract.ts | LicenceManagementOnPremiseRepository | US-USG01-008 | ST-USG01-008-BE-03 |
| backend/libs/plans-usage/src/repositories/licence-management-on-premise/database.ts | LicenceManagementOnPremiseRepository | US-USG01-008 | ST-USG01-008-BE-03 |
| backend/libs/plans-usage/src/repositories/licence-management-on-premise/index.ts | barrel | US-USG01-008 | ST-USG01-008-BE-03 |
| backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts | LicenceManagementOnPremiseDto | US-USG01-008 | ST-USG01-008-BE-04 |
| tests/security/usg/test_security.py | PlansUsageSecurityPack | US-USG01-009 | ST-USG01-009-IN-01 |
