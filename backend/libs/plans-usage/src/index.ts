/**
 * @file    index.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Public exports of the plans-usage library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-02
 */


export { PlansEntitlementsService, FeatureNotInPlan } from './services/plans-entitlements.service';
export type { PlanView, EntitlementPort } from './services/plans-entitlements.service';
export { PrismaPlansEntitlementsRepository } from './repositories/plans-entitlements';
export type { PlansEntitlementsRepository, PlanRecord } from './repositories/plans-entitlements';
export { FEATURES, LIMIT_KEYS, MAX_PLANS, PLAN_RULES, checkCreate, checkChange, effectiveOf, planNeededFor, startOfNextPeriod } from './plan-rules';
export type { Feature, LimitKey, Limits, PlanSettings } from './plan-rules';
export { QuotasLimitsService, LimitReached } from './services/quotas-limits.service';
export type { QuotaView, PlanLimitsPort, QuotaAlertPort } from './services/quotas-limits.service';
export { PrismaQuotasLimitsRepository } from './repositories/quotas-limits';
export type { QuotasLimitsRepository } from './repositories/quotas-limits';
export { DEFAULT_SOFT_RATIO, checkQuotaBody, effectiveLimits, decideUse } from './quota-rules';
export type { Override, Overrides, EffectiveLimit, UseDecision, UseState } from './quota-rules';
export { UsageMeteringService } from './services/usage-metering.service';
export type { UsageSummaryView, UsageEntryInput, UsageRecorderPort, LimitsPort } from './services/usage-metering.service';
export { PrismaUsageMeteringRepository } from './repositories/usage-metering';
export type { UsageMeteringRepository } from './repositories/usage-metering';
export { METRICS, SOURCE_TYPES, periodOf, summaryLines } from './metering-rules';
export type { Metric, SourceType, Totals, UsageTotalsPort, MetricLine } from './metering-rules';
export { LicenceManagementOnPremiseService } from './services/licence-management-on-premise.service';
export type { LicenceView, LicenceModeView, LicenceAlertPort } from './services/licence-management-on-premise.service';
export { PrismaLicenceManagementRepository } from './repositories/licence-management-on-premise';
export type { LicenceManagementRepository } from './repositories/licence-management-on-premise';
export { WARN_DAYS, KEY_PREFIX, checkKey, digestOf, stateOf, modeOf } from './licence-rules';
export type { LicenceState, LicenceMode, LicencePayload } from './licence-rules';
export { UsageReportsExportService } from './services/usage-reports-export.service';
export type { StatementView, AdjustmentView, UsageExportView } from './services/usage-reports-export.service';
export { PrismaUsageReportsExportRepository } from './repositories/usage-reports-export';
export type { UsageReportsExportRepository, StatementRecord } from './repositories/usage-reports-export';
export { EXPORT_FORMATS, isClosed, linesOf, checkAdjustmentLines, netOf, renderCsv, renderJson } from './statement-rules';
export type { StatementLine, AdjustmentLine, ExportFormat, ExportRow } from './statement-rules';
