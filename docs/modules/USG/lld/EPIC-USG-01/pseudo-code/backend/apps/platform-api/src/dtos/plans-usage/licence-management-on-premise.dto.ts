/**
 * @file    licence-management-on-premise.dto.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Shape of the licence answers. In plain words: turns a licence into the fields of the contract; the key is never part of it.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/apps/platform-api/src/dtos/plans-usage/licence-management-on-premise.dto.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-008
 * @ac       AC-USG-08, AC-USG-09, AC-USG-10, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-09, API-USG-10
 * @subtask  ST-USG01-008-BE-04
 */


import type { LicenceView } from '@pdf/plans-usage';

/**
 * LicenceManagementOnPremiseDto
 * Describes the shape of the data the contract carries.
 *
 * @contract API-USG-09, API-USG-10
 * @story    US-USG01-008
 */
export class LicenceManagementOnPremiseDto {
  static toResponse(l: LicenceView): Record<string, unknown> {
    return {
      id: l.id, customer: l.customer, features: l.features, limits: l.limits, state: l.state, days_left: l.daysLeft, message: l.message ?? null,
      issued_at: l.issuedAt.toISOString(), expires_at: l.expiresAt.toISOString(), activated_at: l.activatedAt.toISOString(), version: l.version,
    };
  }
}
