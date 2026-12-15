/**
 * @file    usage-reports-export.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Shape of the statement answers. In plain words: turns a statement and an export start into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/usage-reports-export.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-007
 * @ac       AC-USG-06, AC-USG-07, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-07, API-USG-08
 * @subtask  ST-USG01-007-BE-04
 */


import type { StatementView, UsageExportView } from '@pdf/plans-usage';

/**
 * UsageReportsExportDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-USG-07, API-USG-08
 * @story    US-USG01-007
 */
export class UsageReportsExportDto {
  static toStatement(s: StatementView): Record<string, unknown> {
    return {
      id: s.id, tenant_id: s.tenantId, period: s.period, issued_at: s.issuedAt.toISOString(),
      lines: s.lines.map((l) => ({ metric: l.metric, quantity: l.quantity, by_source: l.bySource ?? null })),
      adjustments: s.adjustments.map((a) => ({ id: a.id, reason: a.reason, issued_at: a.issuedAt.toISOString(), lines: a.lines })),
      net: s.net,
    };
  }

  static toExport(e: UsageExportView): Record<string, unknown> {
    return { job_id: e.jobId, period: e.period, format: e.format, tenant_id: e.tenantId ?? null, statements: e.statements };
  }
}
