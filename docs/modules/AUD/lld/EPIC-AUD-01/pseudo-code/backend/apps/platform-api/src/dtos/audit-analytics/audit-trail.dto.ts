/**
 * @file    audit-trail.dto.ts
 * @module  EPIC-AUD-01 Audit and analytics
 *
 * @description
 * The shape of the audit trail answers. In plain words: a line of the trail and the answer of an export.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @lld-file      docs/modules/AUD/lld/EPIC-AUD-01/LLD-EPIC-AUD-01-audit-and-analytics-v0.1.md
 * @pseudo-source docs/modules/AUD/lld/EPIC-AUD-01/pseudo-code/backend/apps/platform-api/src/dtos/audit-analytics/audit-trail.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-AUD01-004
 * @ac       AC-SEC-PADM-18-01, AC-SEC-PADM-18-02, AC-SEC-PADM-18-03, AC-SEC-PADM-18-04, AC-SEC-PADM-18-05
 * @contract API-AUD-01, API-AUD-02
 * @subtask  ST-AUD01-004-BE-04
 */


import type { AuditEventView, AuditExportView } from '@pdf/audit-analytics';

/**
 * AuditTrailDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-AUD-01, API-AUD-02
 * @story    US-AUD01-004
 */
export class AuditTrailDto {
  static toEvent(e: AuditEventView): Record<string, unknown> {
    return { id: e.id, at: e.at.toISOString(), tenant_id: e.tenantId, actor_id: e.actorId, action: e.action, result: e.result, target_id: e.targetId ?? null, detail: e.detail ?? null, hash: e.hash };
  }

  static toExport(e: AuditExportView): Record<string, unknown> {
    return { job_id: e.jobId, format: e.format, tenant_id: e.tenantId ?? null, events: e.events };
  }
}
