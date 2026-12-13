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
