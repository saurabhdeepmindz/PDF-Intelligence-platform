/**
 * @file    plans-entitlements.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Shape of the plan answers. In plain words: turns a plan into the fields of the contract.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/plans-entitlements.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-006
 * @ac       AC-USG-05, AC-SEC-PADM-15-01, AC-SEC-PADM-15-02, AC-SEC-PADM-15-03, AC-SEC-PADM-15-04
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @subtask  ST-USG01-006-BE-04
 */


import type { PlanView } from '@pdf/plans-usage';

/**
 * PlansEntitlementsDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-USG-01, API-USG-02, API-USG-03
 * @story    US-USG01-006
 */
export class PlansEntitlementsDto {
  static toResponse(p: PlanView): Record<string, unknown> {
    return {
      id: p.id, code: p.code, name: p.name, features: p.features, limits: p.limits, status: p.status,
      pending_change: p.pending ? { name: p.pending.name ?? null, features: p.pending.features ?? null, limits: p.pending.limits ?? null, effective_from: p.pending.effectiveFrom.toISOString() } : null,
      tenant_count: p.tenantCount ?? null, created_at: p.createdAt.toISOString(), updated_at: p.updatedAt.toISOString(),
    };
  }
}
