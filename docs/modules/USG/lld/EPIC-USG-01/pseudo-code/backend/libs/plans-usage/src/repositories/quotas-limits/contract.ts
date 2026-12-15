/**
 * @file    contract.ts
 * @module  EPIC-USG-01 Usage metering, plans, quotas and billing export
 *
 * @description
 * Contract of the quota records. In plain words: what the quota service asks of the data, with no word of the database in them.
 *
 * @author  Deepmindz presales
 * @version 0.1.0
 * @since   2026-12-14
 *
 * @lld           LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @lld-file      docs/modules/USG/lld/EPIC-USG-01/LLD-EPIC-USG-01-usage-quotas-and-billing-v0.1.md
 * @pseudo-source docs/modules/USG/lld/EPIC-USG-01/pseudo-code/backend/libs/plans-usage/src/repositories/quotas-limits/contract.ts
 * @lld-synced    v0.1
 * @status        built
 *
 * @story    US-USG01-005
 * @ac       AC-USG-03, AC-USG-04, AC-SEC-USG-01, AC-SEC-USG-02, AC-SEC-USG-03, AC-SEC-USG-04
 * @contract API-USG-04, API-USG-05
 * @subtask  ST-USG01-005-BE-03
 */


import type { Overrides } from '../../quota-rules';

export interface QuotasTx { readonly kind: 'quotas-tx' }
export interface QuotaRecord { tenantId: string; overrides: Overrides; updatedAt: Date }

export interface QuotasLimitsRepository {
  inTransaction<T>(work: (tx: QuotasTx) => Promise<T>): Promise<T>;
  /** Does the tenant exist (any status)? */
  tenantExists(tenantId: string): Promise<boolean>;
  find(tenantId: string, tx?: QuotasTx): Promise<QuotaRecord | undefined>;
  /** Replace the overrides of a tenant (an empty list removes them). */
  save(tx: QuotasTx, o: { tenantId: string; overrides: Overrides; actorId: string }): Promise<QuotaRecord>;
}
