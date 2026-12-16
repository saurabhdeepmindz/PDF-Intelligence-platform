/**
 * @file    index.ts
 * @module  AuditAnalytics
 *
 * @description
 * Public exports of the audit-analytics library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-11
 *
 * @status  skeleton
 */
export { AuditWriter } from './services/audit-writer.service';
export type { AuditRecord, AuditStore, AuditEntryInput, AlertSink, AuditSettings } from './services/audit-writer.service';
export { AuditTrailService } from './services/audit-trail.service';
export type { AuditEventView, AuditExportView, TrailCaller } from './services/audit-trail.service';
export { PrismaAuditTrailRepository } from './repositories/audit-trail';
export type { AuditTrailRepository, StoredAuditEvent } from './repositories/audit-trail';
export { InMemoryAuditTrail } from './testing/in-memory-audit-trail';
export { AUDIT_RULES, renderAuditCsv, renderAuditJson, timeRange } from './audit-trail-rules';
export type { AuditExportFormat, AuditFilter } from './audit-trail-rules';
export { ProcessingAnalyticsService } from './services/processing-analytics.service';
export type { ProcessingView, UsageCounts } from './services/processing-analytics.service';
export { PrismaProcessingAnalyticsRepository } from './repositories/processing-analytics';
export type { ProcessingAnalyticsRepository } from './repositories/processing-analytics';
export { InMemoryProcessing } from './testing/in-memory-processing';
export { PROCESSING_RULES, figuresOf, monthOf, ocrShare } from './processing-analytics-rules';
