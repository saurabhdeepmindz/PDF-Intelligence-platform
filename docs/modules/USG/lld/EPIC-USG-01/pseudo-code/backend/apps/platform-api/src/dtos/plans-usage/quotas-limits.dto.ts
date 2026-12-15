/**
 * @file    quotas-limits.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Shape of the quota answers. In plain words: turns a quota into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/quotas-limits.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-04
 */


import type { QuotaView } from '@pdf/plans-usage';

/**
 * QuotasLimitsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-USG-04, API-USG-05
 * @story    US-USG01-005
 */
export class QuotasLimitsDto {
  static toResponse(q: QuotaView): Record<string, unknown> {
    return {
      tenant_id: q.tenantId,
      limits: q.limits.map((l) => ({ limit: l.key, hard: l.hard, soft: l.soft, hard_source: l.hardSource, soft_source: l.softSource, used: l.used })),
      updated_at: q.updatedAt?.toISOString() ?? null,
    };
  }
}
