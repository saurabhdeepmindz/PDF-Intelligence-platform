/**
 * @file    usage-metering.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Shape of the usage summary. In plain words: turns the summary into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/usage-metering.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-004
 * @ac       AC-SEC-PADM-16-01, AC-SEC-PADM-16-02, AC-SEC-PADM-16-03, AC-SEC-PADM-16-04, AC-SEC-TADM-16-01, AC-SEC-TADM-16-02
 * @contract API-USG-06
 * @subtask  ST-USG01-004-BE-04
 */


import type { UsageSummaryView } from '@pdf/plans-usage';

/**
 * UsageMeteringDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-USG-06
 * @story    US-USG01-004
 */
export class UsageMeteringDto {
  static toResponse(v: UsageSummaryView): Record<string, unknown> {
    return {
      scope: v.scope, tenant_id: v.tenantId ?? null, generated_at: v.generatedAt.toISOString(),
      period: { label: v.period.label, from: v.period.from.toISOString(), to: v.period.to.toISOString() },
      metrics: v.metrics.map((m) => ({ metric: m.metric, used: m.used, limit: m.limit ? { hard: m.limit.hard, soft: m.limit.soft } : null, state: m.state ?? null })),
      records: v.records ?? null,
    };
  }
}
