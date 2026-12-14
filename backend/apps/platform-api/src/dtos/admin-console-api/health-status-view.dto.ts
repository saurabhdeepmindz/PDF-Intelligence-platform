/**
 * @file    health-status-view.dto.ts
 * @module  EPIC-ADM-01 Administration consoles: dashboards, health and tenant settings
 *
 * @description
 * Shape of the health answer. In plain words: turns the service result into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @lld-file      docs/modules/ADM/lld/EPIC-ADM-01/LLD-EPIC-ADM-01-administration-consoles-v0.1.md
 * @pseudo-source docs/modules/ADM/lld/EPIC-ADM-01/pseudo-code/backend/apps/platform-api/src/dtos/admin-console-api/health-status-view.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-ADM01-009
 * @ac       AC-ADM-12, AC-SEC-PADM-17-01, AC-SEC-PADM-17-02, AC-SEC-PADM-17-03, AC-SEC-PADM-17-04, AC-SEC-PADM-17-05
 * @contract API-AUD-06
 * @subtask  ST-ADM01-009-BE-04
 */


import type { HealthView } from '@pdf/admin-console-api';

/**
 * HealthStatusViewDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AUD-06
 * @story    US-ADM01-009
 */
export class HealthStatusViewDto {
  static toResponse(v: HealthView): Record<string, unknown> {
    return {
      status: v.status, generated_at: v.generatedAt.toISOString(), scope: v.scope,
      components: v.components ?? null,
      work: { queued: v.work.queued, running: v.work.running, completed_1h: v.work.completed1h, failed_1h: v.work.failed1h, oldest_wait_seconds: v.work.oldestWaitSeconds, failure_rate: v.work.failureRate, per_minute: v.work.perMinute },
      alerts: v.alerts,
      tenants: v.tenants ? v.tenants.map((t) => ({ tenant_id: t.tenantId, queued: t.queued, running: t.running, failed_1h: t.failed1h, oldest_wait_seconds: t.oldestWaitSeconds })) : null,
      history: v.history.map((p) => ({ taken_at: p.takenAt.toISOString(), queued: p.queued, running: p.running, completed_1h: p.completed1h, failed_1h: p.failed1h, oldest_wait_seconds: p.oldestWaitSeconds, alerts: p.alerts.map((a) => a.code) })),
    };
  }
}
