# Pseudo-code of EPIC-AUD-01

Status pseudo. Written 11 Dec 2026 from `LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md` (v0.1). One file per class of the LLD file tables; bodies are `TODO` steps; `/prd` copies the files of the stories in a sprint into the source tree.

| File | Class | Stories | Sub-tasks |
|---|---|---|---|
| frontend/src/features/audit/components/AuditTrailPage/AuditTrailPage.tsx | AuditTrailPage | US-AUD01-001, US-AUD01-003 | ST-AUD01-001-FE-01, ST-AUD01-003-FE-01 |
| frontend/src/features/audit/hooks/useAuditTrail.ts | useAuditTrail | US-AUD01-001, US-AUD01-003 | ST-AUD01-001-FE-02, ST-AUD01-003-FE-02 |
| frontend/src/features/audit/services/audittrail.service.ts | AuditTrailService | US-AUD01-001, US-AUD01-003 | ST-AUD01-001-FE-03, ST-AUD01-003-FE-03 |
| frontend/src/features/audit/schemas/audittrail.schema.ts | AuditTrailSchema | US-AUD01-001, US-AUD01-003 | ST-AUD01-001-FE-04, ST-AUD01-003-FE-04 |
| frontend/src/features/audit/components/AnalyticsPage/AnalyticsPage.tsx | AnalyticsPage | US-AUD01-002 | ST-AUD01-002-FE-01 |
| frontend/src/features/audit/hooks/useAnalytics.ts | useAnalytics | US-AUD01-002 | ST-AUD01-002-FE-02 |
| frontend/src/features/audit/services/analytics.service.ts | AnalyticsService | US-AUD01-002 | ST-AUD01-002-FE-03 |
| frontend/src/features/audit/schemas/analytics.schema.ts | AnalyticsSchema | US-AUD01-002 | ST-AUD01-002-FE-04 |
| backend/apps/platform-api/src/controllers/audit-analytics/audit-trail.controller.ts | AuditTrailController | US-AUD01-004 | ST-AUD01-004-BE-01 |
| backend/libs/audit-analytics/src/services/audit-trail.service.ts | AuditTrailService | US-AUD01-004 | ST-AUD01-004-BE-02 |
| backend/libs/audit-analytics/src/repositories/audit-trail/contract.ts | AuditTrailRepository | US-AUD01-004 | ST-AUD01-004-BE-03 |
| backend/libs/audit-analytics/src/repositories/audit-trail/database.ts | AuditTrailRepository | US-AUD01-004 | ST-AUD01-004-BE-03 |
| backend/libs/audit-analytics/src/repositories/audit-trail/index.ts | barrel | US-AUD01-004 | ST-AUD01-004-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/audit-trail.dto.ts | AuditTrailDto | US-AUD01-004 | ST-AUD01-004-BE-04 |
| backend/apps/platform-api/src/controllers/audit-analytics/processing-analytics.controller.ts | ProcessingAnalyticsController | US-AUD01-005 | ST-AUD01-005-BE-01 |
| backend/libs/audit-analytics/src/services/processing-analytics.service.ts | ProcessingAnalyticsService | US-AUD01-005 | ST-AUD01-005-BE-02 |
| backend/libs/audit-analytics/src/repositories/processing-analytics/contract.ts | ProcessingAnalyticsRepository | US-AUD01-005 | ST-AUD01-005-BE-03 |
| backend/libs/audit-analytics/src/repositories/processing-analytics/database.ts | ProcessingAnalyticsRepository | US-AUD01-005 | ST-AUD01-005-BE-03 |
| backend/libs/audit-analytics/src/repositories/processing-analytics/index.ts | barrel | US-AUD01-005 | ST-AUD01-005-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/processing-analytics.dto.ts | ProcessingAnalyticsDto | US-AUD01-005 | ST-AUD01-005-BE-04 |
| backend/apps/platform-api/src/controllers/audit-analytics/quality-analytics.controller.ts | QualityAnalyticsController | US-AUD01-006 | ST-AUD01-006-BE-01 |
| backend/libs/audit-analytics/src/services/quality-analytics.service.ts | QualityAnalyticsService | US-AUD01-006 | ST-AUD01-006-BE-02 |
| backend/libs/audit-analytics/src/repositories/quality-analytics/contract.ts | QualityAnalyticsRepository | US-AUD01-006 | ST-AUD01-006-BE-03 |
| backend/libs/audit-analytics/src/repositories/quality-analytics/database.ts | QualityAnalyticsRepository | US-AUD01-006 | ST-AUD01-006-BE-03 |
| backend/libs/audit-analytics/src/repositories/quality-analytics/index.ts | barrel | US-AUD01-006 | ST-AUD01-006-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/quality-analytics.dto.ts | QualityAnalyticsDto | US-AUD01-006 | ST-AUD01-006-BE-04 |
| backend/apps/platform-api/src/controllers/audit-analytics/engagement-analytics.controller.ts | EngagementAnalyticsController | US-AUD01-007 | ST-AUD01-007-BE-01 |
| backend/libs/audit-analytics/src/services/engagement-analytics.service.ts | EngagementAnalyticsService | US-AUD01-007 | ST-AUD01-007-BE-02 |
| backend/libs/audit-analytics/src/repositories/engagement-analytics/contract.ts | EngagementAnalyticsRepository | US-AUD01-007 | ST-AUD01-007-BE-03 |
| backend/libs/audit-analytics/src/repositories/engagement-analytics/database.ts | EngagementAnalyticsRepository | US-AUD01-007 | ST-AUD01-007-BE-03 |
| backend/libs/audit-analytics/src/repositories/engagement-analytics/index.ts | barrel | US-AUD01-007 | ST-AUD01-007-BE-03 |
| backend/apps/platform-api/src/dtos/audit-analytics/engagement-analytics.dto.ts | EngagementAnalyticsDto | US-AUD01-007 | ST-AUD01-007-BE-04 |
| backend/libs/audit-analytics/src/services/logs-metrics-tracing-export.rules.ts | LogsMetricsTracingExportRules | US-AUD01-008 | ST-AUD01-008-BE-01 |
| backend/libs/audit-analytics/src/policies/logs-metrics-tracing-export.policy.ts | LogsMetricsTracingExportPolicy | US-AUD01-008 | ST-AUD01-008-BE-02 |
| tests/security/aud/test_security.py | AuditAnalyticsSecurityPack | US-AUD01-009 | ST-AUD01-009-IN-01 |
