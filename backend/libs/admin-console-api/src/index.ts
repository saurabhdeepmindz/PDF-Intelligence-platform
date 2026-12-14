/**
 * @file    index.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Public exports of the admin-console-api library. In plain words: the only file other code imports from.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-02
 */


export { HealthStatusViewService } from './services/health-status-view.service';
export type { HealthView, HealthPoint, TenantWork, AlertPort } from './services/health-status-view.service';
export { PrismaHealthStatusViewRepository } from './repositories/health-status-view';
export type { HealthStatusViewRepository, Snapshot } from './repositories/health-status-view';
export { HEALTH_LINES, HISTORY_KEEP_HOURS, HISTORY_SHOWN, COMPONENT_NAMES, alertsFor, statusOf, failureRateOf, perMinute } from './health-rules';
export type { HealthStatus, HealthAlert, Component, WorkCounts, ComponentState } from './health-rules';
